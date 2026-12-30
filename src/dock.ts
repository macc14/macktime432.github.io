// The glow behind the current link in the dock. It bubbles from link to link: it stretches
// towards the new one, thins out on the way, and plumps back up when it lands.

import { find } from './find.ts';

const GLOW = '::before'; // drawn by style.css on every link, visible on the lit one
const BUBBLE = 520;
const STORED = 'lit';

const calm = matchMedia('(prefers-reduced-motion: reduce)');

/** Where a link's glow is right now, even halfway through a move. */
function glowEdges(link: Element): { left: number; right: number } {
  const box = link.getBoundingClientRect();
  const glow = getComputedStyle(link, GLOW);
  return { left: box.left + (parseFloat(glow.left) || 0), right: box.right - (parseFloat(glow.right) || 0) };
}

function bubble(from: Element | null, to: Element | null): void {
  if (from === to || calm.matches) return;

  // nothing lit before, or nothing lit after: the glow pops in or out on the spot
  if (!from || !to) {
    const [scale, opacity] = to ? [[0.3, 1.1, 1], [0, 1, 1]] : [[1, 0.3], [1, 0]];
    (to ?? from)?.animate({ scale, opacity }, { duration: BUBBLE / 2, easing: 'ease-out', pseudoElement: GLOW });
    return;
  }

  // The glow already belongs to the new link, so it starts out displaced to where the old one was.
  const old = glowEdges(from);
  const box = to.getBoundingClientRect();
  const left = old.left - box.left;
  const right = box.right - old.right;
  const [front, back] = left < 0 ? (['right', 'left'] as const) : (['left', 'right'] as const);
  const start = { left, right };

  to.animate(
    [
      { [front]: `${start[front]}px`, [back]: `${start[back]}px`, top: '0px', bottom: '0px', easing: 'cubic-bezier(0.3, 0, 0.3, 1)' },
      // the front edge arrives while the back is still on its way
      { [front]: '0px', [back]: `${start[back] * 0.55}px`, top: '6px', bottom: '6px', offset: 0.4, easing: 'cubic-bezier(0.4, 0, 0.4, 1)' },
      // the back catches up and squashes it
      { [front]: '-2px', [back]: '9px', top: '-3px', bottom: '-3px', offset: 0.75, easing: 'ease-out' },
      { [front]: '0px', [back]: '0px', top: '0px', bottom: '0px' },
    ],
    { duration: BUBBLE, pseudoElement: GLOW },
  );
}

export function setUpDock(): void {
  const dock = find('.dock', HTMLElement);
  const contactLink = find('.dock__contact', HTMLAnchorElement);
  const pageLink = dock.querySelector('[aria-current]');
  const lit = (): Element | null => (contactLink.hasAttribute('aria-current') ? contactLink : pageLink);

  // Contact is the last section of most pages, not a page of its own, so its link
  // is lit while that section is on screen, instead of the page's own link.
  const lightContact = (on: boolean): void => {
    const from = lit();
    if (on) contactLink.setAttribute('aria-current', 'location');
    else contactLink.removeAttribute('aria-current');
    bubble(from, lit());
  };

  const contact = document.querySelector('#contact');
  const mostly = 0.6;
  let arriving = true;
  const watcher = new IntersectionObserver(
    (entries) => {
      const visible = (entries.at(-1)?.intersectionRatio ?? 0) >= mostly;
      // on a very tall screen it can be visible from the start: that isn't going to it
      lightContact(visible && (!arriving || location.hash === '#contact'));
      arriving = false;
    },
    { threshold: mostly },
  );
  if (contact) watcher.observe(contact); // the projects pages don't have one; there the link leads home
  contactLink.addEventListener('click', () => lightContact(true));

  // Every page is its own document, so the page you leave notes which link was lit,
  // and the page you arrive on starts its glow from there.
  try {
    const last = sessionStorage.getItem(STORED);
    if (last !== null) bubble(dock.querySelector(`a[href$="${CSS.escape(last)}"]`), lit());
    addEventListener('pagehide', () => sessionStorage.setItem(STORED, lit()?.getAttribute('href') ?? ''));
  } catch {
    // storage is blocked: the glow just appears in place
  }
}
