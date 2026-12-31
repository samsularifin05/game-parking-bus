import { icon } from './aset.js';

export const $ = id => document.getElementById(id);
let toastTimer;
export function showToast(msg) {
  $('toast').textContent = msg;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 1400);
}
$('btn-pause').innerHTML = icon('pause');
for (const [id, n] of [['boost-shuffle', 'acak'], ['boost-air', 'helikopter'], ['boost-magnet', 'magnet']])
  $(id).querySelector('.booster-icon').innerHTML = icon(n);
$('passenger-count').previousElementSibling.innerHTML = icon('penumpang');
$('seat-count').previousElementSibling.innerHTML = '&nbsp;=&nbsp;' + icon('kursi');
