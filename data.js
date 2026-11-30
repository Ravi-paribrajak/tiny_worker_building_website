/* =====================================================================
   Everything you'd edit lives here: links, numbers, projects.
   View counts were read from youtube.com/@Ravi_Paribrajak on 30 Nov 2026.
   ===================================================================== */
window.SITE = {
  name: 'Ravi Paribrajak',
  role: 'Developer & tech creator',
  youtube: 'https://www.youtube.com/@Ravi_Paribrajak',
  instagram: 'https://www.instagram.com/ravi_paribrajakk/',
  github: 'https://github.com/Ravi-paribrajak',
  // When your code site is live, put its base URL here (e.g. 'https://raviparibrajak.com/projects/').
  // Leave it empty and "Get the code" points to the Short, where the link sits in the description.
  codeBase: '',
  stats: [
    { value: 990, suffix: 'K+', label: 'views on my Shorts' },
    { value: 3.8, suffix: 'K', label: 'YouTube subscribers', decimals: 1 },
    { value: 62, suffix: 'K', label: 'lines of code, all public' },
    { value: 14, suffix: '', label: 'builds with source code' },
  ],
};

const yt = id => `https://www.youtube.com/shorts/${id}`;

window.WORK = [
  {
    slug: 'self-building', title: 'Self-Building Portfolio', kind: 'Web · Motion',
    card: 'My portfolio, built live by a crew of cursors.',
    tagline: 'A portfolio that builds itself while you watch.',
    views: '464K', yt: 'o8c0Uh1O-1A',
    media: { poster: 'assets/media/self-building/poster.webp', preview: 'assets/media/self-building/preview.mp4', pos: '30% 50%' },
    summary: 'The Short that started this series. A crew of multiplayer-style cursors flies in and assembles my portfolio live, block by block. They argue about colours, settle on yellow, lay out the work and ship it. v2 went further: 24 named cursor agents with their own banter, tilted 3D camera shots, and a finale where the swarm redraws my face out of cursors.',
    highlights: ['My most-watched Short: 464K views', 'v2: 24 cursor agents with live chat banter', 'Demolish (D) and rebuild (R) on demand', 'Plain HTML, CSS and JavaScript. No build step'],
    stack: ['HTML', 'CSS', 'JavaScript', 'Web Audio'], platform: 'Browser', language: 'HTML/CSS/JS', lines: 1200, date: '2026-11-28',
    run: ['Double-click index.html', 'Press R to replay, D to demolish'],
    more: [{ label: 'Watch v2: “…Again”', views: '13K', url: yt('Ydvh3v0oomw') }],
  },
  {
    slug: 'silicon-atlas', title: 'Silicon Atlas', kind: 'Web 3D',
    card: 'Zoom from a server rack down to one silicon atom.',
    tagline: 'One unbroken zoom from a data-centre aisle to a single silicon atom.',
    views: '1.4K', yt: 'PgHQjB3TPHM',
    media: { poster: 'assets/media/silicon-atlas/poster.webp', preview: 'assets/media/silicon-atlas/preview.mp4', pos: '50% 40%' },
    summary: 'A 3D website that dives through an NVIDIA Blackwell GPU across ten orders of magnitude: rack, node, package, die, graphics cluster, CUDA core, standard cells, one transistor cut in half, and finally the silicon lattice. Every scale is modelled in its own units and re-rooted as you zoom, so the camera never runs out of floating-point precision.',
    highlights: ['Thirteen nested scales, each built procedurally in three.js', 'Re-rooted logarithmic zoom with a live field-of-view ruler', 'Scroll to descend, or press play for the full film', 'Deep links straight to any scale (#scale-6)'],
    stack: ['three.js', 'WebGL', 'JavaScript', 'esbuild'], platform: 'Browser', language: 'JavaScript', lines: 1000, date: '2026-11-27',
    run: ['cd journey-src && npm install', 'npm run open'],
  },
  {
    slug: 'orion-arena', title: 'Orion Arena', kind: 'Web 3D',
    card: 'Pick a seat in 3D and see your real view first.',
    tagline: 'A 3D stadium seat picker: see your real view before you buy.',
    views: '5.2K', yt: 'wwgPPDuKDGU',
    media: { poster: 'assets/media/orion-arena/poster.webp', preview: 'assets/media/orion-arena/preview.mp4', pos: '50% 35%' },
    summary: 'A 3D seat-picking site for a basketball arena. The camera spirals in while about 14,000 seats ripple up from the court. Hover a section for prices, fly into it, click a seat, and the camera drops into it so you see your actual view. Buying prints a tilting holographic ticket with a screenshot of that view.',
    highlights: ['About 14,000 instanced seats with a shader reveal', 'The camera flies into the exact seat you pick', 'Arena minimap that rotates with the camera', 'Press T for a hands-free cinematic tour'],
    stack: ['three.js', 'GLSL shaders', 'JavaScript', 'esbuild'], platform: 'Browser', language: 'JavaScript', lines: 2000, date: '2026-11-22',
    run: ['Double-click index.html (three.js is bundled in)', 'To edit: npm install, then node build.mjs'],
    more: [{ label: 'The first version: Turnstile', views: '13K', url: yt('EGUFgXSpsjY') }],
  },
  {
    slug: 'face-id-mac', title: 'Face ID for Mac', kind: 'Mac app',
    card: 'Unlock a MacBook with your face, notch and all.',
    tagline: 'Unlock your MacBook with your face, with Face ID that drops out of the notch.',
    views: '4.7K', yt: 'MX5mSfaUOqk',
    media: { poster: 'assets/media/face-id-mac/poster.webp', preview: 'assets/media/face-id-mac/preview.mp4', pos: '50% 45%' },
    summary: 'A menu-bar app that recognises your face on the Lock Screen and unlocks the Mac. Vision tracks head pose, a FaceNet model in Core ML compares face embeddings, and setup plays an Apple-style scan animation right out of the notch. Five unlock styles, from Classic to Dynamic Island.',
    highlights: ['Vision landmarks plus FaceNet embeddings, all on-device', 'A setup flow that drops out of the notch', 'Five unlock animations with custom colours and sounds', 'Password kept in your Keychain, never on disk'],
    stack: ['Swift', 'SwiftUI', 'Vision', 'Core ML'], platform: 'macOS 14+', language: 'Swift', lines: 4800, date: '2026-11-20',
    run: ['./build.sh --run', 'Allow Camera, then turn on FaceID under Accessibility'],
  },
  {
    slug: 'idrop', title: 'iDrop', kind: 'iPhone + Mac',
    card: 'Swipe a photo off your iPhone onto your Mac.',
    tagline: 'Swipe a photo off the edge of your iPhone and watch it land on your Mac.',
    views: '3.9K', yt: 'rUDblkN2fKw',
    media: { poster: 'assets/media/idrop/poster.webp', still: 'assets/media/idrop/shot-2.webp', pos: '72% 50%', landscape: true },
    summary: 'Two native apps in one Xcode project. Hold your iPhone at the Mac\'s edge and flick a photo toward it. The phone streams your finger\'s progress about 45 times a second, the Mac charges up an effect at that exact height, and the photo bursts onto the screen. Bonjour discovery and a direct TCP connection, so there\'s no server, account or cable.',
    highlights: ['Eight arrival effects: Wormhole, Prism, Shatter, Ripple and more', 'Live drag progress streamed to the Mac in real time', 'A preview is sent first, so the animation starts instantly', 'Works with a free Apple ID'],
    stack: ['SwiftUI', 'Network.framework', 'Bonjour', 'Photos'], platform: 'iOS 17+ · macOS 14+', language: 'Swift', lines: 5100, date: '2026-11-14',
    run: ['Open iDrop.xcodeproj', 'Run iDrop Mac, then iDrop iPhone on your phone', 'No phone? Press Test Drop on the Mac'],
    more: [{ label: 'You think AirDrop is cool?', views: '4.7K', url: yt('bWKCgTlTJSU') }],
  },
  {
    slug: 'pawtrol', title: 'Pawtrol', kind: 'Mac app',
    card: 'A desktop cat that swats Reels tabs closed.',
    tagline: 'A cat lives above your Dock and swats Reels tabs closed when you doomscroll.',
    views: '16K', yt: 'nwAGyixhEfY',
    media: { poster: 'assets/media/pawtrol/poster.webp', preview: 'assets/media/pawtrol/preview.mp4', pos: '50% 40%' },
    summary: 'Miso is a hand-drawn vector cat that naps above your Dock. Open Instagram Reels, YouTube Shorts or TikTok and keep scrolling, and she wakes up, leaps onto your browser and closes the tab. Switch away before her paw lands and the tab survives. No browser extension, no network calls.',
    highlights: ['A vector cat drawn live at 60 fps with 12 animated poses', 'Reads the front tab through AppleScript: Safari, Chrome, Arc, Brave and more', 'Gentle mode (she asks) or Strict mode (she swats)', 'A focus ring in the menu bar and daily focus stats'],
    stack: ['Swift', 'SwiftUI', 'AppKit', 'AppleScript'], platform: 'macOS 13+', language: 'Swift', lines: 6000, date: '2026-11-20',
    run: ['chmod +x scripts/*.sh', './scripts/build.sh --run'],
    more: [{ label: 'I coded a cat that won’t let me watch Reels', views: '8.9K', url: yt('srIazxhrghw') }],
  },
  {
    slug: 'vice-city-browser', title: 'Vice City, in my browser', short: 'Vice City', kind: 'Browser game',
    card: 'A Vice City-style open world in a browser tab.',
    tagline: 'GTA 6 isn\'t on PC, so I built a Vice City-style open world that runs in a browser tab.',
    views: '2.4K', yt: 'pDplR7JojDU',
    media: { poster: 'assets/media/vice-city-browser/poster.webp', preview: 'assets/media/vice-city-browser/preview.mp4', pos: '50% 35%' },
    summary: 'An original, GTA-inspired driving game. A golden-hour coastal city where every building, window, road, palm tree and wave is generated in code. Walk to your car, get in, drift, collect a wanted level, run missions and hear MISSION PASSED. Physics by Rapier, post-processing by pmndrs.',
    highlights: ['A fully procedural city: no building models', 'Wanted level: hit traffic or keep speeding and the stars climb', 'Six camera modes, drift boost, neon underglow', 'An ULTRA quality mode made for screen recording'],
    stack: ['React Three Fiber', 'TypeScript', 'Rapier', 'Vite'], platform: 'Browser', language: 'TypeScript', lines: 6600, date: '2026-11-23',
    run: ['npm install', 'npm run dev'],
  },
  {
    slug: 'pomelo-3d-store', title: 'Pomelo', kind: 'Web 3D',
    card: 'A 3D grocery store you push a cart through.',
    tagline: 'A grocery store you walk through: scroll to push the cart, tap a product, pay at self-checkout.',
    views: '5.4K', yt: 'kUSQ7fRUoAI',
    media: { poster: 'assets/media/pomelo-3d-store/poster.webp', pos: '50% 50%', landscape: true },
    summary: 'A 3D supermarket in the browser. Scroll down the aisles, stop at a shelf, click a product and watch it fly into your cart, then pay at the self-checkout. The store, all 45 products and their packaging, the signs and the cart are generated in code. There isn\'t a single image or model file.',
    highlights: ['45 procedurally packaged products, all made-up brands', 'A scroll-driven walk with the camera settling on each shelf', 'A hands-free tour (press T) for filming', 'Runs straight from disk, no server'],
    stack: ['three.js', 'JavaScript'], platform: 'Browser', language: 'JavaScript', lines: 2200, date: '2026-11-18',
    run: ['Double-click index.html', 'Add ?tour to watch it play itself'],
  },
];

