
export const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
export function playTone(freq, dur = 0.08, type = 'sine', vol = 0.07) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain(), now = audioCtx.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(freq * 1.35, now + dur);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(); osc.stop(now + dur);
}
// nada kalah: tiga nada turun lalu satu nada panjang yang bergetar
export function suaraGameOver() {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const mulai = audioCtx.currentTime;
  const nada = (frek, jeda, lama, jenis, kuat, getar) => {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain(), t = mulai + jeda;
    o.type = jenis;
    o.frequency.setValueAtTime(frek, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(kuat, t + 0.03);   // masuk halus, tanpa "klik"
    g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    o.connect(g); g.connect(audioCtx.destination);
    if (getar) {
      const v = audioCtx.createOscillator(), dalam = audioCtx.createGain();
      v.frequency.value = 6; dalam.gain.value = frek * 0.025;
      v.connect(dalam); dalam.connect(o.frequency);
      v.start(t); v.stop(t + lama);
    }
    o.start(t); o.stop(t + lama);
  };
  [392, 330, 262].forEach((f, i) => {
    nada(f, i * 0.22, 0.34, 'triangle', 0.16);
    nada(f * 2, i * 0.22, 0.2, 'sine', 0.03);
  });
  nada(196, 0.66, 1.1, 'triangle', 0.18, true);
  nada(98, 0.66, 1.1, 'sine', 0.12);
}
