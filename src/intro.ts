// The opening: the print in the hero starts out shuffled, sorts itself, and settles into the page.
//
// This replays the real bubble sort behind the DES255 prints. SHUFFLED is the order of the circles
// in the "initial state" print. The last pair trades places on comparison 603, which leaves them in
// the order of the "sorted" print, so the drawing lines up with the picture it turns into.

// prettier-ignore
const SHUFFLED = [
   3,  4,  9, 22,  2, 21,
  12, 28, 19, 29, 13, 33,
  30, 16, 25,  6, 14, 34,
   5, 15, 27,  7,  1, 26,
  23, 11, 20, 35, 32,  0,
  31, 10, 18, 24,  8, 17,
];
const COMPARISONS = 603;

// the print, in its own pixels
const WIDTH = 850;
const HEIGHT = 1100;
const PAPER = '#f5f1e6';
const COLUMNS = [127, 246, 365, 484, 603, 722];
const ROWS = [185, 335.5, 486, 636, 786.5, 937];

// timing, in milliseconds
const POP = 320;
const POP_STAGGER = 9;
const SORT_START = 420;
const SORT = 1900;
const SETTLE = 800;

const clamp = (value: number): number => Math.min(1, Math.max(0, value));
const easeInOut = (t: number): number => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2);
const overshoot = (t: number): number => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

const diameter = (size: number): number => 18.5 + size * 2.47;

/** Small circles are printed in blue, large ones in pink, and the ones between in both. */
function ink(size: number): string {
  const pink = (size / 35) ** 1.6;
  const mix = (blue: number, full: number): number => Math.round(blue + (full - blue) * pink);
  return `rgb(${mix(56, 251)} ${mix(144, 104)} ${mix(203, 186)})`;
}

/** Bubble sort that can be run a few comparisons at a time. */
function bubbleSort(values: number[]): (comparisons: number) => void {
  let done = 0;
  let pass = 0;
  let i = 0;
  return (comparisons) => {
    for (; done < comparisons; done++) {
      const a = values[i];
      const b = values[i + 1];
      if (a !== undefined && b !== undefined && a > b) {
        values[i] = b;
        values[i + 1] = a;
      }
      i++;
      if (i === values.length - 1 - pass) {
        i = 0;
        pass++;
      }
    }
  };
}

function drawPaper(pen: CanvasRenderingContext2D): void {
  pen.fillStyle = PAPER;
  pen.fillRect(0, 0, WIDTH, HEIGHT);
  pen.strokeStyle = '#000';
  pen.lineWidth = 2;
  pen.beginPath();
  // crop marks
  for (const [x, y, dx, dy] of [[40, 40, 30, 30], [810, 40, -30, 30], [40, 1060, 30, -30], [810, 1060, -30, -30]] as const) {
    pen.moveTo(x + dx, y);
    pen.lineTo(x, y);
    pen.lineTo(x, y + dy);
  }
  // registration mark
  pen.moveTo(434, 550);
  pen.arc(425, 550, 9, 0, Math.PI * 2);
  pen.moveTo(414, 550);
  pen.lineTo(436, 550);
  pen.moveTo(425, 539);
  pen.lineTo(425, 561);
  pen.stroke();
}

/** Runs only if the script in the page's head asked for it, by setting data-intro on <html>. */
export async function playIntro(): Promise<void> {
  const root = document.documentElement;
  if (root.dataset['intro'] !== 'wait') return;

  const print = document.querySelector('#print');
  const picture = print?.querySelector('img');
  const canvas = document.createElement('canvas');
  const pen = canvas.getContext('2d');
  if (!print || !picture || !pen || scrollY > 0) {
    delete root.dataset['intro'];
    return;
  }

  root.dataset['intro'] = 'sort';

  // Any sign of impatience ends it at once.
  const skipped = new AbortController();
  const { signal } = skipped;
  for (const type of ['pointerdown', 'keydown', 'wheel', 'touchmove']) {
    addEventListener(type, () => skipped.abort(), { signal, passive: true });
  }
  signal.addEventListener('abort', () => {
    canvas.remove();
    delete root.dataset['intro'];
  });

  // The canvas sits exactly over the picture, and is moved and scaled up from there to fill the screen.
  const box = picture.getBoundingClientRect();
  const scale = Math.min((innerHeight * 0.76) / box.height, (innerWidth * 0.82) / box.width);
  const away = `translate(${innerWidth / 2 - (box.left + box.width / 2)}px, ${innerHeight / 2 - (box.top + box.height / 2)}px) scale(${scale})`;
  const density = Math.min(devicePixelRatio, 2) * Math.max(scale, 1);
  canvas.width = Math.round(box.width * density);
  canvas.height = Math.round((canvas.width * HEIGHT) / WIDTH);
  canvas.style.transform = away;
  canvas.ariaHidden = 'true';
  print.append(canvas);
  pen.scale(canvas.width / WIDTH, canvas.width / WIDTH);

  const values = [...SHUFFLED];
  const shown = [...SHUFFLED];
  const sortTo = bubbleSort(values);
  let start: number | undefined;
  let previous = 0;

  const sorted = new Promise<void>((resolve) => {
    const frame = (now: number): void => {
      if (signal.aborted) return;
      start ??= now;
      const time = now - start;
      const progress = clamp((time - SORT_START) / SORT);
      sortTo(Math.round(COMPARISONS * easeInOut(progress)));

      drawPaper(pen);
      const follow = 1 - Math.exp(-(now - previous) / 45);
      previous = now;
      values.forEach((value, i) => {
        const size = (shown[i] ?? value) + (value - (shown[i] ?? value)) * follow;
        shown[i] = size;
        const pop = overshoot(clamp((time - i * POP_STAGGER) / POP));
        pen.fillStyle = ink(size);
        pen.beginPath();
        pen.arc(COLUMNS[i % 6] ?? 0, ROWS[Math.floor(i / 6)] ?? 0, Math.max(0, (diameter(size) / 2) * pop), 0, Math.PI * 2);
        pen.fill();
      });

      if (progress === 1) resolve();
      // keep drawing while the last circles ease into place
      if (canvas.isConnected) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });

  canvas.animate({ opacity: [0, 1] }, { duration: 200 });
  await sorted;

  // Settle: the print shrinks into its place while the rest of the page comes in around it.
  root.dataset['intro'] = 'settle';
  const settle = canvas.animate(
    { transform: [away, 'none'] },
    { duration: SETTLE, easing: 'cubic-bezier(0.65, 0, 0.15, 1)', fill: 'forwards' },
  );
  const arrivals = document.getAnimations().filter((animation) => animation instanceof CSSAnimation);
  await settle.finished;
  await picture.decode().catch(() => undefined);
  canvas.className = 'landed'; // the picture is allowed to show, underneath
  await canvas.animate({ opacity: [1, 0] }, { duration: 220, fill: 'forwards' }).finished;
  await Promise.allSettled(arrivals.map((animation) => animation.finished));
  skipped.abort();
}
