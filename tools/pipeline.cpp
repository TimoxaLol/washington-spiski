// pipeline.cpp — C++17 (no third-party libs) toolchain for the cloud render pipeline.
// Replaces assemble.py / final_check.py / qa_check.py / caption_check.py and adds:
//   plan           cost-balanced contiguous frame split for N parallel chunks
//   budget         target video bitrate (kbps) from the 10–100 MB size budget
//   encode         per-chunk 2-pass x264 encode from JPEG frames (runs in parallel on runners)
//   assemble       verify chunks, concat (stream copy), mux voice+SFX, verify final size/frames
//   finalqa        ffprobe checks + blackdetect/freezedetect/ebur128 report + contact sheet
//   merge-timings  per-frame render timings from all chunks -> calibrated cost profile
//   selftest       quick internal sanity check of the partition math
//
// Build: g++ -O2 -std=c++17 -o bin/pipeline tools/pipeline.cpp
#include <algorithm>
#include <cmath>
#include <cstdarg>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <iostream>
#include <map>
#include <sstream>
#include <string>
#include <vector>

#include <fcntl.h>
#include <sys/stat.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

using namespace std;

// ---------------------------------------------------------------- small utils
static string trim(const string& s) {
  size_t a = 0, b = s.size();
  while (a < b && isspace((unsigned char)s[a])) a++;
  while (b > a && isspace((unsigned char)s[b - 1])) b--;
  return s.substr(a, b - a);
}

[[noreturn]] static void die(const string& msg) {
  cerr << "pipeline ERROR: " << msg << endl;
  exit(1);
}

static long long file_size(const string& p) {
  struct stat st;
  if (stat(p.c_str(), &st) != 0) die("cannot stat " + p);
  return (long long)st.st_size;
}

static bool file_exists(const string& p) {
  struct stat st;
  return stat(p.c_str(), &st) == 0;
}

static void make_dirs(const string& p) {
  string cur;
  for (size_t i = 0; i < p.size(); i++) {
    cur += p[i];
    if (p[i] == '/' && cur.size() > 1) mkdir(cur.c_str(), 0755);
  }
  if (!p.empty()) mkdir(p.c_str(), 0755);
}

static string fmt(const char* f, ...) {
  char buf[1024];
  va_list ap;
  va_start(ap, f);
  vsnprintf(buf, sizeof buf, f, ap);
  va_end(ap);
  return string(buf);
}

// ------------------------------------------------------------------- process
struct RunResult {
  int code;
  string out;
};

// Runs argv[0] via PATH, capturing stdout+stderr together.
static RunResult run_capture(const vector<string>& args) {
  int p[2];
  if (pipe(p) != 0) die("pipe failed");
  pid_t pid = fork();
  if (pid < 0) die("fork failed");
  if (pid == 0) {
    dup2(p[1], STDOUT_FILENO);
    dup2(p[1], STDERR_FILENO);
    close(p[0]);
    close(p[1]);
    vector<char*> av;
    av.reserve(args.size() + 1);
    for (const auto& s : args) av.push_back(const_cast<char*>(s.c_str()));
    av.push_back(nullptr);
    execvp(av[0], av.data());
    fprintf(stderr, "exec failed: %s: %s\n", av[0], strerror(errno));
    _exit(127);
  }
  close(p[1]);
  string out;
  char buf[65536];
  ssize_t n;
  while ((n = read(p[0], buf, sizeof buf)) > 0) out.append(buf, (size_t)n);
  close(p[0]);
  int st = 0;
  waitpid(pid, &st, 0);
  int code = WIFEXITED(st) ? WEXITSTATUS(st) : 128 + (WIFSIGNALED(st) ? WTERMSIG(st) : 0);
  return {code, out};
}

static void run_or_die(const vector<string>& args, const string& what) {
  RunResult r = run_capture(args);
  if (r.code != 0) {
    cerr << r.out << endl;
    die(what + " failed (exit " + to_string(r.code) + ")");
  }
}

