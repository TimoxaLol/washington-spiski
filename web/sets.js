// v2 "painted dioramas": six deep 3D sets that host the 2D cast cards.
// hqNight is the same headquarters room as hq under a different light/BG preset (applied per shot).
// Every set exposes { group, update(sec, shot) }.
import { makeHQ } from './set_hq.js';
import { makeMess } from './set_mess.js';
import { makeBrit } from './set_brit.js';
import { makeVault } from './set_vault.js';
import { makeRiver } from './set_river.js';
import { makeCampExt } from './set_campext.js';

export function makeSets() {
  const hq = makeHQ();
  const mess = makeMess();
  const brit = makeBrit();
  const vault = makeVault();
  const river = makeRiver();
  const campExt = makeCampExt();
  return { hq, hqNight: hq, mess, brit, vault, river, campExt };
}
