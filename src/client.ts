// The only script that ships to the browser: the opening, dock, theme button, project slides and photo viewer.

import { setUpDock } from './dock.ts';
import { find } from './find.ts';
import { playIntro } from './intro.ts';
import { setUpSlides } from './slides.ts';
import { setUpViewer } from './viewer.ts';

void playIntro();
setUpDock();

type Theme = 'light' | 'dark';

// ---- Theme ----
// No saved choice means "follow the system". The key is shared with macc.lol/photo.

const root = document.documentElement;
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const themeButton = find('#theme', HTMLButtonElement);

const currentTheme = (): Theme => {
  const chosen = root.dataset['theme'];
  if (chosen === 'light' || chosen === 'dark') return chosen;
  return systemDark.matches ? 'dark' : 'light';
};

const otherTheme = (): Theme => (currentTheme() === 'dark' ? 'light' : 'dark');

const labelThemeButton = (): void => themeButton.setAttribute('aria-label', `Switch to ${otherTheme()} mode`);

labelThemeButton();
systemDark.addEventListener('change', labelThemeButton);
themeButton.addEventListener('click', () => {
  const next = otherTheme();
  root.dataset['theme'] = next;
  try {
    localStorage.setItem('theme', next);
  } catch {
    // storage is blocked; the choice lasts for this page view
  }
  labelThemeButton();
});

// ---- Projects ----

const slides = document.querySelector<HTMLElement>('.slides');
if (slides) setUpSlides(slides);

const viewer = document.querySelector<HTMLDialogElement>('#viewer');
if (viewer) setUpViewer(viewer);