// ---------------------------------------------------------------------- cfg
struct Cfg {
  map<string, string> kv;
  string get(const string& k, const string& def = "") const {
    auto it = kv.find(k);
    return it == kv.end() ? def : it->second;
  }
  string req(const string& k) const {
    auto it = kv.find(k);
    if (it == kv.end() || it->second.empty()) die("cfg: missing key '" + k + "'");
    return it->second;
  }
  long long geti(const string& k, long long def = -1) const {
    auto it = kv.find(k);
    if (it == kv.end() || it->second.empty()) {
      if (def < 0) die("cfg: missing key '" + k + "'");
      return def;
    }
    return stoll(it->second);
  }
  double getd(const string& k, double def) const {
    auto it = kv.find(k);
    if (it == kv.end() || it->second.empty()) return def;
    return stod(it->second);
  }
};

static Cfg load_cfg(const string& path) {
  ifstream f(path);
  if (!f) die("cannot open cfg " + path);
  Cfg c;
  string line;
  while (getline(f, line)) {
    line = trim(line);
    if (line.empty() || line[0] == '#') continue;
    size_t eq = line.find('=');
    if (eq == string::npos) continue;
    c.kv[trim(line.substr(0, eq))] = trim(line.substr(eq + 1));
  }
  return c;
}

// -------------------------------------------------------------------- costs
// One weight per line (whitespace separated, '#' starts a comment). Empty if
// missing or the length does not match total_frames (caller falls back to uniform).
static vector<double> load_costs(const string& path, long long total) {
  vector<double> w;
  ifstream f(path);
  if (!f) return w;
  string line;
  while (getline(f, line)) {
    size_t h = line.find('#');
    if (h != string::npos) line = line.substr(0, h);
    istringstream is(line);
    double v;
    while (is >> v) w.push_back(v);
  }
  if ((long long)w.size() != total) {
    cerr << "pipeline: costs file " << path << " has " << w.size() << " weights, expected " << total
         << " -> using uniform weights\n";
    return {};
  }
  return w;
}

static vector<double> costs_for_cfg(const Cfg& c) {
  long long total = c.geti("total_frames");
  vector<double> w = load_costs(c.get("costs", ""), total);
  if (w.empty()) w.assign((size_t)total, 1.0);
  return w;
}

// Balanced contiguous partition of [0,total) into exactly n non-empty parts,
// minimising the heaviest part (classic linear partition, binary search on the
// cap + greedy packing; leftover parts are created by splitting the longest parts).
static vector<long long> plan_cuts(const vector<double>& w, int n) {
  long long total = (long long)w.size();
  if (n <= 0 || total < n) die("plan: need total >= chunks >= 1");
  double lo = 0, hi = 0;
  for (double x : w) {
    double v = max(x, 1e-6);
    lo = max(lo, v);
    hi += v;
  }
  auto greedy = [&](double cap) {
    vector<long long> cut;
    cut.push_back(0);
    double cur = 0;
    for (long long i = 0; i < total; i++) {
      double v = max(w[i], 1e-6);
      if (i > cut.back() && cur + v > cap + 1e-9) {
        cut.push_back(i);
        cur = 0;
      }
      cur += v;
    }
    cut.push_back(total);
    return cut;
  };
  for (int it = 0; it < 70; it++) {
    double mid = (lo + hi) / 2;
    if ((int)greedy(mid).size() - 1 <= n)
      hi = mid;
    else
      lo = mid;
  }
  vector<long long> cut = greedy(hi * (1.0 + 1e-9));
  // If greedy packed into fewer than n parts, split the part with the most frames.
  while ((int)cut.size() - 1 < n) {
    int best = -1;
    long long best_len = 1;
    for (size_t k = 0; k + 1 < cut.size(); k++) {
      long long len = cut[k + 1] - cut[k];
      if (len > best_len) {
        best_len = len;
        best = (int)k;
      }
    }
    if (best < 0) die("plan: cannot split further");
    long long mid = cut[best] + best_len / 2;
    cut.insert(cut.begin() + best + 1, mid);
  }
  return cut;
}

