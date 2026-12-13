import type { Content } from '../content/en';

export type Theme = 'dark' | 'light' | 'deep';

export interface SlideCtx {
  t: Content;
  lang: 'en' | 'ar';
  /** True when motion is reduced or the page is being captured. */
  still: () => boolean;
}

export interface SlideHandle {
  enter?: () => void;
  leave?: () => void;
  step?: (n: number) => void;
}

export interface Slide {
  theme: Theme;
  /** Number of presenter-controlled reveals after the slide opens. */
  steps: number;
  /** Extra views reachable only by their buttons (or E), never by "next". */
  extra?: number;
  /** Going back into this slide shows its first state instead of the last one. */
  rewind?: boolean;
  sources: string[];
  render: (c: SlideCtx) => string;
  mount?: (el: HTMLElement, c: SlideCtx) => SlideHandle;
}

/** Keeps numbers and Latin units in reading order inside Arabic text. */
export const num = (s: string | number) => `<bdi dir="ltr">${s}</bdi>`;
export const fmt = (n: number) => n.toLocaleString('en-US');
export const delay = (ms: number) => `style="--d:${ms}ms"`;
export const title = (text: string, ms = 0) => `<h1 class="title rise" ${delay(ms)}>${text}</h1>`;
/** Segmented control that switches a slide between its views. */
export const views = (names: string[]) =>
  `<div class="views" role="tablist">${names.map((n, i) => `<button type="button" role="tab" data-set="${i}">${n}</button>`).join('')}</div>`;
