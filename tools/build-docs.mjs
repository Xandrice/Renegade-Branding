// Rebuilds index.html from the files in this repo. Run after changing any asset: node tools/build-docs.mjs
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = 'https://xandrice.github.io/Renegade-Branding';
const zip = 'https://github.com/Xandrice/Renegade-Branding/archive/refs/heads/main.zip';
const repo = 'https://github.com/Xandrice/Renegade-Branding';

const info = (file) => {
    const path = join(root, file);
    const bytes = statSync(path).size;
    let size = '';
    if (file.endsWith('.png')) {
        const head = readFileSync(path);
        size = `${head.readUInt32BE(16)} × ${head.readUInt32BE(20)}`;
    } else if (file.endsWith('.svg')) {
        size = 'Vector';
    } else if (file.endsWith('.mp4') || file.endsWith('.webm')) {
        size = '1920 × 1080';
    }
    const weight = bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1048576).toFixed(1)} MB`;
    return { size, weight };
};

const dl = (file, label) => `<a href="${file}" download>${label}</a>`;
const table = (head, rows) =>
    `<div class="table"><table><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows
        .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`)
        .join('')}</table></div>`;

const card = ({ art, title, note = '', files, back = '', video = false, poster = '' }) => {
    const preview = video
        ? `<video src="${art}" ${poster ? `poster="${poster}"` : ''} controls muted loop playsinline preload="${poster ? 'none' : 'metadata'}"></video>`
        : `<img src="${art}" alt="${title}" loading="lazy">`;
    const links = files.map((file) => dl(file, file.split('.').pop().toUpperCase())).join('');
    const { size } = info(files[files.length - 1]);
    return `<div class="card"><div class="art ${back}">${preview}</div><div class="meta"><b>${title}</b><small>${[size, note]
        .filter(Boolean)
        .join(' · ')}</small><div class="links">${links}</div></div></div>`;
};
const grid = (cards, kind = '') => `<div class="grid ${kind}">${cards.join('')}</div>`;

const logoColors = [
    ['frost', 'Frost', '', 'Dark backgrounds'],
    ['white', 'White', 'blue', 'Renegade Blue backgrounds'],
    ['blue', 'Blue', '', 'Dark backgrounds'],
    ['ink', 'Ink', 'light', 'Pale backgrounds'],
];
const logoCards = (folder, stem, label, extra = []) =>
    [...logoColors, ...extra].map(([key, name, back, note]) => {
        const base = `${folder}/${stem}-${key}`;
        return card({ art: `${base}.svg`, title: `${label}, ${name.toLowerCase()}`, note, back, files: [`${base}.svg`, `${base}.png`] });
    });
const twoTone = [['two-tone', 'Two tone', '', 'Dark backgrounds']];

const community = [
    ['discord-avatar', 'Discord server icon', 'Also fits any round avatar'],
    ['discord-banner', 'Discord banner', 'Server banner, invite splash, announcements'],
    ['fivem-banner', 'FiveM server list banner', 'banner_detail'],
    ['fivem-icon', 'FiveM server icon', ''],
    ['twitch-profile', 'Twitch profile banner', ''],
    ['youtube-channel', 'YouTube channel banner', 'Name kept centered for narrow screens'],
    ['social-header', 'Social header', 'X and similar profiles'],
    ['social-square', 'Square post', 'Feed posts'],
    ['social-story', 'Story', 'Stories and shorts covers'],
    ['desktop-4k', 'Desktop wallpaper', ''],
];
const scenes = [
    ['starting-soon', 'Starting soon'],
    ['be-right-back', 'Be right back'],
    ['stream-ending', 'Stream ending'],
    ['offline', 'Offline'],
];
const panels = ['about', 'rules', 'schedule', 'discord', 'server', 'socials', 'youtube', 'clips', 'gear', 'merch', 'support', 'faq'];
const colors = [
    ['Renegade Blue', '#1F76E9', '31, 118, 233', '--renegade-blue', 'The one accent. Backgrounds, highlights, the logo on dark.'],
    ['Ink', '#14161C', '20, 22, 28', '--renegade-ink', 'Dark backgrounds, and the logo on pale ones.'],
    ['Frost', '#F2F4F8', '242, 244, 248', '--renegade-frost', 'The logo and text on dark or blue.'],
    ['Muted', '#A8AEBB', '168, 174, 187', '--renegade-muted', 'Secondary text only.'],
];