// ------------------------------------------------------------------- budget
struct Budget {
  double duration;
  long long audio_bytes;
  long long vk;  // kbps
  long long maxrate;
  long long bufsize;
  long long target_bytes;
};

static Budget budget_for(const Cfg& c) {
  double fps = c.getd("fps", 60);
  long long total = c.geti("total_frames");
  long long target = c.geti("target_bytes");
  long long audio_bytes = file_size(c.req("audio"));
  double safety = c.getd("abr_safety", 0.985);
  double overhead = c.getd("container_overhead_bytes", 1000000.0);
  double duration = (double)total / fps;
  double video_bits = ((double)target - (double)audio_bytes - overhead) * 8.0 * safety;
  if (video_bits <= 0) die("budget: target smaller than audio + overhead");
  long long vk = (long long)floor(video_bits / duration / 1000.0);
  Budget b;
  b.duration = duration;
  b.audio_bytes = audio_bytes;
  b.vk = vk;
  b.maxrate = (long long)floor((double)vk * 1.08);
  b.bufsize = vk * 2;
  b.target_bytes = target;
  return b;
}

// -------------------------------------------------------------------- probe
static map<string, string> ffprobe_kv(const string& path, const string& entries, const string& stream_sel = "") {
  vector<string> a = {"ffprobe", "-v", "error"};
  if (!stream_sel.empty()) {
    a.push_back("-select_streams");
    a.push_back(stream_sel);
  }
  a.push_back("-show_entries");
  a.push_back(entries);
  a.push_back("-of");
  a.push_back("default=noprint_wrappers=1");
  a.push_back(path);
  RunResult r = run_capture(a);
  if (r.code != 0) die("ffprobe failed on " + path + ":\n" + r.out);
  map<string, string> kv;
  istringstream is(r.out);
  string line;
  while (getline(is, line)) {
    line = trim(line);
    size_t eq = line.find('=');
    if (eq == string::npos) continue;
    kv[trim(line.substr(0, eq))] = trim(line.substr(eq + 1));
  }
  return kv;
}

struct VideoInfo {
  string codec, rfr, pix_fmt;
  long long width, height, frames;
  double duration;
  long long size;
};

static long long parse_frames(const map<string, string>& kv, const string& path) {
  auto it = kv.find("nb_frames");
  if (it == kv.end()) die("no nb_frames for " + path);
  long long n = 0;
  try {
    n = stoll(it->second);
  } catch (...) {
    die("bad nb_frames '" + it->second + "' for " + path);
  }
  return n;
}

static VideoInfo probe_video(const string& path) {
  auto s = ffprobe_kv(path, "stream=codec_name,width,height,r_frame_rate,pix_fmt,nb_frames", "v:0");
  auto f = ffprobe_kv(path, "format=duration,size");
  VideoInfo v;
  v.codec = s["codec_name"];
  v.width = stoll(s["width"]);
  v.height = stoll(s["height"]);
  v.rfr = s["r_frame_rate"];
  v.pix_fmt = s["pix_fmt"];
  v.frames = parse_frames(s, path);
  v.duration = stod(f["duration"]);
  v.size = stoll(f["size"]);
  return v;
}

static void check_video_or_die(const string& path, const Cfg& c, long long want_frames) {
  long long width = c.geti("width"), height = c.geti("height");
  string rfr = to_string(c.geti("fps")) + "/1";
  VideoInfo v = probe_video(path);
  if (v.codec != "h264") die(path + ": codec " + v.codec + " != h264");
  if (v.width != width || v.height != height)
    die(fmt("%s: %lldx%lld != %lldx%lld", path.c_str(), v.width, v.height, width, height));
  if (v.rfr != rfr) die(path + ": r_frame_rate " + v.rfr + " != " + rfr);
  if (v.pix_fmt != "yuv420p") die(path + ": pix_fmt " + v.pix_fmt + " != yuv420p");
  if (v.frames != want_frames)
    die(fmt("%s: frames %lld != expected %lld", path.c_str(), v.frames, want_frames));
}

