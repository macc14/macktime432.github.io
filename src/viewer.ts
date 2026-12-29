// The photo viewer. Where the browser can, the photo grows out of its thumbnail and shrinks back into it.

import { find } from './find.ts';

export function setUpViewer(viewer: HTMLDialogElement): void {
  const viewerPhoto = find('img', HTMLImageElement, viewer);
  const viewerTitle = find('figcaption strong', HTMLElement, viewer);
  const viewerText = find('figcaption span', HTMLElement, viewer);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  let photos: HTMLImageElement[] = [];
  let index = 0;

  function show(next: number): void {
    index = (next + photos.length) % photos.length;
    const photo = photos[index];
    if (!photo) return;
    viewerPhoto.src = photo.src;
    viewerPhoto.alt = photo.alt;
    const caption = photo.closest('figure')?.querySelector('figcaption')?.textContent ?? '';
    viewerTitle.textContent = photo.alt.startsWith(caption) ? '' : caption;
    viewerText.textContent = photo.alt;
  }

  // The browser refuses to animate if two photos carry the name at once, so only one ever does.
  let named: HTMLImageElement | undefined;
  let latest: ViewTransition | undefined;

  function nameForMorph(photo?: HTMLImageElement): void {
    if (named) named.style.viewTransitionName = '';
    named = photo;
    if (named) named.style.viewTransitionName = 'photo';
  }

  function morph(from: HTMLImageElement, to: HTMLImageElement, change: () => void): void {
    if (!('startViewTransition' in document) || calm.matches) {
      change();
      return;
    }
    nameForMorph(from);
    document.documentElement.dataset['morph'] = ''; // only the photo moves, see the end of style.css
    const transition = document.startViewTransition(async () => {
      nameForMorph();
      change();
      nameForMorph(to);
      await to.decode().catch(() => undefined);
    });
    latest = transition;
    // a quick second click cancels the first animation; the change itself still happens
    transition.ready.catch(() => undefined);
    void transition.finished.finally(() => {
      if (latest !== transition) return;
      nameForMorph();
      delete document.documentElement.dataset['morph'];
    });
  }

  function closeViewer(): void {
    const thumbnail = photos[index];
    if (thumbnail) morph(viewerPhoto, thumbnail, () => viewer.close());
    else viewer.close();
  }

  for (const gallery of document.querySelectorAll('[data-gallery]')) {
    const images = [...gallery.querySelectorAll<HTMLImageElement>('.zoom img')];
    images.forEach((image, i) => {
      image.closest('button')?.addEventListener('click', () => {
        photos = images;
        viewer.classList.toggle('viewer--single', images.length === 1);
        morph(image, viewerPhoto, () => {
          show(i);
          viewer.showModal();
        });
      });
    });
  }

  viewer.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const action = event.target.closest('button')?.dataset['action'];
    if (action === 'prev') show(index - 1);
    else if (action === 'next') show(index + 1);
    else if (action === 'close' || !event.target.closest('figure')) closeViewer();
  });

  viewer.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeViewer();
  });

  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
}