const skip = new Set(['.git', 'docs', 'tools', 'index.html', 'START-HERE.html', 'README.md', '.gitattributes', '.nojekyll']);
const walk = (dir = '') =>
    readdirSync(join(root, dir), { withFileTypes: true })
        .filter((entry) => !skip.has(entry.name))
        .flatMap((entry) => {
            const file = dir ? `${dir}/${entry.name}` : entry.name;
            return entry.isDirectory() ? walk(file) : [file];
        });
const all = walk().sort();

const sections = [
    ['start', 'Start here'],
    ['logos', 'Logos'],
    ['color', 'Color'],
    ['type', 'Typography'],
    ['community', 'Discord, FiveM, social'],
    ['stream', 'Streaming'],
    ['web', 'Websites'],
    ['backgrounds', 'Backgrounds'],
    ['plain', 'Without underline'],
    ['files', 'Every file'],
    ['rules', 'Usage rules'],
];

const head = `<link rel="icon" href="/brand/favicon.ico" sizes="any">
<link rel="icon" href="/brand/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/brand/apple-touch-icon.png">
<link rel="manifest" href="/brand/site.webmanifest">
<link rel="stylesheet" href="/brand/signature.css">
<meta name="theme-color" content="#1f76e9">`;
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const code = (text) => `<pre>${escape(text)}</pre><div class="buttons"><button class="btn" data-copy="${escape(text).replaceAll('"', '&quot;')}">Copy</button></div>`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Renegade Roleplay · Brand kit</title>
<meta name="description" content="Official logos, banners, stream graphics and brand guidelines for Renegade Roleplay.">
<meta property="og:title" content="Renegade Roleplay · Brand kit">
<meta property="og:description" content="Official logos, banners, stream graphics and brand guidelines.">
<meta property="og:image" content="${site}/04-web/social-preview.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1f76e9">
<link rel="icon" href="04-web/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="04-web/signature.css">
<link rel="stylesheet" href="docs/site.css">
</head>
<body>
<div class="shell">
<nav><img src="01-logos/mark/R-frost.svg" alt="Renegade R">${sections.map(([id, name]) => `<a href="#${id}">${name}</a>`).join('')}</nav>
<main>

<header class="hero">
<h1>Renegade brand kit</h1>
<p>Everything for showing Renegade Roleplay on Discord, FiveM, streams, videos and websites.</p>
<div class="buttons"><a class="btn primary" href="${zip}">Download everything</a><a class="btn" href="${repo}">View on GitHub</a></div>
<img src="02-community/discord-banner.png" alt="Renegade Roleplay">
</header>

<section id="start">
<h2>Start here</h2>
<p>Click a file link to download it. The ZIP has everything, including this page for offline use.</p>
${table(
    ['I want to', 'Use'],
    [
        ['Put the logo on something', dl('01-logos/roleplay-frost.svg', 'Full logo, SVG') + ' or ' + dl('01-logos/roleplay-frost.png', 'PNG')],
        ['Set the Discord server icon', dl('02-community/discord-avatar.png', 'discord-avatar.png')],
        ['Set the FiveM server list banner', dl('02-community/fivem-banner.png', 'fivem-banner.png')],
        ['Go live on Twitch or YouTube', '<a href="#stream">Streaming pack</a>'],
        ['Add a small watermark to clips', dl('03-stream/overlays/corner-bug.png', 'corner-bug.png')],
        ['Build a website', '<a href="#web">Icons, fonts and CSS</a>'],
    ],
)}
</section>