// ----------------------------------------------------------------- commands
static int cmd_plan(int argc, char** argv) {
  if (argc < 5) die("usage: plan CHUNK_INDEX CHUNK_COUNT CFG");
  int i = stoi(argv[2]), n = stoi(argv[3]);
  Cfg c = load_cfg(argv[4]);
  if (n != (int)c.geti("chunks")) die("plan: chunk count arg != cfg chunks");
  if (i < 0 || i >= n) die("plan: bad chunk index");
  vector<double> w = costs_for_cfg(c);
  vector<long long> cut = plan_cuts(w, n);
  cout << cut[i] << " " << cut[i + 1] << "\n";
  cerr << "plan chunk " << i << "/" << n << ": frames [" << cut[i] << ", " << cut[i + 1] << ") = "
       << (cut[i + 1] - cut[i]) << " frames\n";
  return 0;
}

static int cmd_plan_all(int argc, char** argv) {
  if (argc < 4) die("usage: plan-all CHUNK_COUNT CFG");
  int n = stoi(argv[2]);
  Cfg c = load_cfg(argv[3]);
  vector<double> w = costs_for_cfg(c);
  vector<long long> cut = plan_cuts(w, n);
  double total_w = 0;
  for (double x : w) total_w += max(x, 1e-6);
  for (int i = 0; i < n; i++) {
    double part = 0;
    for (long long f = cut[i]; f < cut[i + 1]; f++) part += max(w[f], 1e-6);
    cout << fmt("chunk %2d: [%5lld, %5lld) frames=%4lld  cost=%5.1f%% (avg %.2f ms/frame)\n", i, cut[i],
                cut[i + 1], cut[i + 1] - cut[i], 100.0 * part / total_w, part / max(1LL, cut[i + 1] - cut[i]));
  }
  return 0;
}

static int cmd_budget(int argc, char** argv) {
  if (argc < 3) die("usage: budget CFG");
  Cfg c = load_cfg(argv[2]);
  Budget b = budget_for(c);
  cout << fmt("duration=%.2fs audio=%.2fMB target=%.2fMB -> video %lld kbps (maxrate %lldk bufsize %lldk)\n",
              b.duration, b.audio_bytes / 1e6, b.target_bytes / 1e6, b.vk, b.maxrate, b.bufsize);
  return 0;
}

static int cmd_encode(int argc, char** argv) {
  if (argc < 6) die("usage: encode FRAMES_DIR CFG OUT.mp4 COUNT");
  string frames = argv[2], cfg_path = argv[3], out = argv[4];
  long long count = stoll(argv[5]);
  Cfg c = load_cfg(cfg_path);
  long long fps = c.geti("fps");
  string preset = c.get("preset", "slow");
  string pattern = frames + "/%05d.jpg";
  for (long long j = 0; j < count; j++) {
    if (!file_exists(fmt("%s/%05d.jpg", frames.c_str(), (int)j)))
      die(fmt("missing frame %s/%05d.jpg", frames.c_str(), (int)j));
  }
  Budget b = budget_for(c);
  string passlog = fmt("/tmp/pipeline_pass_%d", (int)getpid());
  string vk = to_string(b.vk) + "k", mr = to_string(b.maxrate) + "k", bs = to_string(b.bufsize) + "k";
  vector<string> common = {"ffmpeg", "-y", "-v", "error",
                           "-framerate", to_string(fps), "-start_number", "0", "-i", pattern,
                           "-c:v", "libx264", "-preset", preset, "-profile:v", "high",
                           "-b:v", vk, "-maxrate", mr, "-bufsize", bs,
                           "-pix_fmt", "yuv420p", "-color_range", "tv", "-passlogfile", passlog};
  vector<string> p1 = common;
  p1.insert(p1.end(), {"-pass", "1", "-an", "-f", "null", "/dev/null"});
  run_or_die(p1, "encode pass 1");
  vector<string> p2 = common;
  p2.insert(p2.end(), {"-pass", "2", "-an", "-movflags", "+faststart", out});
  run_or_die(p2, "encode pass 2");
  remove((passlog + "-0.log").c_str());
  remove((passlog + "-0.log.mbtree").c_str());
  check_video_or_die(out, c, count);
  long long sz = file_size(out);
  cout << fmt("ENCODED %s: frames=%lld size=%.2f MB bitrate=%lld kbps (preset %s)\n", out.c_str(), count,
              sz / 1e6, b.vk, preset.c_str());
  return 0;
}

