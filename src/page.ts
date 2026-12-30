// Turns the content into the finished pages. Runs at build time, so they work
// (and can be read by search engines) before any script loads.

import * as content from './content.ts';
import type { Category, Link, Page, Photo, Project, Shot } from './content.ts';
import { html, Html } from './html.ts';
import { icon } from './icons.ts';

const directory: Page[] = Object.values(content.pages);

const external = (href: string): Html | false => href.startsWith('http') && html` target="_blank" rel="noopener"`;

const tags = (items: readonly string[]): Html =>
  html`<ul class="tags">${items.map((item) => html`<li>${item}</li>`)}</ul>`;

const image = (photo: Photo, eager = false): Html =>
  html`<img src="${photo.src}" alt="${photo.alt}" width="${photo.width}" height="${photo.height}"${!eager && html` loading="lazy"`}>`;

/** How wide a photo is for its height, for style.css to size it with. */
const ratio = ([photo]: Photo[]): number => (photo ? photo.width / photo.height : 1);

/** A photo that opens in the viewer. Everything inside one [data-gallery] is one set. */
const zoomable = (photo: Photo): Html =>
  html`<button class="zoom" type="button">${image(photo)}</button>`;

const figure = (shot: Shot): Html => html`<figure class="shot" style="--ar:${ratio(shot.photos).toFixed(4)}">
    ${shot.photos.map(zoomable)}
    ${shot.caption && html`<figcaption>${shot.caption}</figcaption>`}
  </figure>`;

/** One big photo with the rest as thumbnails. The viewer shows them whole, with their captions. */
const gallery = (shots: Shot[]): Html => html`<div class="gallery" data-gallery>${shots.map(figure)}</div>`;

const textLink = (link: Link): Html =>
  html`<a class="text-link" href="${link.href}"${external(link.href)}>${link.label} ${icon('arrow_outward')}</a>`;

const projectText = (project: Project): Html => html`<div class="slide__text">
    <h2>${project.title}</h2>
    <p>${project.text}</p>
    ${tags(project.tags)}
    ${project.link && textLink(project.link)}
  </div>`;

/** Heading on the left, content on the right. The heading stays put while the content scrolls by. */
const section = (id: string, title: string, body: Html): Html => html`
  <section class="wrap rise" id="${id}">
    <div class="side">
      <h2 class="side__head">${title}</h2>
      <div class="side__body">${body}</div>
    </div>
  </section>`;

/** The row shared by experience, education and skills. */
const entry = (label: Html, body: Html): Html => html`<li>${label}<div>${body}</div></li>`;

const pageHead = (page: Page, below?: Html): Html => html`
  <header class="wrap page-head">
    <h1>${page.title}</h1>
    ${below}
  </header>`;

const intro = (text: string): Html => html`<p class="intro">${text}</p>`;

/** The projects page and its categories. They show work only; the other pages end with how to reach me. */
const inProjects = (page?: Page): boolean => page?.path.startsWith(content.pages.projects.path) ?? false;

/** The way around the site: a small bar at the bottom of the screen, on every page. */
function dock(current?: Page): Html {
  const contactLink = inProjects(current) ? '/#contact' : '#contact';
  // a category's page counts as part of Projects
  const currentIn = ({ path }: Page): Html | false | undefined =>
    current?.path.startsWith(path) && html` aria-current="${current.path === path ? 'page' : 'true'}"`;
  return html`
  <nav class="dock rise" aria-label="Main">
    ${current && html`<a class="logo" href="/" aria-label="Home">MW<span class="dot">.</span></a>`}
    ${directory.map((page) => html`<a href="${page.path}"${currentIn(page)}>${page.nav}</a>`)}
    <a class="dock__contact" href="${contactLink}">Contact</a>
  </nav>`;
}

/** Top right of every page. */
const themeButton = (): Html => html`
  <button class="icon-button theme rise" id="theme" type="button" aria-label="Switch theme">
    <span class="when-light">${icon('dark_mode')}</span><span class="when-dark">${icon('light_mode')}</span>
  </button>`;

function home(): Html {
  const { greeting, name, sub, print } = content.hero;
  const [art] = print.photos;
  return html`
  <section class="wrap hero" id="hero">
    <div>
      <p class="hero__greeting rise">${greeting}</p>
      <h1 class="rise">${name}<span class="dot">.</span></h1>
      <p class="sub rise">${sub}</p>
    </div>
    <nav class="directory rise" aria-label="Pages">
      ${directory.map((page) => html`<a href="${page.path}">${page.title}</a>`)}
    </nav>
    <figure class="hero__print" id="print">
      ${art && image(art, true)}
      <figcaption class="rise">${print.caption}</figcaption>
    </figure>
  </section>`;
}

