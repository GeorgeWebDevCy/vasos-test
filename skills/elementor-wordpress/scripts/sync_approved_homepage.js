const fs = require('fs');
const path = require('path');

const STYLE_PATH = 'D:/GitHub Projects/vasos-test/skills/elementor-wordpress/assets/approved-layout.css';
const APPROVED_LAYOUT_STYLE = `<style id="ai4teachers-approved-layout">${fs.readFileSync(STYLE_PATH, 'utf8')}</style>`;

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`);
}

function findById(elements, id) {
  for (const el of elements || []) {
    if (el.id === id) return el;
    const found = findById(el.elements || [], id);
    if (found) return found;
  }
  return null;
}

function replaceWidget(elements, id, widgetType, settings) {
  const el = findById(elements, id);
  if (!el) throw new Error(`Missing widget ${id}`);
  el.widgetType = widgetType;
  el.settings = settings;
  el.elements = [];
  return el;
}

function setEditor(elements, id, editor) {
  replaceWidget(elements, id, 'text-editor', { editor });
}

function setHtml(elements, id, html) {
  replaceWidget(elements, id, 'html', { html });
}

function setTitle(elements, id, title) {
  const el = findById(elements, id);
  if (!el) throw new Error(`Missing title ${id}`);
  el.settings = { ...(el.settings || {}), title };
}

function setImage(elements, id, url) {
  const el = findById(elements, id);
  if (!el) throw new Error(`Missing image ${id}`);
  el.settings = { ...(el.settings || {}), image: { url, id: '' } };
}

function setClasses(elements, id, cssClasses) {
  const el = findById(elements, id);
  if (!el) throw new Error(`Missing class target ${id}`);
  el.settings = { ...(el.settings || {}), css_classes: cssClasses };
}

function mergeSettings(elements, id, settings) {
  const el = findById(elements, id);
  if (!el) throw new Error(`Missing settings target ${id}`);
  el.settings = { ...(el.settings || {}), ...settings };
}

function replaceAfter(parent, afterId, newEl) {
  const idx = parent.elements.findIndex((el) => el.id === afterId);
  if (idx === -1) throw new Error(`Could not find sibling ${afterId}`);
  const existingIdx = parent.elements.findIndex((el) => el.id === newEl.id);
  if (existingIdx !== -1) parent.elements.splice(existingIdx, 1);
  parent.elements.splice(idx + 1, 0, newEl);
}

function upsertChild(parent, newEl, index = parent.elements.length) {
  const existingIdx = parent.elements.findIndex((el) => el.id === newEl.id);
  if (existingIdx !== -1) {
    parent.elements.splice(existingIdx, 1);
    if (existingIdx < index) index -= 1;
  }
  parent.elements.splice(index, 0, newEl);
}

function makeTextWidget(id, editor) {
  return { id, elType: 'widget', isInner: false, isLocked: false, settings: { editor }, elements: [], widgetType: 'text-editor' };
}

function makeHeadingWidget(id, title, headerSize = 'h3') {
  return { id, elType: 'widget', isInner: false, isLocked: false, settings: { title, header_size: headerSize }, elements: [], widgetType: 'heading' };
}

function makeContainer(id, cssClasses) {
  return { id, elType: 'container', isInner: true, isLocked: false, settings: { content_width: 'full', flex_direction: 'column', css_classes: cssClasses }, elements: [] };
}

function makeImageWidget(id, url) {
  return {
    id,
    elType: 'widget',
    isInner: false,
    isLocked: false,
    settings: {
      image: { url, id: '' },
      image_size: 'full',
      image_border_radius: { unit: 'px', top: '20', right: '20', bottom: '20', left: '20', isLinked: true },
      _flex_grow: 1,
      _flex_shrink: 1,
    },
    elements: [],
    widgetType: 'image',
  };
}

function objectiveCardHtml(num, text) {
  return `<div class="obj-card"><div class="obj-num">${num}</div><p>${text}</p></div>`;
}

function targetCardHtml(icon, title, text, bg) {
  return `<div class="target-card"><div class="target-icon" style="background:${bg}">${icon}</div><h3>${title}</h3><p>${text}</p></div>`;
}

function resultCardHtml(num, title, text) {
  return `<div class="result-card"><div class="result-num">${num}</div><h3>${title}</h3><p>${text}</p></div>`;
}

function partnerCardHtml(flag, country, role) {
  return `<div class="partner-card"><div class="partner-flag">${flag}</div><div class="partner-country">${country}</div><div class="partner-placeholder">Logo</div><div class="partner-name">${role}</div></div>`;
}

function heroStatHtml(value, label) {
  return `<div class="stat"><div class="stat-num">${value}</div><div class="stat-label">${label}</div></div>`;
}

function textListHtml(items) {
  return `<ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px">${items.map(({ href, label }) => `<li><a href="${href}" style="color:rgba(255,255,255,0.5);text-decoration:none">${label}</a></li>`).join('')}</ul>`;
}