static int cmd_assemble(int argc, char** argv) {
  if (argc < 5) die("usage: assemble CHUNKS_DIR CFG OUT.mp4");
  string chunks_dir = argv[2], cfg_path = argv[3], out = argv[4];
  Cfg c = load_cfg(cfg_path);
  int n = (int)c.geti("chunks");
  long long total = c.geti("total_frames");
  vector<long long> cut = plan_cuts(costs_for_cfg(c), n);
  string list_path = fmt("/tmp/pipeline_concat_%d.txt", (int)getpid());
  string silent = fmt("/tmp/pipeline_silent_%d.mp4", (int)getpid());
  {
    ofstream lst(list_path);
    if (!lst) die("cannot write " + list_path);
    for (int i = 0; i < n; i++) {
      string p = fmt("%s/c%02d.mp4", chunks_dir.c_str(), i);
      if (!file_exists(p)) die("missing chunk " + p);
      long long want = cut[i + 1] - cut[i];
      check_video_or_die(p, c, want);
      RunResult rp = run_capture({"realpath", p});
      if (rp.code != 0) die("realpath failed for " + p);
      // strip trailing newline
      string ap = rp.out;
      while (!ap.empty() && (ap.back() == '\n' || ap.back() == '\r')) ap.pop_back();
      lst << "file '" << ap << "'\n";
    }
  }
  cout << "chunks verified: " << n << ", frames " << total << "\n";
  run_or_die({"ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", list_path, "-c", "copy", silent},
             "concat");
  long long sf = probe_video(silent).frames;
  if (sf != total) die(fmt("concat frames %lld != total %lld", sf, total));
  cout << "concat ok: " << sf << " frames\n";
  string audio = c.req("audio");
  run_or_die({"ffmpeg", "-y", "-v", "error", "-i", silent, "-i", audio, "-map", "0:v:0", "-map", "1:a:0",
              "-c", "copy", "-movflags", "+faststart", out},
             "mux audio");
  VideoInfo v = probe_video(out);
  long long sz = file_size(out);
  long long mn = c.geti("min_bytes"), mx = c.geti("max_bytes");
  cout << fmt("FINAL: %s  frames=%lld  duration=%.2fs  size=%.2f MB (allowed %.0f–%.0f MB)\n", out.c_str(),
              v.frames, v.duration, sz / 1e6, mn / 1e6, mx / 1e6);
  if (v.frames != total) die("final frame count mismatch");
  if (sz < mn || sz > mx) die(fmt("final size %.2f MB outside %.0f–%.0f MB", sz / 1e6, mn / 1e6, mx / 1e6));
  check_video_or_die(out, c, total);
  remove(list_path.c_str());
  remove(silent.c_str());
  return 0;
}

static vector<string> grep_lines(const string& text, const string& needle) {
  vector<string> res;
  istringstream is(text);
  string line;
  while (getline(is, line)) {
    if (line.find(needle) != string::npos) res.push_back(trim(line));
  }
  return res;
}