<section id="logos">
<h2>Logos</h2>
<p>All logo files have transparent backgrounds. SVG scales to any size and needs no font. Use PNG where SVG is not accepted.</p>
<h3>Full logo</h3>
<p>The main logo. Use it wherever people may be meeting Renegade for the first time.</p>
${grid(logoCards('01-logos', 'roleplay', 'Full logo', twoTone))}
<h3>Wordmark</h3>
<p>For small or wide spaces where "Roleplay" would be too small to read.</p>
${grid(logoCards('01-logos', 'renegade', 'Wordmark'))}
<h3>The R</h3>
<p>For square and round spaces: avatars, icons and corner watermarks.</p>
${grid(logoCards('01-logos/mark', 'R', 'R mark'))}
<h3>How to use it</h3>
${table(
    ['Do', 'Do not'],
    [
        ['Keep clear space around the full logo, at least the height of the "Roleplay" letters', 'Crowd it with text, edges or other logos'],
        ['Pick the color that contrasts with the background', 'Recolor it outside the supplied colors'],
        ['Scale it evenly', 'Stretch, squash, rotate or slant it'],
        ['Use the wordmark or the R when the space is small', 'Shrink the full logo until "Roleplay" blurs'],
        ['Place it on a calm area of a screenshot', 'Add outlines, glows, shadows or gradients'],
        ['Use these files', 'Retype the name in another script font'],
    ],
)}
</section>

<section id="color">
<h2>Color</h2>
<p>One blue, plus dark and light neutrals. Don't add more accent colors.</p>
<div class="grid small">${colors
    .map(
        ([name, hex, rgb, variable, use]) =>
            `<div class="card"><div class="swatch" style="background:${hex}"></div><div class="meta"><b>${name}</b><small>${hex} · rgb(${rgb})</small><small><code>${variable}</code></small><small>${use}</small><div class="buttons"><button class="btn" data-copy="${hex}">Copy</button></div></div></div>`,
    )
    .join('')}</div>
</section>

<section id="type">
<h2>Typography</h2>
<p>Barlow is the typeface. The brush lettering in the logo is custom artwork, not a font, so don't try to type with it.</p>
${table(
    ['Style', 'Use', 'Sample'],
    [
        ['ExtraBold 800 italic, uppercase', 'Headlines and big numbers', '<span style="font:italic 800 24px Barlow">STARTING SOON</span>'],
        ['Bold 700 italic, uppercase', 'Buttons, labels, tags', '<span style="font:italic 700 16px Barlow;letter-spacing:.04em">JOIN THE SERVER</span>'],
        ['SemiBold 600', 'Sub-headings, emphasis', '<span style="font-weight:600">Applications are open</span>'],
        ['Regular 400', 'Body text', 'Your story starts in Los Santos.'],
    ],
)}
<p>Fonts: ${['400-normal', '600-normal', '700-italic', '800-italic'].map((s) => dl(`04-web/fonts/barlow-latin-${s}.woff2`, s.replace('-', ' '))).join(' · ')}. These are web fonts; for desktop apps, install Barlow from Google Fonts. ${dl('04-web/fonts/LICENSE-barlow.txt', 'Font license')}.</p>
<p>Small graphic accents lean 12 degrees, matching the in-game HUD. The blue marker beside each heading on this page is one.</p>
</section>

<section id="community">
<h2>Discord, FiveM and social</h2>
${grid(community.map(([file, title, note]) => card({ art: `02-community/${file}.png`, title, note, files: [`02-community/${file}.png`] })), 'wide')}
<h3>Discord</h3>
<ul>
<li>Open <b>Server Settings</b>, then upload <code>discord-avatar.png</code> as the server icon.</li>
<li>Upload <code>discord-banner.png</code> as the server banner or invite background. Which of those are available depends on the server's boost level.</li>
</ul>
<h3>FiveM</h3>
<p>Add the banner to <code>server.cfg</code>. FiveM asks for a 73:8 image, at least 1825 × 200, and recommends 2560 × 280, which is what this file is.</p>
${code(`sets banner_detail "${site}/02-community/fivem-banner.png"`)}
<p>Set the server icon through the <a href="https://portal.cfx.re">Cfx.re Portal</a>. The older <code>load_server_icon</code> and <code>banner_connecting</code> settings are deprecated. See the <a href="https://docs.fivem.net/docs/server-manual/server-commands/">FiveM server commands</a>.</p>
</section>

