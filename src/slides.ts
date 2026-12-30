// One category's projects, one card at a time. A swipe, a push of the wheel or trackpad, an arrow key
// or a dot moves to another: the card on top slides away and the one behind it comes forward.
// Going back is the same move in reverse. Without this script the cards are a plain list.

import { find } from './find.ts';

type Axis = 'x' | 'y';
type Pose = Record<'transform' | 'opacity' | 'visibility' | 'zIndex', string>;

interface Move {
  to: number;
  axis: Axis;
  forward: boolean;
  /** The card that slides away, or back in, and the one behind it. */
  top: HTMLElement;
  under: HTMLElement;
}

const DURATION = 460;

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const small = matchMedia('(max-width: 960px)'); // the same width as in style.css

const within = (n: number): number => Math.min(1, Math.max(0, n));

const pose = (transform: string, opacity: number, zIndex: number): Pose => ({
  transform,
  opacity: String(opacity),
  zIndex: String(zIndex),
  visibility: 'visible',
});

/** Both cards, from `gone` 0 (the top one in place) to 1 (it has left, the one behind has its place). */
const poses = (axis: Axis, gone: number): [top: Pose, under: Pose] => {
  // off the left of the screen, right under your finger, or off the top
  const away = axis === 'x' ? `translateX(${-100 * gone}vw)` : `translateY(calc(${-100 * gone}% - ${100 * gone}px))`;
  return [pose(away, 1, 1), pose(`scale(${0.92 + 0.08 * gone})`, within(gone * 1.4), 0)];
};

