// Everything the site says. Edit this file, then run `npm run build`.

import { html, type Html } from './html.ts';
import type { IconName } from './icons.ts';

export interface Photo {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** One caption over one or more photos. */
export interface Shot {
  photos: Photo[];
  caption?: string;
}

export interface Link {
  label: string;
  href: string;
}

export interface Project {
  /** Its own address, on its category's page: /projects/websites/#id */
  id: string;
  title: string;
  text: string;
  tags: string[];
  link?: Link;
  /** Shown side by side, or as one big picture with thumbnails if `gallery` is set. */
  shots?: Shot[];
  gallery?: boolean;
}

export interface Job {
  dates: string;
  role: string;
  company: string;
  text: string;
}

export interface School {
  name: string;
  degree: string[];
  dates: string;
  details: string[];
  groups: string[];
}

export interface TagGroup {
  title: string;
  tags: string[];
}

/** Every page but home. `nav` is the name on its link, `title` the heading on the page itself. */
export interface Page {
  path: string;
  nav: string;
  title: string;
  description: string;
}

/** A group of projects, on a page of its own. */
export interface Category extends Page {
  cover: Photo;
  list: Project[];
}

const photo = (src: string, width: number, height: number, alt: string): Photo => ({
  src: `/img/${src}`,
  alt,
  width,
  height,
});

const shot = (caption: string | undefined, ...photos: Photo[]): Shot => ({ caption, photos });

export const meta = {
  /** On the browser tab. */
  tab: "hi, i'm mack!",
  /** On previews of shared links. */
  title: 'Mack Wozniak',
  description:
    'Mack Wozniak, a computer science + design student at UIC building software, interfaces, and the systems behind them.',
  shareDescription:
    'Computer science + design student at UIC. Software engineering, UI/UX and product design, IT and systems.',
  url: 'https://macc.lol/',
  image: 'https://macc.lol/img/des255_riso_sorted.jpg',
};

export const hero: {
  greeting: string;
  name: string;
  sub: string;
  print: Shot;
} = {
  greeting: "hi, i'm",
  name: 'mack!',
  sub: 'cs/des @ uic, ui/ux, it + systems integration',
  print: shot(
    'bubble sort → riso, DES255',
    photo('des255_riso_sorted.jpg', 850, 1100, 'Risograph print of a finished bubble sort, circles on cream paper from small and blue to large and pink'),
  ),
};

export const about: {
  title: string;
  headline: string;
  tracks: { label: string; icon: IconName }[];
  sub: string;
  paragraphs: Html[];
  stats: { label: string; value: string }[];
} = {
  title: 'about me',
  headline: 'Computer science + design student building software, interfaces, and the systems behind them.',
  tracks: [
    { label: 'Software Engineering', icon: 'code' },
    { label: 'UI/UX & Product Design', icon: 'palette' },
    { label: 'IT & Systems', icon: 'dns' },
  ],
  sub: 'uic, chicago, il. also a dj, filmmaker, and photographer.',
  paragraphs: [
    html`i'm a college junior at the <strong>University of Illinois Chicago</strong> passionate about technology, design, and media creation, combining my love for computer science and design to create meaningful digital experiences.`,
    html`Through roles in web design, tech support, radio blogging, and cultural organizations, I've built a diverse skillset spanning front-end development, creative media, and leadership. I'm a <strong>UIC Chancellor Scholarship</strong> recipient and <strong>Honors College of Engineering</strong> member, always looking for ways to merge code with creativity. also, i made the dean's list for 2 different colleges in fall 2025!`,
  ],
  stats: [
    { label: 'College GPA', value: '3.8' },
    { label: 'Roles', value: '5+' },
    { label: 'Years Web Dev', value: '7+' },
    { label: 'CS + Design', value: 'BS' },
  ],
};

export const experience: { title: string; jobs: Job[] } = {
  title: 'experience',
  jobs: [
    {
      dates: 'Jan 2026 - Present',
      role: 'Historian',
      company: 'Filipinos in Alliance (FIA) at UIC, Chicago, IL',
      text: "Photograph and film organization events; produce monthly video recaps and graphics for social media. Manage the FIArts creative subgroup and curate the organization's media archive.",
    },
    {
      dates: 'May 2025 - Present',
      role: 'Sales Advisor & Technical Consultant',
      company: 'Best Buy, Norridge, IL',
      text: 'Translate customer needs into hardware recommendations, and diagnose and troubleshoot hardware and software issues.',
    },
    {
      dates: 'Jan 2019 - Present',
      role: 'Web Designer & Independent IT Consultant',
      company: 'Self-Employed, Chicago, IL',
      text: 'Gather requirements from small-business clients and build responsive websites in HTML, CSS, JavaScript, jQuery, and WordPress. Migrated legacy sites to mobile-friendly versions; troubleshoot client networks and hardware.',
    },
    {
      dates: 'Summer 2022 - Summer 2026',
      role: 'Summer Tech Lead',
      company: 'Skokie School District 73.5, Skokie, IL',
      text: 'Led summer IT projects alongside district staff, configuring and deploying devices for students and faculty. Designed and rolled out an inventory tracking system to track and validate staff and student devices. Ran live-streaming for school board meetings; helped migrate the district to a cloud-based phone service.',
    },
    {
      dates: 'Sep 2025 - Mar 2026',
      role: 'Music Blogger',
      company: 'UIC Radio, Chicago, IL',
      text: 'Wrote weekly music features, album reviews, and artist spotlights.',
    },
  ],
};

export const education: { title: string; schools: School[] } = {
  title: 'education',
  schools: [
    {
      name: 'University of Illinois Chicago',
      degree: ['BS in Computer Science + Design', 'Minor in Business Administration'],
      dates: 'Aug 2025 - Dec 2028',
      details: [
        "GPA: 3.8/4.00. Chancellor Scholarship, Honors College of Engineering, Dean's List (Fall 2025).",
        'Relevant coursework: Data Structures, Object-Oriented Programming, Systems Programming, Hardware-Software Integration.',
      ],
      groups: ['FIA', 'FIArts', 'VSA', 'UIC Radio', 'Couture Du Jour', 'Music Producers Collective'],
    },
    {
      name: 'Northside College Prep',
      degree: ['High School Diploma'],
      dates: 'Sep 2021 - Jun 2025',
      details: ['GPA: 4.85'],
      groups: ['Film Club', 'Esports', 'CS Honor Society', 'Japanese Honor Society', 'Polish Club'],
    },
  ],
};

export const skills: { title: string; groups: TagGroup[] } = {
  title: 'skills',
  groups: [
    { title: 'Languages', tags: ['C++', 'C', 'Python', 'Java', 'Swift', 'JavaScript', 'TypeScript', 'HTML/CSS'] },
    {
      title: 'Frameworks & Libraries',
      tags: ['SwiftUI', 'SwiftData', 'WidgetKit', 'Flask', 'Google Test (gTest)', 'jQuery', 'p5.js'],
    },
    { title: 'Web', tags: ['Responsive Design', 'REST APIs', 'WordPress', 'Squarespace', 'Shopify'] },
    {
      title: 'Tools & Systems',
      tags: ['Linux', 'Git/GitHub', 'TrueNAS Scale', 'Nginx', 'Cloudflare', 'MQTT', 'ESP32 Microcontrollers', 'WLED'],
    },
    {
      title: 'Practices',
      tags: ['Object-Oriented Programming', 'Unit Testing', 'Debugging', 'Troubleshooting', 'Technical Documentation'],
    },
    {
      title: 'Design',
      tags: ['UI/UX Design', 'Graphic Design', 'Logo & Brand Identity', 'Page Layout', 'Social Media Design'],
    },
    {
      title: 'Media',
      tags: [
        'Photography',
        'Videography',
        'Video Editing',
        'Animation',
        'Photoshop',
        'Premiere Pro',
        'After Effects',
        'Digital Asset Management',
      ],
    },
    {
      title: 'Professional',
      tags: ['Requirements Gathering', 'Project Planning', 'IT Support', 'Device Deployment', 'Customer Service'],
    },
  ],
};

export const projects: { title: string; intro: string; categories: Category[] } = {
  title: 'projects',
  intro: "work i've done focusing on my future career path",

  /** The buttons on the projects page. Each opens its own page, with its projects in this order. */
  categories: [
    {
      path: '/projects/websites/',
      nav: 'Websites',
      title: 'websites',
      description: 'Websites designed and built by Mack Wozniak.',
      cover: photo('mgcoaching.jpg', 1600, 1000, ''),
      list: [
        {
          id: 'mgcoaching',
          title: 'Mastering Growth (mgcoach.ing)',
          text: 'Website for a Chicago tutoring and family coaching practice. Each service has its own page, and parents can pick a time on the built-in calendar.',
          tags: ['Next.js', 'Web Design', 'Education'],
          link: { label: 'Visit Site', href: 'https://mgcoach.ing' },
          shots: [shot(undefined, photo('mgcoaching.jpg', 1600, 1000, 'Mastering Growth home page: a large serif headline next to an illustration of green branches with red berries'))],
        },
        {
          id: 'gen-z-realty',
          title: 'Gen Z Realty',
          text: 'A modern real estate brokerage website built on Squarespace. Designed to build trust with a younger demographic through bold imagery and clean UI.',
          tags: ['Squarespace', 'Web Design', 'Real Estate'],
          link: { label: 'Visit Site', href: 'https://genzrealty.com' },
          shots: [shot(undefined, photo('genzrealty.jpg', 1600, 1000, 'Gen Z Realty home page'))],
        },
        {
          id: 'city-ash-soap',
          title: 'City Ash Soap',
          text: 'E-commerce storefront on Shopify for a handcrafted soap and candle brand. Features a custom Chicago skyline illustration and clean product layouts.',
          tags: ['Shopify', 'E-Commerce', 'Branding'],
          link: { label: 'Visit Site', href: 'https://cityashsoap.com' },
          shots: [shot(undefined, photo('cityash.jpg', 1600, 1000, 'City Ash Soap home page'))],
        },
        {
          id: 'this-website',
          title: 'this website!',
          text: 'Designed and coded macc.lol, a responsive portfolio showcasing design, development, and media work, using html, css, and typescript.',
          tags: ['HTML', 'CSS', 'TypeScript', 'UI/UX'],
        },
      ],
    },
    {
      path: '/projects/software/',
      nav: 'Software',
      title: 'software',
      description: 'An iOS app and a C++ search engine by Mack Wozniak.',
      cover: photo('encore_upcoming.jpg', 590, 1200, ''),
      list: [
        {
          id: 'encore',
          title: 'Encore (iOS App)',
          text: 'Built a native iOS app in SwiftUI and SwiftData to log upcoming and past concerts. Integrated the Bandsintown, Ticketmaster, and Setlist.fm REST APIs to autofill event details and fetch setlists. Added WidgetKit home-screen countdowns and notification reminders; designed the full UI and original logo.',
          tags: ['SwiftUI', 'SwiftData', 'WidgetKit', 'REST APIs'],
          link: { label: 'View Repository', href: 'https://github.com/macc14/encore' },
          shots: [
            shot(undefined, photo('encore_upcoming.jpg', 590, 1200, 'Encore upcoming view')),
            shot(undefined, photo('encore_past.jpg', 590, 1200, 'Encore past view')),
            shot(undefined, photo('encore_stats.jpg', 590, 1200, 'Encore stats view')),
            shot(undefined, photo('encore_detail.jpg', 599, 1200, 'Encore detail view')),
          ],
        },
        {
          id: 'search-index',
          title: 'C++ Search Index & Cryptography Engine',
          text: 'Built a C++ program that parses text files, constructs inverted and artist indices, and answers search queries. Wrote Google Test (gTest) unit tests for string-processing and cipher functions, covering edge cases.',
          tags: ['C++', 'Google Test', 'Unit Testing'],
        },
      ],
    },
    {
      path: '/projects/smart-home/',
      nav: 'Smart Home',
      title: 'smart home',
      description: 'Home Assistant, Alexa, and home lab projects by Mack Wozniak.',
      cover: photo('dashboard_home.jpg', 840, 1800, ''),
      list: [
        {
          id: 'smart-home',
          title: 'Smart Home Dashboard & Home Lab',
          text: 'Hand-wired custom lighting on an ESP32 microcontroller running WLED, controlled over MQTT. Built a dashboard to control IoT devices; self-host services on Linux/TrueNAS behind Nginx and Cloudflare.',
          tags: ['ESP32', 'WLED', 'MQTT', 'TrueNAS', 'Nginx'],
          shots: [
            shot(undefined, photo('dashboard_home.jpg', 840, 1800, 'Smart home dashboard on a phone, top of the home page: greeting, weather, bedroom lights with brightness sliders, and light scenes')),
            shot(undefined, photo('dashboard_media.jpg', 840, 1800, 'Smart home dashboard, further down: music and TV controls, and what is going on in the house right now, with private details blurred')),
            shot(undefined, photo('dashboard_rooms.jpg', 840, 1800, 'Smart home dashboard, rooms by floor: lights, speakers, and TVs for each room')),
          ],
        },
        {
          id: 'range-extras',
          title: 'Range Extras for Home Assistant',
          text: "Built a custom Home Assistant integration in Python that adds what the built-in SmartThings one is missing for my Samsung range: an on/off sensor for each burner, and sending a mode, temperature, and time to the oven. Reuses the existing SmartThings connection, won't send if nobody is home or the oven is already on, and is tested with pytest against a simulated range.",
          tags: ['Python', 'Home Assistant', 'SmartThings', 'pytest'],
          link: { label: 'View Repository', href: 'https://github.com/macc14/range-extras' },
          shots: [shot(undefined, photo('range_extras.jpg', 840, 1452, 'Range Extras in Home Assistant: a live view of the five burners, and buttons that send a cooking mode, temperature, and time to the oven'))],
        },
        {
          id: 'alexa-skill',
          title: 'Music Assistant Alexa Skill',
          text: 'Built a Python/Flask API bridge that lets Alexa voice commands control a self-hosted Music Assistant server. Configured the interaction model and audio directives to stream music from the backend to Echo devices.',
          tags: ['Python', 'Flask', 'REST APIs'],
        },
      ],
    },
    {
      path: '/projects/design/',
      nav: 'Design',
      title: 'design',
      description: 'Interface, print, and photography projects by Mack Wozniak.',
      cover: photo('des255_riso_mid.jpg', 850, 1100, ''),
      list: [
        {
          id: 'madebyrox',
          gallery: true,
          title: 'madebyrox Shop Redesign (Figma)',
          text: "Redesigned the shop page from scratch for madebyrox, my friend Landon Roxas's small-batch clothing brand from the Bay, as a side project outside of classes. Put sizes, fit notes, and stock right on each product card, turned sold-out sizes into a text-me-when-it's-back signup, and added a \"look inside\" section on how each piece is made. Designed for desktop and mobile, then wired both into a clickable prototype.",
          tags: ['Figma', 'UI/UX', 'Prototyping', 'Responsive Design', 'E-Commerce'],
          shots: [
            shot(
              'desktop hero',
              photo('madebyrox_desktop_hero.jpg', 1600, 1060, 'madebyrox desktop shop: shop the latest drop headline, film-strip photos of both pieces, and a join the text list bar above the nav'),
            ),
            shot(
              'desktop + mobile',
              photo('madebyrox_cover.jpg', 1000, 1250, 'madebyrox shop redesign on desktop and mobile, side by side on a yellow background'),
            ),
            shot(
              'sizes and fit notes on every card',
              photo('madebyrox_shop_grid.jpg', 1600, 1297, 'madebyrox product grid: product cards with size chips, fit notes, and add-to-bag buttons, next to a text-list signup card'),
            ),
            shot(
              'sold-out size → restock text',
              photo('madebyrox_restock.jpg', 1600, 1060, "madebyrox restock modal: size M is sold out, with a phone number field and a text me when it's back button"),
            ),
            shot(
              'mobile: browse, pick a size, quick add, text me',
              photo('madebyrox_mobile_flow.jpg', 2000, 1162, 'madebyrox on mobile: browse the drop, pick a size, quick add sheet, and a sold-out size opening the text-me sheet'),
            ),
            shot(
              '"look inside," how it\'s made',
              photo('madebyrox_look_inside.jpg', 1600, 1168, 'madebyrox look inside section: inside-out camo shorts with numbered hotspots on the pocket lining, seams, and fabric'),
            ),
          ],
        },
        {
          id: 'lollapalooza',
          title: 'lollapalooza poster',
          text: 'my final project for DES208. the shapes from my calendar studies became the festival dates: circles for the rest of july, triangles for july 30 and 31, and squares for august 1 and 2. it started as black and white type, then i added color and a photo of the crowd by Killian Young.',
          tags: ['InDesign', 'Typography', 'Poster Design', 'DES208'],
          shots: [
            shot('final', photo('des208_lolla_final.jpg', 1200, 1854, 'Lollapalooza poster: big white type and a calendar of circles, triangles, and squares over a photo of the crowd')),
            shot('type only', photo('des208_lolla_type.jpg', 1200, 1854, 'Black and white draft: the word lollapalooza woven through a calendar of gray circles')),
          ],
        },
        {
          id: 'riso',
          title: 'bubble sort → riso',
          text: 'creative coding for DES255. a p5.js sketch runs bubble sort on a grid of circles and captures 6 key moments as letter-size risograph prints in blue and fluorescent pink.',
          tags: ['p5.js', 'Risograph', 'DES255'],
          shots: [
            shot('initial state', photo('des255_riso_start.jpg', 850, 1100, 'Risograph print: shuffled blue and pink circles before the sort starts')),
            shot('midway', photo('des255_riso_mid.jpg', 850, 1100, 'Risograph print: the sort midway through, with the largest pink circles already at the bottom')),
            shot('sorted', photo('des255_riso_sorted.jpg', 850, 1100, 'Risograph print: circles sorted from small blue to large pink')),
          ],
        },
        {
          id: 'six-prints',
          title: 'bubble sort, six ways',
          text: 'where the riso prints went next. for DES255 i drew bubble sort six ways, each made for a different kind of printing. every mark comes from the sort: streaks for the moves, arcs for the hops, a dot for each comparison, and rings for the swaps.',
          tags: ['p5.js', 'Risograph', 'Pen Plotter', 'Large Format', 'DES255'],
          shots: [
            shot('risograph', photo('des255_print_riso.jpg', 1100, 1700, 'Rows of circles from small blue to large pink, with faded streaks behind them for every move of the sort')),
            shot('pen plotter', photo('des255_print_plotter.jpg', 1100, 1700, 'Thin black arcs along a line of circles, one for each hop a circle made while sorting')),
            shot('large format', photo('des255_print_alphabet.jpg', 1100, 1650, 'A shuffled alphabet sorting itself back to A to Z, one row per pass, in rainbow colors')),
            shot('digital', photo('des255_print_digital.jpg', 1100, 1700, 'A triangle of colored dots, one row per pass and one dot per comparison')),
            shot('scanner', photo('des255_print_scanner.jpg', 900, 1237, 'Scanned collage of cut-out number tiles in rows, black where a number moved, over a lined background')),
            shot('riso + plotter', photo('des255_print_mixed.jpg', 1100, 1700, 'Blue to pink circles with thin black rings drawn over them, one set of rings per circle')),
          ],
        },
        {
          id: 'box-lid',
          title: 'bubble sort box lid',
          text: 'a box lid for DES255, drawn for the laser cutter. each circle is engraved, with a thin ring around it for every swap it was in, so the busiest ones look like tree rings. the second design engraves each pass of the sort a little lighter than the one before.',
          tags: ['JavaScript', 'Illustrator', 'Laser Cutting', 'DES255'],
          shots: [
            shot('lid', photo('des255_lid.jpg', 1100, 1739, 'Line drawing of a box lid titled bubble sort, with twenty circles ringed like tree trunks')),
            shot('second design', photo('des255_relief.jpg', 1100, 1700, 'Rows of circles going from shuffled to sorted, fading from black to light gray')),
          ],
        },
        {
          id: 'sketches',
          title: 'hand-tracked sketches',
          text: 'two p5.js sketches for DES255 that you control with your hand through a webcam. in the grid, squares grow under your hand, and pinching and twisting shifts their hue. everythingtome, based on a porter robinson concert visual, drops little <3s that you can pinch and drag around while you type.',
          tags: ['p5.js', 'ml5.js', 'MediaPipe', 'Matter.js', 'DES255'],
          link: { label: 'View Repository', href: 'https://github.com/macc14/everythingtome' },
          shots: [
            shot('grid', photo('des255_grid.jpg', 900, 900, 'A 24 by 24 grid of red, orange, and green squares of varying size')),
            shot('everythingtome', photo('des255_hearts.jpg', 1280, 800, "The words hi, i'm mack! in glowing white on dark purple, with small <3s falling and piling up at the bottom")),
          ],
        },
        {
          id: 'photography',
          gallery: true,
          title: 'design photography',
          text: 'a collection of photos from my DES160 design photography course, exploring architecture, portraiture, form studies, and still life.',
          tags: ['Photography', 'Design', 'DES160'],
          shots: [
            shot('Light & Shadow', photo('p1_architecture.jpg', 1800, 1350, 'Light & Shadow - beach coastline study')),
            shot('Form, Image & Type', photo('p3_sculpture.jpg', 1800, 1350, 'Form, Image & Type - paper form study on black')),
            shot('Studio & Location', photo('p4_still_life.jpg', 1350, 1800, 'Studio & Location - kitchen objects composition')),
            shot(
              'Angle & Level',
              photo('p2_angle_1.jpg', 1400, 1400, 'Angle & Level - granite steps corner perspective'),
              photo('p2_angle_2.jpg', 1400, 1400, 'Angle & Level - granite steps angular composition'),
              photo('p2_angle_3.jpg', 1400, 1400, 'Angle & Level - granite steps overhead view'),
            ),
          ],
        },
        {
          id: 'calendar',
          title: 'calendar studies',
          text: 'my first project for DES208. i marked the days of a month as circles, squares, and triangles on a grid, gave one day more weight (march 14, my birthday, and december 25, christmas), then set the full month as a typographic calendar for march 2026. also pictured: an in-class monogram exercise built from my initials.',
          tags: ['InDesign', 'Illustrator', 'Typography', 'DES208'],
          shots: [
            shot('march 14', photo('des208_birthday.jpg', 395, 512, 'Calendar study: march as a grid of circles, march 14 enlarged')),
            shot('december 25', photo('des208_christmas.jpg', 395, 512, 'Calendar study: december as a grid of triangles, december 25 enlarged')),
            shot('march 2026', photo('des208_march.jpg', 396, 512, 'Typographic calendar for march 2026')),
            shot('monogram', photo('des208_monogram.png', 776, 1200, 'Monogram exercise built from the letters m, s, and w')),
          ],
        },
        {
          id: 'process-book',
          title: 'typography process book',
          text: 'my work from DES208, laid out as one book in InDesign. next to the calendars and the poster, it has my initials set in helvetica, baskerville, and futura with their parts labeled, a résumé set from sample text, and studies of how leading, column width, and alignment change a paragraph.',
          tags: ['InDesign', 'Typography', 'Layout', 'DES208'],
          shots: [
            shot('cover', photo('des208_book_cover.jpg', 800, 1035, 'Book cover: a circle, a square, and a triangle above the title Typography 1: Form')),
            shot('type anatomy', photo('des208_book_anatomy.jpg', 800, 1035, 'The letters m, S, and w in three typefaces, with the stem, serif, and arm labeled in red')),
            shot('résumé', photo('des208_book_resume.jpg', 800, 1035, 'A résumé for a made-up designer, set in two columns of small type')),
            shot('paragraph study', photo('des208_book_paragraphs.jpg', 800, 1035, 'A text about Lollapalooza in two narrow, staggered columns of light type')),
          ],
        },
      ],
    },
  ],
};

export const hobbies = {
  title: 'fun stuff!',
  intro: "whenever i have free time, this is what you'll see me doing!",
  music: {
    title: 'djing, music',
    text: "i dj on the side, whatever i feel like playing! if you wanna book me, dm me on instagram. my two latest sets are linked below, as well as my last.fm so you can see what i've been listening to!",
    // newest first; path is the end of the soundcloud.com/macc14/ link
    sets: [
      { path: 'geek', title: '#maccset live @ geekbar 6/26/26' },
      { path: '30minute', title: 'selective altruism #maccset' },
    ],
    lastfm: {
      href: 'https://www.last.fm/user/macc14',
      image: 'https://lastfm-recently-played.vercel.app/api?user=macc14',
      alt: 'Last.fm Recently Played',
    },
  },
  video: {
    title: 'videography',
    text: 'i like recording vlogs and other types of videos, mainly been running a minivlog series recently with my camera. i use a dji osmo pocket 3 to film and adobe premiere pro to edit!',
    note: html`check out my latest videos on <a href="https://instagram.com/maccstuff" target="_blank" rel="noopener">@maccstuff</a>!`,
  },
};

export const contact: { title: string; text: string; links: (Link & { icon: IconName })[] } = {
  title: "let's connect!",
  text: "if you're interested in working with me, or just want to chat, feel free to reach out!",
  links: [
    { label: 'LinkedIn', href: 'https://linkedin.com/in/mackwozniak', icon: 'linkedin' },
    { label: 'Email Me', href: 'mailto:mwozn9@uic.edu', icon: 'mail' },
    { label: 'GitHub', href: 'https://github.com/macc14', icon: 'github' },
    { label: 'Instagram', href: 'https://instagram.com/maccstuff', icon: 'instagram' },
  ],
};

/** In the order they are linked. */
export const pages = {
  projects: {
    path: '/projects/',
    nav: 'Projects',
    title: projects.title,
    description: 'Apps, interfaces, code, photography, and client websites by Mack Wozniak.',
  },
  about: {
    path: '/about/',
    nav: 'About',
    title: about.title,
    description: 'Mack Wozniak is a computer science + design student at the University of Illinois Chicago.',
  },
  experience: {
    path: '/experience/',
    nav: 'Experience',
    title: experience.title,
    description: 'Where Mack Wozniak has worked, from web design and IT to media and events.',
  },
  hobbies: {
    path: '/hobbies/',
    nav: 'Hobbies',
    title: hobbies.title,
    description: 'DJ sets, music, and videos by Mack Wozniak.',
  },
} satisfies Record<string, Page>;

/** Sections of the old one-page site, so links people already have still work. */
export const moved: Record<string, string> = {
  '#projects': '/projects/',
  '#about': '/about/',
  '#education': '/about/#education',
  '#skills': '/about/#skills',
  '#experience': '/experience/',
  '#hobbies': '/hobbies/',
};

export const footer = '© 2026 macc.lol';