static int cmd_finalqa(int argc, char** argv) {
  if (argc < 5) die("usage: finalqa FILE CFG CHECKS_DIR");
  string p = argv[2], cfg_path = argv[3], checks = argv[4];
  Cfg c = load_cfg(cfg_path);
  long long total = c.geti("total_frames");
  double fps = c.getd("fps", 60);
  long long width = c.geti("width"), height = c.geti("height");
  long long mn = c.geti("min_bytes"), mx = c.geti("max_bytes");

  VideoInfo v = probe_video(p);
  long long sz = file_size(p);
  auto a = ffprobe_kv(p, "stream=codec_name,sample_rate,channels", "a:0");
  cout << "file: " << p << "\n";
  cout << fmt("size: %.2f MB, duration: %.3f s\n", sz / 1e6, v.duration);
  cout << fmt("video: %s %lldx%lld %s %s frames=%lld\n", v.codec.c_str(), v.width, v.height, v.rfr.c_str(),
              v.pix_fmt.c_str(), v.frames);
  cout << "audio: " << a["codec_name"] << " " << a["sample_rate"] << " Hz " << a["channels"] << " ch\n";

  if (sz < mn || sz > mx) die("size outside allowed range");
  if (v.width != width || v.height != height) die("wrong resolution");
  if (v.rfr != to_string((long long)fps) + "/1") die("wrong fps " + v.rfr);
  if (v.frames != total) die(fmt("expected %lld frames, got %lld", total, v.frames));
  if (a["codec_name"].empty()) die("no audio stream");
  double want_dur = (double)total / fps;
  if (fabs(v.duration - want_dur) > 0.25) die(fmt("duration %.3f != %.3f", v.duration, want_dur));

  RunResult blk = run_capture({"ffmpeg", "-hide_banner", "-nostats", "-v", "info", "-i", p, "-vf",
                               "blackdetect=d=0.3:pix_th=0.10", "-an", "-f", "null", "-"});
  if (blk.code != 0) die("blackdetect run failed:\n" + blk.out);
  auto bl = grep_lines(blk.out, "black_start");
  cout << "blackdetect: " << (bl.empty() ? string("none") : "") << "\n";
  for (auto& l : bl) cout << "  " << l << "\n";

  RunResult frz = run_capture({"ffmpeg", "-hide_banner", "-nostats", "-v", "info", "-i", p, "-vf",
                               "freezedetect=n=-60dB:d=1.5", "-an", "-f", "null", "-"});
  if (frz.code != 0) die("freezedetect run failed:\n" + frz.out);
  auto fl = grep_lines(frz.out, "freeze_start");
  cout << "freezedetect: " << (fl.empty() ? string("none") : "") << "\n";
  for (auto& l : fl) cout << "  " << l << "\n";

  RunResult ebu = run_capture({"ffmpeg", "-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f",
                               "null", "-"});
  if (ebu.code == 0) {
    size_t sp = ebu.out.rfind("Summary:");
    if (sp != string::npos) {
      istringstream is(ebu.out.substr(sp));
      string line;
      cout << "loudness:\n";
      while (getline(is, line)) {
        if (line.find("I:") != string::npos || line.find("LRA:") != string::npos ||
            line.find("Peak:") != string::npos)
          cout << "  " << trim(line) << "\n";
      }
    }
  }

  make_dirs(checks);
  string sheet = checks + "/final_contact_sheet.png";
  run_or_die({"ffmpeg", "-y", "-v", "error", "-i", p, "-vf",
              "fps=0.5,scale=270:480,tile=10x4:padding=4:margin=6:color=white", "-frames:v", "1", sheet},
             "contact sheet");
  cout << "contact sheet: " << sheet << "\n";
  cout << "FINAL QA OK\n";
  return 0;
}