<section id="stream">
<h2>Streaming</h2>
<h3>Animated scenes</h3>
<p>Silent 6 second loops, 1920 × 1080 at 30 fps. In OBS, add a <b>Media Source</b>, pick the file and turn on <b>Loop</b>.</p>
${grid(
    scenes.slice(0, 3).map(([file, title]) =>
        card({ art: `03-stream/motion/${file}.mp4`, title, video: true, poster: `03-stream/landscape/${file}.png`, files: [`03-stream/motion/${file}.mp4`] }),
    ),
    'wide',
)}
<h3>Transition</h3>
<p>A 1.2 second wipe with a transparent background. In OBS, add a <b>Stinger</b> transition, choose the WebM and set the transition point to <code>600 ms</code>. Keep it as WebM, or the transparency is lost.</p>
${grid([card({ art: '03-stream/motion/signature-wipe.webm', title: 'Signature wipe', back: 'check', video: true, files: ['03-stream/motion/signature-wipe.webm'] })], 'wide')}
<h3>Still scenes, landscape</h3>
${grid(scenes.map(([file, title]) => card({ art: `03-stream/landscape/${file}.png`, title, files: [`03-stream/landscape/${file}.png`] })))}
<h3>Still scenes, portrait</h3>
<p>For vertical streams and clips.</p>
${grid(scenes.map(([file, title]) => card({ art: `03-stream/portrait/${file}.png`, title, files: [`03-stream/portrait/${file}.png`] })), 'small')}
<h3>Overlays</h3>
<p>The watermark, lower third and corner logo are full 1920 × 1080 canvases: add one as an <b>Image</b> source above the game and leave it at full size. The nameplate is blank. Put an OBS text source over it with your name, in white Barlow ExtraBold Italic.</p>
${grid(
    [
        ['watermark', 'Watermark'],
        ['lower-third', 'Lower third'],
        ['corner-bug', 'Corner logo'],
    ]
        .map(([file, title]) => card({ art: `03-stream/overlays/${file}.png`, title, back: 'check', files: [`03-stream/overlays/${file}.png`] }))
        .concat(card({ art: '03-stream/overlays/nameplate.svg', title: 'Nameplate', back: 'check', files: ['03-stream/overlays/nameplate.svg', '03-stream/overlays/nameplate.png'] })),
)}
<h3>Camera frames</h3>
<p>Put the camera source <b>behind</b> the frame. With the PNG at its own size, place the camera 24 pixels in from the frame's left and top edges. Scale the two together. The R badge covers a small part of the lower right corner, so keep anything important clear of it.</p>
${grid(
    [
        ['camera-16x9', 'Camera 16:9', 'Opening 1280 × 720'],
        ['camera-4x3', 'Camera 4:3', 'Opening 960 × 720'],
        ['camera-9x16', 'Camera 9:16', 'Opening 720 × 1280'],
    ].map(([file, title, note]) => card({ art: `03-stream/overlays/${file}.svg`, title, note, back: 'check', files: [`03-stream/overlays/${file}.svg`, `03-stream/overlays/${file}.png`] })),
)}
<h3>Twitch channel panels</h3>
<p>320 × 88. In your Twitch channel's About tab, turn on <b>Edit Panels</b> and add each one as a panel image.</p>
${grid(panels.map((name) => card({ art: `03-stream/panels/${name}.png`, title: { faq: 'FAQ', youtube: 'YouTube' }[name] ?? name[0].toUpperCase() + name.slice(1), files: [`03-stream/panels/${name}.png`] })), 'small')}
</section>

