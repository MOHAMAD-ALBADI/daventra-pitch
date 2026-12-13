// The states worth capturing: every slide, plus the expanded views of slides 7 and 8.
export const PAGES = [
  [1, 0], [2, 0], [3, 2], [4, 0], [5, 0], [6, 0], [7, 0], [7, 1], [7, 2], [8, 0], [8, 1], [9, 0], [10, 0],
].map(([slide, step]) => ({ slide, step, name: `${String(slide).padStart(2, '0')}${step && slide !== 3 ? `-${step}` : ''}` }));