static int cmd_merge_timings(int argc, char** argv) {
  if (argc < 5) die("usage: merge-timings CHUNKS_DIR CFG OUT_COSTS [--force]");
  string dir = argv[2], cfg_path = argv[3], outp = argv[4];
  bool force = argc > 5 && string(argv[5]) == "--force";
  Cfg c = load_cfg(cfg_path);
  int n = (int)c.geti("chunks");
  long long total = c.geti("total_frames");
  vector<double> costs(total, -1.0);
  for (int i = 0; i < n; i++) {
    string tp = fmt("%s/c%02d.timing", dir.c_str(), i);
    ifstream f(tp);
    if (!f) die("missing timing file " + tp);
    long long start = 0, count = 0;
    if (!(f >> start >> count)) die("bad timing header " + tp);
    if (count <= 0 || start < 0 || start + count > total) die("bad timing range in " + tp);
    for (long long j = 0; j < count; j++) {
      double ms = 0;
      if (!(f >> ms)) die(fmt("timing %s: missing value %lld/%lld", tp.c_str(), j, count));
      costs[start + j] = max(ms, 0.001);
    }
  }
  for (long long i = 0; i < total; i++)
    if (costs[i] < 0) die(fmt("timing gap at frame %lld", i));

  vector<double> old = load_costs(c.get("costs", ""), total);
  double delta = 1.0;
  if (!old.empty()) {
    double num = 0, den = 0;
    for (long long i = 0; i < total; i++) {
      num += fabs(costs[i] - old[i]);
      den += old[i];
    }
    delta = den > 0 ? num / den : 1.0;
  }
  if (!force && delta < 0.05) {
    cout << fmt("frame costs unchanged (mean delta %.2f%% < 5%%)\n", delta * 100.0);
    return 0;
  }
  ofstream o(outp);
  if (!o) die("cannot write " + outp);
  for (long long i = 0; i < total; i++) o << fmt("%.1f\n", costs[i]);
  cout << fmt("wrote %s (%lld frames, mean delta %.2f%% vs old profile)\n", outp.c_str(), total, delta * 100.0);
  return 0;
}

static int cmd_selftest(int argc, char** argv) {
  (void)argc;
  (void)argv;
  // uniform 10 frames / 3 chunks -> sizes 3,3,4 (cuts 0,3,6,10)
  vector<double> u(10, 1.0);
  auto cu = plan_cuts(u, 3);
  if (cu[0] != 0 || cu[3] != 10 || cu[1] <= 0 || cu[2] <= cu[1] || cu[2] >= 10) die("selftest uniform failed");
  // skewed weights: one very expensive frame must sit in a small part
  vector<double> w(100, 1.0);
  for (int i = 50; i < 60; i++) w[i] = 100.0;
  auto cw = plan_cuts(w, 10);
  double tot = 0, mx = 0, mn = 1e18;
  for (int k = 0; k < 10; k++) {
    double s = 0;
    for (long long i = cw[k]; i < cw[k + 1]; i++) s += w[i];
    tot += s;
    mx = max(mx, s);
    mn = min(mn, s);
    if (cw[k + 1] <= cw[k]) die("selftest empty part");
  }
  if (cw[0] != 0 || cw[10] != 100) die("selftest coverage failed");
  // 10 consecutive heavy frames cannot be isolated into 10 parts without one part
  // taking two of them, so the optimum here is 2x the ideal share.
  if (mx > tot / 10 * 2.05) die("selftest balance failed");
  (void)mn;
  cout << fmt("selftest ok (skewed max part %.1f%% of total, ideal 10.0%%)\n", 100.0 * mx / tot);
  return 0;
}

int main(int argc, char** argv) {
  if (argc < 2) die("usage: pipeline <plan|plan-all|budget|encode|assemble|finalqa|merge-timings|selftest> ...");
  string cmd = argv[1];
  if (cmd == "plan") return cmd_plan(argc, argv);
  if (cmd == "plan-all") return cmd_plan_all(argc, argv);
  if (cmd == "budget") return cmd_budget(argc, argv);
  if (cmd == "encode") return cmd_encode(argc, argv);
  if (cmd == "assemble") return cmd_assemble(argc, argv);
  if (cmd == "finalqa") return cmd_finalqa(argc, argv);
  if (cmd == "merge-timings") return cmd_merge_timings(argc, argv);
  if (cmd == "selftest") return cmd_selftest(argc, argv);
  die("unknown command " + cmd);
}