<section id="web">
<h2>Websites</h2>
${grid(
    [
        card({ art: '04-web/social-preview.png', title: 'Link preview', note: 'og:image', files: ['04-web/social-preview.png'] }),
        card({ art: '04-web/header-dark.png', title: 'Dark page header', files: ['04-web/header-dark.png'] }),
    ],
    'wide',
)}
<h3>Set up</h3>
<p>Copy the contents of <code>04-web</code> into a <code>/brand/</code> folder on your site, keeping <code>fonts</code> beside <code>signature.css</code>. Then add this inside <code>&lt;head&gt;</code>:</p>
${code(head)}
<p>The stylesheet only loads Barlow and defines variables, so it won't move anything on your page:</p>
${code(`body {
  font-family: var(--renegade-type);
  background: var(--renegade-ink);
  color: var(--renegade-frost);
}
a { color: var(--renegade-blue); }`)}
<p>For link previews, set <code>og:image</code> to the full HTTPS address of <code>social-preview.png</code> on your site.</p>
<h3>Icons</h3>
${table(
    ['File', 'Size', 'For'],
    [
        ['favicon.svg', 'Vector', 'Modern browser tabs'],
        ['favicon.ico', 'Multi-size', 'Older browsers'],
        ['icon-16.png, icon-32.png, icon-48.png', '16, 32, 48', 'Small icons'],
        ['apple-touch-icon.png', '180', 'iPhone and iPad home screen'],
        ['icon-192.png, icon-512.png', '192, 512', 'Android and installed web apps'],
        ['maskable-512.png', '512', 'Android icons that get cropped to a shape'],
        ['site.webmanifest', '', 'Names the site and lists its icons'],
    ],
)}
</section>

<section id="backgrounds">
<h2>Backgrounds</h2>
<p>4K backgrounds to put your own content on.</p>
${grid(
    [
        ['blue-4k', 'Blue'],
        ['ink-4k', 'Ink'],
    ].map(([file, title]) => card({ art: `05-backgrounds/${file}.png`, title, files: [`05-backgrounds/${file}.png`] })),
    'wide',
)}
</section>

<section id="plain">
<h2>Without underline</h2>
<p>An alternate wordmark. The underlined logo above is the main one: the R's leg runs into that line, so use this version only when the line causes a problem, and don't mix the two on one page or stream.</p>
<h3>Full logo</h3>
${grid(logoCards('06-no-underline/logos', 'roleplay', 'Full logo', twoTone), 'small')}
<h3>Wordmark</h3>
${grid(logoCards('06-no-underline/logos', 'renegade', 'Wordmark'), 'small')}
<h3>Graphics</h3>
<p>The same banners, stream scenes, overlays and web images are in this folder. Each is listed under <a href="#files">Every file</a>.</p>
${grid(
    community
        .filter(([file]) => !['discord-avatar', 'fivem-icon'].includes(file))
        .map(([file, title]) => card({ art: `06-no-underline/community/${file}.png`, title, files: [`06-no-underline/community/${file}.png`] })),
)}
</section>

<section id="files">
<h2>Every file</h2>
<p>${all.length} files. Type to filter, for example <code>fivem</code>, <code>portrait</code> or <code>svg</code>.</p>
<input type="search" id="filter" placeholder="Filter files" aria-label="Filter files">
${table(
    ['File', 'Size', 'Weight'],
    all.map((file) => {
        const { size, weight } = info(file);
        return [dl(file, file), size, weight];
    }),
).replace('<table>', '<table id="list">')}
</section>

<section id="rules">
<h2>Usage rules</h2>
<p>Streamers, creators and partners are welcome to use these to show or promote Renegade Roleplay.</p>
<ul>
<li>Use the logos as supplied, following <a href="#logos">How to use it</a>.</li>
<li>Don't suggest that something is official or endorsed by Renegade when it isn't.</li>
<li>The Renegade name and logos remain the property of Renegade Roleplay.</li>
<li>Barlow is licensed separately under the SIL Open Font License.</li>
</ul>
</section>

<footer>Renegade Roleplay</footer>
</main>
</div>
<script>
for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    await navigator.clipboard.writeText(button.dataset.copy);
    button.textContent = 'Copied';
    setTimeout(() => (button.textContent = 'Copy'), 1500);
  });
}
const rows = [...document.querySelectorAll('#list tr')].slice(1);
document.getElementById('filter').addEventListener('input', (event) => {
  const query = event.target.value.trim().toLowerCase();
  for (const row of rows) row.hidden = !row.cells[0].textContent.toLowerCase().includes(query);
});
</script>
</body>
</html>
`;

writeFileSync(join(root, 'index.html'), html);
console.log(`index.html written, ${all.length} files listed`);
