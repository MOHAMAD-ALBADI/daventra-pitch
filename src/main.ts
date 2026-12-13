import '@fontsource/sora/latin-400.css';
import '@fontsource/sora/latin-600.css';
import '@fontsource/sora/latin-700.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-700.css';
import './styles/base.css';
import './styles/slides.css';

import { startDeck } from './engine/deck';
import { cover, problemSlide, solution } from './slides/opening';
import { compare, demoSlide, marketSlide } from './slides/proof';
import { canvas, financialsSlide } from './slides/business';
import { askSlide, team } from './slides/closing';

startDeck(document.getElementById('app')!, [
  cover, problemSlide, solution, demoSlide, marketSlide, compare, canvas, financialsSlide, team, askSlide,
]);