/** How wide a row of pictures is for its height. */
const rowRatio = (shots: Shot[]): number => shots.reduce((total, shot) => total + ratio(shot.photos), 0);

/** Pictures side by side, all the same height. */
const strip = (shots: Shot[]): Html => html`<div class="strip" data-gallery style="--sum:${rowRatio(shots).toFixed(4)}">${shots.map(figure)}</div>`;

/** Text and pictures share a card side by side, unless the pictures are a long row or there are none. */
const slideClass = ({ shots, gallery }: Project): string => {
  if (!shots) return 'slide slide--text';
  return !gallery && rowRatio(shots) > 2.2 ? 'slide slide--stacked' : 'slide';
};

function projects(): Html {
  const { intro: line, categories } = content.projects;
  return html`
  ${pageHead(content.pages.projects, intro(line))}
  <nav class="wrap categories rise" aria-label="Kinds of projects">
    ${categories.map((category) => html`<a href="${category.path}">${image(category.cover, true)}<span>${category.title}</span></a>`)}
  </nav>`;
}

/** One category's projects, shown one at a time (slides.ts), with the way to the others on top. */
function category({ title, path, list }: Category): Html {
  return html`
  <header class="wrap tabs">
    <h1 class="unseen">${title}</h1>
    <nav aria-label="Kinds of projects">
      ${content.projects.categories.map((other) => html`<a href="${other.path}"${other.path === path && html` aria-current="page"`}>${other.title}</a>`)}
    </nav>
  </header>
  <nav class="dots" aria-label="Projects">
    ${list.map((project) => html`<a href="#${project.id}" aria-label="${project.title}"></a>`)}
  </nav>
  <div class="slides">
    ${list.map((project) => html`<article class="${slideClass(project)}" id="${project.id}">
      ${projectText(project)}
      ${project.shots && (project.gallery ? gallery(project.shots) : strip(project.shots))}
    </article>`)}
  </div>
  ${viewer()}`;
}

function about(): Html {
  const { headline, tracks, sub, paragraphs, stats } = content.about;
  const { education, skills } = content;
  return html`
  ${pageHead(content.pages.about, html`
    <p class="headline">${headline}</p>
    <ul class="tracks" aria-label="Areas I work in">
      ${tracks.map((track) => html`<li>${icon(track.icon)}${track.label}</li>`)}
    </ul>
    <p class="sub">${sub}</p>`)}
  <div class="wrap about">
    <div class="prose">${paragraphs.map((text) => html`<p>${text}</p>`)}</div>
    <dl class="stats">
      ${stats.map((stat) => html`<div><dt>${stat.label}</dt><dd>${stat.value}</dd></div>`)}
    </dl>
  </div>
  ${section('education', education.title, html`
    <ol class="entries">
      ${education.schools.map((school) => entry(html`<p class="entries__dates">${school.dates}</p>`, html`
        <h3>${school.name}</h3>
        <p class="entries__where">${school.degree.map((line, i) => html`${i > 0 && html`<br>`}${line}`)}</p>
        ${school.details.map((detail) => html`<p>${detail}</p>`)}
        ${tags(school.groups)}`))}
    </ol>`)}
  ${section('skills', skills.title, html`
    <ul class="entries entries--tight">
      ${skills.groups.map((group) => entry(html`<h3>${group.title}</h3>`, tags(group.tags)))}
    </ul>`)}`;
}

function experience(): Html {
  return html`
  ${pageHead(content.pages.experience)}
  <div class="wrap">
    <ol class="entries entries--wide">
      ${content.experience.jobs.map((job) => entry(html`<p class="entries__dates">${job.dates}</p>`, html`
        <h2 class="h3">${job.role}</h2>
        <p class="entries__where">${job.company}</p>
        <p>${job.text}</p>`))}
    </ol>
  </div>`;
}

function hobbies(): Html {
  const { music, video } = content.hobbies;
  const player = (path: string) =>
    `https://w.soundcloud.com/player/?url=https%3A//soundcloud.com/macc14/${path}&color=%23b39df3&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`;

  return html`
  ${pageHead(content.pages.hobbies, intro(content.hobbies.intro))}
  ${section('music', music.title, html`
    <p class="prose">${music.text}</p>
    <div class="players">
      ${music.sets.map((set) => html`<iframe title="${set.title} on SoundCloud" width="100%" height="166" allow="autoplay" loading="lazy" src="${player(set.path)}"></iframe>`)}
    </div>
    <a class="lastfm" href="${music.lastfm.href}" target="_blank" rel="noopener"><img src="${music.lastfm.image}" alt="${music.lastfm.alt}" width="400" height="321" loading="lazy"></a>`)}
  ${section('video', video.title, html`
    <div class="prose">
      <p>${video.text}</p>
      <p>${video.note}</p>
    </div>`)}`;
}