function stripHtmlCache(elements) {
  for (const el of elements || []) {
    delete el.htmlCache;
    stripHtmlCache(el.elements || []);
  }
}

function ensureHeroStats(homeContent) {
  const heroContent = findById(homeContent, 'e5f43bfa');
  heroContent.elements = (heroContent.elements || []).filter((el) => el.id !== '6a528a56');
}

function ensureHeroVisual(homeContent) {
  const hero = findById(homeContent, 'a8482c76');
  const wrapperIdx = hero.elements.findIndex((el) => el.id === 'a14f0c01');
  let image = null;
  if (wrapperIdx !== -1) {
    const wrapper = hero.elements[wrapperIdx];
    image = findById(wrapper.elements || [], 'e4ae2350');
    hero.elements.splice(wrapperIdx, 1);
  }
  const rootImageIdx = hero.elements.findIndex((el) => el.id === 'e4ae2350');
  if (rootImageIdx !== -1) {
    image = hero.elements[rootImageIdx];
    hero.elements.splice(rootImageIdx, 1);
  }
  if (!image) {
    image = makeImageWidget('e4ae2350', 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=900&q=85&fit=crop');
  }
  hero.elements = (hero.elements || []).filter((el) => !['a14f0c02', 'a14f0c03', 'a14f0c04'].includes(el.id));
  image.settings = { ...(image.settings || {}), _flex_grow: 1, _flex_shrink: 1 };
  upsertChild(hero, image, 1);
}

function ensureAboutImage(homeContent) {
  const about = findById(homeContent, '84d82a2f');
  let image = findById(homeContent, '2c5ce630');
  if (!image) {
    image = makeImageWidget('2c5ce630', 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=85&fit=crop');
  }
  const existingIdx = about.elements.findIndex((el) => el.id === '2c5ce630');
  if (existingIdx !== -1) {
    about.elements.splice(existingIdx, 1);
  }
  upsertChild(about, image, 1);
}

function patchHomepage() {
  const home = readJson('D:/GitHub Projects/vasos-test/elementor-templates/home-page.json');
  home.page_settings = { ...(home.page_settings || {}), hide_title: 'yes', template: 'default' };

  const sections = [
    { id: 'home', classes: 'section-hero hero' },
    { id: 'about', classes: 'section-xl about' },
    { id: 'objectives', classes: 'section-xl objectives' },
    { id: 'targets', classes: 'section-xl targets' },
    { id: 'results', classes: 'section-xl results' },
    { id: 'partners', classes: 'section-xl partners' },
    { id: 'contact', classes: 'section-xl contact' },
  ];
  home.content.forEach((section, index) => {
    section.settings = section.settings || {};
    section.settings.css_id = sections[index].id;
    section.settings._element_id = sections[index].id;
    section.settings.css_classes = sections[index].classes;
  });

  [
    ['a8482c76', { flex_direction: 'row', flex_wrap: 'wrap', flex_align_items: 'center', flex_justify_content: 'space-between' }],
    ['84d82a2f', { flex_direction: 'row', flex_wrap: 'wrap', flex_align_items: 'center', flex_justify_content: 'space-between' }],
    ['3d0152dc', { flex_direction: 'row', flex_wrap: 'wrap', flex_align_items: 'flex-start', flex_justify_content: 'space-between' }],
  ].forEach(([id, settings]) => mergeSettings(home.content, id, settings));

  [['e5f43bfa', 'hero-content'], ['3be166a4', 'hero-actions'], ['359d34ea', 'about-body'], ['eec569fe', 'obj-grid'], ['25b0cd93', 'targets-grid'], ['5095cb10', 'results-grid'], ['6f38270d', 'partners-grid'], ['dd03bdb7', 'contact-info'], ['b181a4a5', 'contact-form']].forEach(([id, name]) => setClasses(home.content, id, name));

  ensureHeroVisual(home.content);
  ensureAboutImage(home.content);
  setImage(home.content, 'e4ae2350', 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=900&q=85&fit=crop');
  setImage(home.content, '2c5ce630', 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=85&fit=crop');
  setEditor(home.content, '6fd4358e', '<p class="hero-badge">Erasmus+ &middot; 2025-2027</p>');
  setTitle(home.content, '76f1f173', 'Rethinking Teaching<br>in the <em>Age of AI</em>');
  setEditor(home.content, 'd9acd78e', '<p class="hero-sub">AI4TEACHERS equips educators with the AI literacy, tools, and confidence to transform classroom learning &mdash; through a free MOOC, a practical Handbook, and cross-national collaboration.</p>');

  const heroButton = findById(home.content, 'babc4f3d');
  heroButton.settings = { ...(heroButton.settings || {}), text: 'Explore the MOOC \u2192', link: { url: '#results' } };
  const aboutButton = findById(home.content, '3751b407');
  aboutButton.settings = { ...(aboutButton.settings || {}), text: 'Learn More', link: { url: '#about' } };

  ensureHeroStats(home.content);

  const aboutColumn = findById(home.content, '359d34ea');
  replaceAfter(aboutColumn, '3cb478ab', makeTextWidget('9f3c4b2a', '<p>The project will also develop a comprehensive AI4TEACHERS Handbook, offering ready-to-use, cross-curricular teaching materials that leverage AI tools to enhance classroom learning.</p>'));

  [['75b5fb61', '<p class="section-label">About the Project</p>'], ['f6bb8e02', '<p class="section-label section-label--light">Our Objectives</p>'], ['c4b2c290', `<p class="section-label">Who It's For</p>`], ['c6dcfc7d', '<p class="section-label">Project Results</p>'], ['1af349b1', '<p class="section-label">The Consortium</p>'], ['85693ac3', '<p class="section-label section-label--light">Get in Touch</p>']].forEach(([id, html]) => setEditor(home.content, id, html));
  [['2d1195b1', 'What We Set Out to Achieve'], ['9035c5cb', 'Target Groups'], ['af6c9760', "What We're Building"], ['1c349f2d', 'Our Partners'], ['ca1249a7', "Let's Connect"]].forEach(([id, title]) => setTitle(home.content, id, title));

  [
    ['d4f0c112', objectiveCardHtml('01', 'Promote AI literacy to teachers through continuing professional development to achieve their digital transformation and be in sync with AI progress.')],
    ['622f2f79', objectiveCardHtml('02', 'Forward the use of AI tools in the classroom to help children understand their capabilities as supporting tools in the learning process.')],
    ['41bd3150', objectiveCardHtml('03', 'Make learning more engaging, creative and motivating through AI to improve learning outcomes across all subjects and age groups.')],
    ['e536016a', objectiveCardHtml('04', 'Convince decision-makers of the importance of AI in education and include it in their policy agendas to bring lasting systemic change.')],
    ['8324450c', targetCardHtml('&#128105;&#8205;&#127979;', 'Primary School Teachers', 'Will learn to integrate AI into teaching, classroom management, and daily practice. They participate in the MOOC and pilot-test materials.', 'rgba(26,82,118,0.08)')],
    ['7c4dfcee', targetCardHtml('&#127979;', 'School Leaders', "Will understand AI's benefits and support integration through investments in resources and teacher training across their institutions.", 'rgba(46,134,193,0.1)')],
    ['56e06095', targetCardHtml('&#127963;', 'Decision-Makers', 'Encouraged to promote AI in formal education systems and integrate project outcomes into regional and national educational policy.', 'rgba(244,166,35,0.1)')],
    ['26e77021', targetCardHtml('&#127891;', 'Students', 'As final beneficiaries, they will engage in AI-supported learning and help improve materials through their direct feedback.', 'rgba(26,82,118,0.08)')],
    ['35156e91', targetCardHtml('&#128218;', 'Teacher Trainers', "Will use the MOOC and Handbook to replicate and expand AI training, strengthening teachers' professional development networks.", 'rgba(46,134,193,0.1)')],
    ['f7514951', targetCardHtml('&#127760;', 'Educational Organisations', "Through dissemination activities, they will be encouraged to adopt and promote the project's results across the wider sector.", 'rgba(244,166,35,0.1)')],
    ['8d0bc325', resultCardHtml('1', 'AI4TEACHERS MOOC', 'A 6-module Massive Open Online Course designed to support blended teacher training. Each module is divided into units with video tutorials and support documents, helping educators become genuinely AI literate.')],
    ['df9e1284', resultCardHtml('2', 'AI4TEACHERS Handbook', 'A comprehensive handbook providing ready-to-use cross-curricular and subject-specific teaching materials incorporating AI tools, including AI-driven resources, lesson plans, and best practices for the classroom.')],
    ['9d3fe84e', resultCardHtml('3', 'Training Activity (LTTA)', 'A 3-day Learning, Teaching and Training Activity held in Cyprus, training 5 teachers and/or school leaders per partner (20 total) to effectively integrate AI into education through practical hands-on sessions.')],
    ['3481ca25', resultCardHtml('4', 'Local Pilot Tests', 'The MOOC content and activities outlined in the Handbook will be pilot tested by trained teachers with more than 300 children across the partner countries, generating direct feedback for improvements.')],
    ['cd563ad1', partnerCardHtml('&#127469;&#127482;', 'Hungary', 'Lead Partner')],
    ['cbc28bcc', partnerCardHtml('&#127468;&#127479;', 'Greece', 'Partner Organisation')],
    ['c545acd3', partnerCardHtml('&#127463;&#127468;', 'Bulgaria', 'Partner Organisation')],
    ['262d181d', partnerCardHtml('&#127477;&#127473;', 'Poland', 'Partner Organisation')],
    ['c9d727d2', partnerCardHtml('&#127466;&#127480;', 'Spain', 'Partner Organisation')],
  ].forEach(([id, html]) => setEditor(home.content, id, html));

  const targetSection = findById(home.content, 'f6283160');
  replaceAfter(targetSection, '9035c5cb', makeTextWidget('7e4b2c1d', '<p>AI4TEACHERS is designed to benefit a broad ecosystem of educational stakeholders across all five partner countries.</p>'));

  setEditor(home.content, '46d33c9f', `<p class="contact-copy">Interested in the AI4TEACHERS project? Whether you're a teacher, school leader, researcher, or policymaker &mdash; we'd love to hear from you.</p>`);
  setEditor(home.content, 'e8be31bb', '<div class="contact-details"><div class="contact-detail"><div class="contact-detail-icon">&#9993;</div><span>contact@ai4teachers.eu (placeholder)</span></div><div class="contact-detail"><div class="contact-detail-icon">&#127760;</div><span>Project Period: Nov 2025 &ndash; Apr 2027</span></div><div class="contact-detail"><div class="contact-detail-icon">&#128203;</div><span>Grant: 2025-1-HU01-KA210-SCH-C16B82C9</span></div></div>');

  const formColumn = findById(home.content, 'b181a4a5');
  upsertChild(formColumn, makeHeadingWidget('a14f0c06', 'Send Us a Message', 'h3'), 0);
  const formWidget = findById(home.content, 'b0b5c686');
  formWidget.settings = { ...(formWidget.settings || {}), button_text: 'Send Message \u2192', button_background_color: '#1A5276' };

  stripHtmlCache(home.content);
  writeJson('D:/GitHub Projects/vasos-test/elementor-templates/home-page.json', home);
}

function patchHeader() {
  const header = readJson('D:/GitHub Projects/vasos-test/elementor-templates/theme-header.json');
  setClasses(header.content, '52adba62', 'section-header site-header');
  setHtml(header.content, 'fe235de4', `${APPROVED_LAYOUT_STYLE}<a href="/" class="nav-logo"><div class="nav-logo-mark">AI4T</div><span class="nav-logo-text">AI4TEACHERS</span></a>`);
  const cta = findById(header.content, '8d946b96');
  cta.settings = { ...(cta.settings || {}), text: 'Join the MOOC', link: { url: '#contact', is_external: false } };
  stripHtmlCache(header.content);
  writeJson('D:/GitHub Projects/vasos-test/elementor-templates/theme-header.json', header);
}

function patchFooter() {
  const footer = readJson('D:/GitHub Projects/vasos-test/elementor-templates/theme-footer.json');
  setClasses(footer.content, '822f2956', 'section-m footer');
  setClasses(footer.content, '7d7356e0', 'section-xxs footer-bottom');
  setHtml(footer.content, '393fe892', '<a href="/" class="footer-logo"><div class="footer-logo-mark">AI4T</div><span class="footer-logo-text">AI4TEACHERS</span></a>');
  setEditor(footer.content, '1ae1ab2d', '<p>Rethinking teaching and learning in the age of artificial intelligence. An Erasmus+ small-scale partnership project running 2025-2027.</p>');
  setEditor(footer.content, '79f468d8', '<div class="footer-erasmus"><div class="erasmus-badge">EU Co-funded</div><span>Views and opinions expressed are those of the author(s) only and do not necessarily reflect those of the EU.</span></div>');
  [
    ['f7df1bb8', [{ href: '#about', label: 'About' }, { href: '#objectives', label: 'Objectives' }, { href: '#results', label: 'Results' }, { href: '#partners', label: 'Partners' }]],
    ['4cd104a4', [{ href: '#results', label: 'MOOC' }, { href: '#results', label: 'Handbook' }, { href: '#', label: 'News' }, { href: '#', label: 'Downloads' }]],
    ['a07575a8', [{ href: '#contact', label: 'Contact' }, { href: '#', label: 'Twitter / X' }, { href: '#', label: 'LinkedIn' }, { href: '#', label: 'Newsletter' }]],
  ].forEach(([id, items]) => setEditor(footer.content, id, textListHtml(items)));
  stripHtmlCache(footer.content);
  writeJson('D:/GitHub Projects/vasos-test/elementor-templates/theme-footer.json', footer);
}

patchHomepage();
patchHeader();
patchFooter();
console.log('Patched homepage, header, and footer JSON.');
