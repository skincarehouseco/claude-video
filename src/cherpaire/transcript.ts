// Word timings from Whisper large-v3 (word_timestamps) on the original audio.
// Spelling kept in the speaker's own Malaysian Malay-English.
export type Word = {w: string; s: number; e: number; key?: boolean};

const W = (w: string, s: number, e: number, key = false): Word => ({w, s, e, key});

export const CHUNKS: Word[][] = [
  [W('Double', 0.0, 0.18, true), W('cleansing', 0.18, 0.44, true)],
  [W('kena', 0.44, 0.68), W('buat', 0.68, 0.82), W('setiap', 0.82, 1.06), W('malam', 1.06, 1.22)],
  [W('before', 1.22, 1.34), W('cleanser', 1.34, 1.82), W('ke?', 1.82, 1.9)],
  [W('The', 2.06, 2.26), W('answer', 2.26, 2.56), W('is', 2.56, 2.8), W('yes.', 2.8, 3.18, true)],
  [W('Yes,', 3.44, 3.68), W('korang', 3.74, 4.0), W('kena', 4.0, 4.16)],
  [W('double', 4.16, 4.32, true), W('cleanse', 4.32, 4.58, true), W('your', 4.58, 4.72), W('face', 4.72, 4.9)],
  [W('setiap', 4.9, 5.16, true), W('malam.', 5.16, 5.5, true)],
  [W('Korang', 5.5, 5.72), W('boleh', 5.72, 5.82), W('guna', 5.82, 6.18)],
  [W('cleansing', 6.18, 6.38, true), W('balm', 6.38, 6.64, true)],
  [W('ataupun', 6.64, 7.06), W('cleansing', 7.06, 7.3, true), W('oil.', 7.3, 7.54, true)],
  [W('Yang', 7.64, 7.92), W('penting', 7.92, 8.36)],
  [W('korang', 8.36, 8.62), W('kena', 8.62, 8.86), W('emulsify.', 8.86, 9.34, true)],
  [W('Supaya', 9.5, 9.98), W('minyak', 9.98, 10.38, true)],
  [W('dan', 10.38, 10.52), W('segala', 10.52, 10.9), W('kekotoran', 10.9, 11.36, true)],
  [W('terkeluar', 11.36, 11.76), W('daripada', 11.76, 12.02), W('kulit.', 12.02, 12.26)],
  [W('So', 12.28, 12.58), W('that', 12.58, 12.8), W('kulit', 12.8, 13.12), W('korang', 13.12, 13.34)],
  [W('takde', 13.34, 13.5), W('lah', 13.5, 13.58), W('naik', 13.58, 13.84), W('tiny', 13.84, 13.98, true), W('bumps', 13.98, 14.24, true)],
  [W('ataupun', 14.24, 14.64), W('jerawat.', 14.64, 15.0, true)],
];
