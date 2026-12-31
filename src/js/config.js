
export const COLORS = [
  ['merah', 0xff4b4b, '#ff4b4b'], ['biru', 0x2692ff, '#2692ff'], ['kuning', 0xffe033, '#d9a800'],
  ['hijau', 0x67e038, '#3ca315'], ['ungu', 0xb94cff, '#9a2ce0'], ['pink', 0xff6eb4, '#e04290'],
  ['krem', 0xede0b8, '#a69668'], ['oranye', 0xff8c1a, '#e66b00'], ['toska', 0x14b8a6, '#0d9488'],
  ['coklat', 0xa16207, '#854d0e']
].map(([name, hex, css]) => ({ name, hex, css }));
// level tanpa batas: semakin tinggi level, semakin banyak bus, warna, & bus misteri
export const level = i => {
  const count = Math.min(48, 12 + i * 4), cols = Math.ceil(Math.sqrt(count));
  const mystery = (i + 1) % 4 === 0 ? Math.min(4, 1 + Math.floor(i / 6)) : Math.floor(i / 10);
  return { id: i + 1, count, cols, rows: Math.ceil(count / cols),
    mystery, mix: Math.min(7, 2 + Math.floor(i / 2))
  };
};
export const SIZES = [{ w: 0.9, len: 0.74, pax: 4 }, { w: 1, len: 0.92, pax: 6 }, { w: 1.08, len: 1.12, pax: 8 }];
