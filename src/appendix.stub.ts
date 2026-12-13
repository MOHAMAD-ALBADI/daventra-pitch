import type { Content } from './content/en';

/** The public build carries no judge appendix. The private build swaps this module. */
export interface Appendix {
  title: (lang: 'en' | 'ar') => string;
  tabs: (lang: 'en' | 'ar') => string[];
  panels: (t: Content, lang: 'en' | 'ar') => string[];
}
export const appendix = null as Appendix | null;