// More Shorts: straight links out to YouTube
window.MORE = [
  { title: 'My own AirDrop for Android & Mac', views: '189K', url: yt('8VufRtj8LUQ'), poster: 'https://i.ytimg.com/vi/8VufRtj8LUQ/oardefault.jpg', kind: 'Android + Mac' },
  { title: 'My portfolio has a pull cord', views: '27K', url: yt('Zg_tI3Wc5gk'), poster: 'assets/media/portfolio-doors/poster.webp', preview: 'assets/media/portfolio-doors/preview.mp4', kind: 'Web' },
  { title: 'A portfolio with 4 doors to explore', views: '12K', url: yt('biGUy7oF2WA'), poster: 'assets/media/portfolio-workbench/poster.webp', preview: 'assets/media/portfolio-workbench/preview.mp4', kind: 'Web' },
  { title: 'Turnstile: see the pitch from your seat', views: '13K', url: yt('EGUFgXSpsjY'), poster: 'assets/media/turnstile-seat-picker/poster.webp', preview: 'assets/media/turnstile-seat-picker/preview.mp4', kind: 'Web 3D' },
  { title: 'The website that builds itself… again', views: '13K', url: yt('Ydvh3v0oomw'), poster: 'assets/media/self-building/poster.webp', preview: 'assets/media/self-building/preview.mp4', kind: 'Web · Motion' },
];

window.STORY = [
  { year: '2021', text: 'Got a laptop in Class 11 and started with Python and web development.' },
  { year: '2024', text: 'Fell into Arduino and microcontrollers through YouTube lessons.' },
  { year: '2025', text: 'Started the Ravi Paribrajak channel, and Aditya Invents with my brother.' },
  { year: '2026', text: 'Gave my first tech talk at GDG DevFest Noida. Shipping a build almost every week.' },
];

window.STACK = {
  'Apps': ['Swift', 'SwiftUI', 'AppKit', 'Vision', 'Core ML', 'Kotlin'],
  'Web': ['three.js', 'React Three Fiber', 'TypeScript', 'Next.js', 'GLSL', 'Supabase'],
  'Hardware & video': ['ESP32', 'Arduino', 'DaVinci Resolve', 'Fusion'],
};
