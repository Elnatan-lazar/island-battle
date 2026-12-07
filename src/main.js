// Entry point. Fonts ship with the game (no internet needed in the apps),
// the platform layer starts first, then the game (all parts of src/game, joined by vite.config.js).
import '@fontsource/rubik/hebrew-400.css';
import '@fontsource/rubik/latin-400.css';
import '@fontsource/rubik/hebrew-600.css';
import '@fontsource/rubik/latin-600.css';
import '@fontsource/rubik/cyrillic-400.css';
import '@fontsource/rubik/cyrillic-600.css';
import '@fontsource/secular-one/hebrew-400.css';
import '@fontsource/secular-one/latin-400.css';
import { init } from './platform/index.js';

init().catch((e) => console.error(e)).finally(() => import('virtual:game'));
