import { $ } from './ui.js';
export const S = {
  currentLevelIdx: 0, isPaused: true, gameSpeed: 1, totalPassengers: 0,
  simpan: { poin: 0, extra: 0, maks: 0 }, cell: 1.75, lost: false, stuck: 0,
  buses: [], passengers: [], nomorTiket: 0,
  diam: 0, pembicara: null, lamaBalon: 0, jedaMotor: 12, jedaBakso: 25
};
try { Object.assign(S.simpan, JSON.parse(localStorage.getItem('antreanBus2') || '{}')); } catch {}
export const harga = () => 200;
export function updatePoin() {
  $('poin').textContent = `⭐ ${S.simpan.poin}`;
  try { localStorage.setItem('antreanBus2', JSON.stringify(S.simpan)); } catch {}
}