function contact(): Html {
  const { title, text, links } = content.contact;
  return section('contact', title, html`
    <p class="lead">${text}</p>
    <div class="buttons">
      ${links.map((link, i) => html`<a class="button${i === 0 && ' button--filled'}" href="${link.href}"${external(link.href)}>${icon(link.icon)}${link.label}</a>`)}
    </div>`);
}

function viewer(): Html {
  return html`
  <dialog class="viewer" id="viewer" aria-label="Photo viewer">
    <figure>
      <img alt="">
      <figcaption><strong></strong> <span></span></figcaption>
    </figure>
    <button class="icon-button viewer__close" type="button" data-action="close" aria-label="Close">${icon('close')}</button>
    <button class="icon-button viewer__prev" type="button" data-action="prev" aria-label="Previous photo">${icon('chevron_left')}</button>
    <button class="icon-button viewer__next" type="button" data-action="next" aria-label="Next photo">${icon('chevron_right')}</button>
  </dialog>`;
}

/** Home only. Decides, before anything is drawn, whether this visit gets the opening (see intro.ts). */
const homeScript = (): Html => html`
  <script>
    (function () {
      // links to sections of the old one-page site
      var moved = ${new Html(JSON.stringify(content.moved))}[location.hash];
      if (moved) return location.replace(moved);

      var root = document.documentElement;
      var visit = performance.getEntriesByType('navigation')[0];
      var type = visit ? visit.type : 'navigate';
      var fromThisSite = document.referrer.indexOf(location.origin + '/') === 0;
      var arriving = type === 'reload' || (type === 'navigate' && !fromThisSite);
      if (!arriving || location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      root.dataset.intro = 'wait';
      // never leave the page hidden if the main script fails to load
      setTimeout(function () { if (root.dataset.intro === 'wait') delete root.dataset.intro; }, 4000);
    })();
  </script>`;

interface Version {
  css: string;
  js: string;
}

/** `version` busts the browser cache when the styles or script change. */
function render(version: Version, body: Html, current?: Page): string {
  const { meta } = content;
  const oneScreen = inProjects(current) && current !== content.pages.projects; // a category's page, all card
  const titled = (site: string): string => (current ? `${current.nav} - ${site}` : site);
  return html`<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${titled(meta.tab)}</title>
  <meta name="description" content="${current?.description ?? meta.description}">
  <meta property="og:title" content="${titled(meta.title)}">
  <meta property="og:description" content="${current?.description ?? meta.shareDescription}">
  <meta property="og:url" content="${new URL(current?.path ?? '/', meta.url).href}">
  <meta property="og:image" content="${meta.image}">
  <link rel="preload" href="/fonts/archivo-var.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/geist-mono.woff2" as="font" type="font/woff2" crossorigin>
  <script>
    // apply a saved theme before first paint so the page doesn't flash
    try {
      var savedTheme = localStorage.getItem('theme');
      if (savedTheme === 'light' || savedTheme === 'dark') document.documentElement.dataset.theme = savedTheme;
    } catch (e) { }
  </script>${!current && homeScript()}
  <link rel="stylesheet" href="/style.css?v=${version.css}">
  <!-- runs once the page is parsed, but before it is first drawn, so animations start from the right place -->
  <script src="/script.js?v=${version.js}" defer blocking="render"></script>
  <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect width=%22100%22 height=%22100%22 rx=%2230%22 fill=%22%23c4b2f8%22/><text x=%2250%22 y=%2270%22 font-family=%22Archivo,Helvetica,Arial,sans-serif%22 font-weight=%22bold%22 font-size=%2262%22 text-anchor=%22middle%22 fill=%22%23231a3d%22>m.</text></svg>">
</head>

<body>
  <!-- Built from src/ by build.ts. Edit src/content.ts, not this file. -->
  ${themeButton()}
  ${dock(current)}

  <main>
    ${body}
    ${!inProjects(current) && contact()}
  </main>
${!oneScreen && html`
  <footer class="footer rise">
    <div class="wrap footer__inner">
      <a class="logo" href="/" aria-label="Home">MW<span class="dot">.</span></a>
      <p>${content.footer}</p>
    </div>
  </footer>`}
</body>

</html>
`.value;
}

/** Every page of the site, keyed by the file it is written to. */
export function site(version: Version): Record<string, string> {
  const { pages, projects: { categories } } = content;
  return {
    'index.html': render(version, home()),
    'projects/index.html': render(version, projects(), pages.projects),
    ...Object.fromEntries(categories.map((page) => [`${page.path.slice(1)}index.html`, render(version, category(page), page)])),
    'about/index.html': render(version, about(), pages.about),
    'experience/index.html': render(version, experience(), pages.experience),
    'hobbies/index.html': render(version, hobbies(), pages.hobbies),
  };
}