export function setUpSlides(deck: HTMLElement): void {
  const cards = [...deck.children].filter((card) => card instanceof HTMLElement);
  const dots = [...find('.dots', HTMLElement).querySelectorAll('a')];
  let current = 0;
  let running: Animation[] = [];

  const show = (index: number): void => {
    current = index;
    cards.forEach((card, i) => (card.inert = i !== index)); // style.css hides inert cards
    dots.forEach((dot, i) => (i === index ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current')));
  };

  const plan = (to: number, axis: Axis): Move | undefined => {
    const [from, next] = [cards[current], cards[to]];
    if (!from || !next || from === next) return;
    const forward = to > current;
    return { to, axis, forward, top: forward ? from : next, under: forward ? next : from };
  };

  const posesAt = ({ axis, forward }: Move, progress: number): [Pose, Pose] => poses(axis, forward ? progress : 1 - progress);

  /** Plays the rest of a move from where it is now: to its end, or back to the start. */
  const play = (move: Move, from: number, until: 0 | 1): void => {
    stop();
    if (until === 1) {
      show(move.to);
      history.replaceState(null, '', `#${cards[move.to]?.id}`); // so a reload or a shared link opens this one
    }
    if (calm.matches) return;
    const steps = 16;
    const frames = Array.from({ length: steps + 1 }, (_, i) => posesAt(move, from + ((until - from) * i) / steps));
    const timing = {
      duration: Math.max(220, DURATION * Math.abs(until - from)),
      // after a swipe it carries on at speed; from a standstill it also eases in
      easing: from > 0 ? 'cubic-bezier(0.2, 0.7, 0.3, 1)' : 'cubic-bezier(0.35, 0, 0.1, 1)',
    };
    running = [
      move.top.animate(frames.map(([top]) => ({ ...top })), timing),
      move.under.animate(frames.map(([, under]) => ({ ...under })), timing),
    ];
  };

  /** Ends whatever is moving, with every card where it belongs. */
  const stop = (): void => {
    for (const animation of running) animation.cancel();
    running = [];
    for (const card of cards) card.removeAttribute('style');
  };

  const go = (to: number, axis: Axis): boolean => {
    const move = plan(to, axis);
    if (move) play(move, 0, 1);
    return move !== undefined;
  };

  const fromAddress = (): number => Math.max(0, cards.findIndex((card) => `#${card.id}` === location.hash));

  deck.classList.add('deck');
  show(fromAddress());
  addEventListener('hashchange', () => go(fromAddress(), 'x'));

  dots.forEach((dot, i) =>
    dot.addEventListener('click', (event) => {
      event.preventDefault();
      go(i, small.matches ? 'x' : 'y');
    }),
  );

  swipes(deck, { current: () => current, cards, plan, posesAt, play, stop });
  wheel((direction, axis) => go(current + direction, axis));
  keys((direction, axis) => go(current + direction, axis));
}

interface Deck {
  cards: HTMLElement[];
  current: () => number;
  plan: (to: number, axis: Axis) => Move | undefined;
  posesAt: (move: Move, progress: number) => [Pose, Pose];
  play: (move: Move, from: number, until: 0 | 1) => void;
  stop: () => void;
}

/** The card follows your finger. Let go and it moves on, or falls back if you barely moved it. */
function swipes(deck: HTMLElement, { cards, current, plan, posesAt, play, stop }: Deck): void {
  const slop = 8; // px before a touch counts as a swipe and not a tap
  const enough = 60; // px that count as a swipe however slow it was
  const flick = 0.3; // px per ms that count as one however short it was

  let touch: { id: number; x: number; y: number; swiping: boolean; at: number; lastX: number; speed: number } | undefined;

  const place = (dx: number): Move | undefined => {
    for (const card of cards) card.removeAttribute('style');
    const move = plan(current() + (dx < 0 ? 1 : -1), 'x');
    if (calm.matches) return move;
    if (move) {
      const [top, under] = posesAt(move, within(Math.abs(dx) / innerWidth));
      Object.assign(move.top.style, top);
      Object.assign(move.under.style, under);
    } else {
      const card = cards[current()]; // nothing that way: it gives a little, then springs back
      if (card) card.style.transform = `translateX(${dx / 5}px)`;
    }
    return move;
  };

  deck.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' || !event.isPrimary) return;
    const { pointerId: id, clientX: x, clientY: y, timeStamp: at } = event;
    touch = { id, x, y, swiping: false, at, lastX: x, speed: 0 };
  });

  deck.addEventListener('pointermove', (event) => {
    if (event.pointerId !== touch?.id) return;
    if (!touch.swiping) {
      const [dx, dy] = [Math.abs(event.clientX - touch.x), Math.abs(event.clientY - touch.y)];
      if (dx < slop || dx < dy) return;
      stop();
      deck.setPointerCapture(touch.id); // from here on it is a swipe, not a tap on a photo or link
      touch.swiping = true;
      touch.x = event.clientX;
    }
    const time = Math.max(1, event.timeStamp - touch.at);
    touch.speed = 0.5 * touch.speed + (0.5 * (event.clientX - touch.lastX)) / time;
    touch.at = event.timeStamp;
    touch.lastX = event.clientX;
    place(event.clientX - touch.x);
  });

  const release = (event: PointerEvent): void => {
    if (event.pointerId !== touch?.id) return;
    const { swiping, x, lastX, at, speed: lastSpeed } = touch;
    touch = undefined;
    if (!swiping) return;

    const dx = lastX - x;
    const speed = event.timeStamp - at > 100 ? 0 : lastSpeed; // held still before letting go
    const turnedBack = speed * dx < 0 && Math.abs(speed) > flick;
    const meant = !turnedBack && (Math.abs(dx) > enough || Math.abs(speed) > flick);
    const move = place(dx);
    if (move) {
      play(move, within(Math.abs(dx) / innerWidth), meant && event.type === 'pointerup' ? 1 : 0);
      return;
    }
    const card = cards[current()];
    const pulled = card?.style.transform;
    stop();
    if (pulled) card.animate({ transform: [pulled, 'none'] }, { duration: 260, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' });
  };
  deck.addEventListener('pointerup', release);
  deck.addEventListener('pointercancel', release);
}

type Step = (direction: number, axis: Axis) => boolean;

/** On a small window the card can be taller than the screen. Then up and down scroll, as anywhere. */
const pageScrolls = (): boolean => document.documentElement.scrollHeight > innerHeight + 1;

/** One push of the wheel or trackpad, one card, however hard the push. */
function wheel(step: Step): void {
  const nudge = 4; // px: less than this is a finger resting on the trackpad
  const pause = 120; // ms without a wheel event: the next one is a new push

  let spent = false; // this push has had its move
  let travel = 0;
  let faintest = 0;
  let pushedAt = 0;
  let movedAt = -DURATION;

  const onWheel = (event: WheelEvent): void => {
    const axis = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? 'x' : 'y';
    const delta = axis === 'x' ? event.deltaX : event.deltaY;
    const inViewer = event.target instanceof Element && event.target.closest('dialog');
    const zooming = event.ctrlKey;
    if (inViewer || zooming || (axis === 'y' && pageScrolls())) return;

    // A trackpad keeps sending ever smaller events after the fingers lift. Growing again means a new swipe.
    const size = Math.abs(delta);
    const paused = event.timeStamp - pushedAt > pause;
    const rested = event.timeStamp - movedAt > DURATION;
    if (rested && (paused || (spent && size > faintest * 2 + 10))) {
      spent = false;
      travel = 0;
      faintest = size;
    }
    pushedAt = event.timeStamp;
    faintest = Math.min(faintest, size);

    if (!spent) {
      travel += delta;
      if (Math.abs(travel) >= nudge) {
        if (!step(Math.sign(travel), axis)) return; // no more cards that way
        spent = true;
        movedAt = event.timeStamp;
      }
    }
    event.preventDefault();
  };

  addEventListener('wheel', onWheel, { passive: false });
}

function keys(step: Step): void {
  const moves: Record<string, [direction: number, axis: Axis]> = {
    ArrowRight: [1, 'x'],
    ArrowLeft: [-1, 'x'],
    ArrowDown: [1, 'y'],
    ArrowUp: [-1, 'y'],
    PageDown: [1, 'y'],
    PageUp: [-1, 'y'],
  };

  addEventListener('keydown', (event) => {
    const move = moves[event.key];
    const shortcut = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
    if (!move || shortcut || document.querySelector('dialog[open]')) return;
    if (move[1] === 'y' && pageScrolls()) return;
    if (step(...move)) event.preventDefault();
  });
}
