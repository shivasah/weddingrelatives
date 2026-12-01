'use strict';
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const CONFIG = Object.freeze({
  weddingDate: '2027-01-26T19:00:00+05:30',
  venue: "ब्लू माउंटेन कंट्री क्लब एवं रिसॉर्ट, सिलीगुड़ी, पश्चिम बंगाल"
});
let toastTimeout;
function toast(message) { $('#toast').textContent = message; $('#toast').classList.add('visible'); clearTimeout(toastTimeout); toastTimeout = setTimeout(() => $('#toast').classList.remove('visible'), 3800); }
function addPetal(petal) {
  $('#petals').append(petal);
  const cleanup = setTimeout(() => petal.remove(), 8500);
  petal.addEventListener('animationend', () => { clearTimeout(cleanup); petal.remove(); }, { once: true });
}
function showerPetals(count = 30) {
  if (reduceMotion.matches) return;
  const available = Math.max(0, 84 - $('#petals').childElementCount);
  for (let i = 0; i < Math.min(count, available); i++) {
    const petal = document.createElement('i'); petal.className = 'petal';
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.setProperty('--duration', `${3.5 + Math.random() * 3}s`);
    petal.style.setProperty('--drift', `${(Math.random() - .5) * 300}px`);
    petal.style.setProperty('--spin', `${Math.random() * 900 - 450}deg`);
    petal.style.animationDelay = `${Math.random() * 1.1}s`;
    addPetal(petal);
  }
}
/* An optional welcome screen, with keyboard focus kept on its seal. */
const entry = $('#entry');
const site = $('#site');
let entryTimer, revealTimer;
function finishEntry() {
  clearTimeout(entryTimer);
  entry.classList.add('closed'); entry.setAttribute('aria-hidden', 'true'); site.inert = false;
  document.body.classList.remove('entry-active'); document.body.classList.add('invite-open');
  $('#names').tabIndex = -1; $('#names').focus({ preventScroll: true }); 
  revealTimer = setTimeout(() => document.body.classList.remove('invitation-revealing'), 350);
}
function closeEntry({ instant = false } = {}) {
  if (entry.classList.contains('closed')) return;
  if (instant || reduceMotion.matches) { finishEntry(); return; }
  if (entry.classList.contains('opening')) return;
  const seal = $('#open-invite').getBoundingClientRect();
  const x = seal.left + seal.width / 2, y = seal.top + seal.height / 2;
  entry.style.setProperty('--seal-x', `${x}px`); entry.style.setProperty('--seal-y', `${y}px`);
  entry.classList.add('opening'); document.body.classList.add('invitation-revealing');
  showerPetals(45);
  entryTimer = setTimeout(finishEntry, 1800);
}
function openEntry() {
  clearTimeout(entryTimer); clearTimeout(revealTimer);
  document.body.classList.remove('invitation-revealing'); $('#petals').replaceChildren();
  entry.classList.remove('closed', 'opening'); entry.removeAttribute('aria-hidden');
  site.inert = true; document.body.classList.add('entry-active'); document.body.classList.remove('invite-open'); 
  $('#open-invite').focus({ preventScroll: true });
}
$('#open-invite').addEventListener('click', () => closeEntry());
entry.addEventListener('keydown', e => {
  if (e.key === 'Tab') {
    const buttons = [...entry.querySelectorAll('button:not([hidden]):not([disabled])')];
    const index = buttons.indexOf(document.activeElement);
    e.preventDefault(); buttons[(index + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus();
  }
  if (e.key === 'Escape') closeEntry({ instant: true });
});
$('#replay-invite').addEventListener('click', () => { window.scrollTo({ top: 0, behavior: 'instant' }); openEntry(); });
$('.skip-link').addEventListener('click', () => closeEntry({ instant: true }));
reduceMotion.addEventListener?.('change', () => { if (reduceMotion.matches && entry.classList.contains('opening')) closeEntry({ instant: true }); });
if (!location.hash) openEntry(); else { entry.classList.add('closed'); entry.setAttribute('aria-hidden', 'true'); document.body.classList.add('invite-open'); }
/* Scroll reveals, respecting the visitor’s motion preference. */
const revealObserver = new IntersectionObserver(entries => { for (const item of entries) if (item.isIntersecting) { item.target.classList.add('in-view'); revealObserver.unobserve(item.target); } }, { threshold: .07 });
$$('.reveal').forEach(el => revealObserver.observe(el));
const sections = ['home', 'families', 'celebrations', 'venue'];
let scrollQueued = false;
function updateNav() {
  scrollQueued = false; let active = 'home';
  for (const id of sections) if (document.getElementById(id).getBoundingClientRect().top <= innerHeight * .4) active = id;
  $$('.mobile-nav a').forEach(link => { const selected = link.hash === `#${active}`; link.classList.toggle('active', selected); if (selected) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
}
addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateNav); } }, { passive: true });
updateNav();
addEventListener('resize', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateNav); } }, { passive: true });
/* Fixed ISO offset ensures the countdown is identical in every time zone. */
function updateCountdown() {
  const delta = Math.max(0, new Date(CONFIG.weddingDate).getTime() - Date.now());
  const remaining = Math.floor(delta / 1000);
  const values = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
  ['days', 'hours', 'minutes', 'seconds'].forEach((key, index) => { $(`#${key}`).textContent = String(values[index]).padStart(2, '0'); });
  if (!delta) $('#countdown-title').textContent = 'शुभ परिणय की बेला आ गई।';
}
updateCountdown(); setInterval(updateCountdown, 1000);
/* Every visit starts unlit; the guest lights the diya with an explicit tap. */
function lightDiya() {
  $('#diya-button').setAttribute('aria-pressed', 'true'); $('#diya-button').setAttribute('aria-label', 'दीप प्रज्वलित है। पुष्प वर्षा के लिए छुएँ।');
  $('span[data-diya-prompt]').textContent = 'एक दीप, ढेर सारी मंगलकामनाएँ';
  $('span[data-blessing-copy]').textContent = 'इनका जीवन सदा प्रेम और उजाले से भरा रहे।';
  showerPetals(32);
}
$('#diya-button').addEventListener('click', () => lightDiya());
$('#petal-button').addEventListener('click', () => { showerPetals(45); toast('प्रियंका एवं शिवा के लिए स्नेह और मंगलकामनाएँ।'); });
/* The supplied track starts at 0:00 when the guest opens the seal.
   Music controls resume playback; a guest's mute choice is respected. */
const weddingMusic = $('#wedding-music');
let soundWanted = true, musicHasStarted = false, musicRequest = 0;
weddingMusic.volume = .45;
function renderMusic() {
  const playing = !weddingMusic.paused && soundWanted;
  $$('[data-sound-toggle]').forEach(button => {
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', playing ? 'धुन बंद करें' : 'धुन सुनें');
    button.querySelector('.sound-label').textContent = playing ? 'धुन चालू' : soundWanted ? 'धुन सुनें' : 'धुन बंद';
  });
}
async function setSound(enabled, announce = false) {
  soundWanted = enabled;
  const request = ++musicRequest;
  if (!enabled) { weddingMusic.pause(); renderMusic(); return; }
  try {
    await weddingMusic.play();
    if (!soundWanted) weddingMusic.pause();
    if (request !== musicRequest) return;
    musicHasStarted = true;
  } catch (error) {
    if (request !== musicRequest) return;
    if (error.name !== 'NotAllowedError' && error.name !== 'AbortError' && announce) toast('धुन नहीं चल पाई। फिर से छुएँ।');
  }
  renderMusic();
}
$$('[data-sound-toggle]').forEach(button => button.addEventListener('click', () => setSound(weddingMusic.paused || !soundWanted, true)));
['play', 'pause', 'error'].forEach(event => weddingMusic.addEventListener(event, renderMusic));
$('#open-invite').addEventListener('click', () => {
  if (!soundWanted) return;
  weddingMusic.currentTime = 0;
  setSound(true);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { weddingMusic.pause(); renderMusic(); }
  else if (soundWanted && musicHasStarted) setSound(true);
});
renderMusic();
// Keep the welcome cover silent until the seal is opened.
/* Share actions never claim a message has been sent. */
async function copyText(text, success) {
  try { await navigator.clipboard.writeText(text); toast(success); return true; }
  catch { toast('पता कॉपी नहीं हो सका। चुने हुए पते को दबाकर कॉपी करें।'); return false; }
}
$('#copy-venue').addEventListener('click', async () => {
  const done = await copyText(CONFIG.venue, 'विवाह स्थल का पता कॉपी हो गया।');
  if (!done) { const range = document.createRange(); range.selectNodeContents($('#venue-name')); const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range); }
});
/* Living paintings: one low-rate loop, running only for visible artwork. */
(() => {
  const scenes = $$('[data-art-scene]').map(element => ({
    element, kind: element.dataset.artScene, image: element.querySelector('img'),
    canvas: element.querySelector('canvas'), context: null, unavailable: false,
    visible: false, width: 0, height: 0, paintWidth: 0, paintHeight: 0, x: 0, y: 0
  }));
  let frame = 0, previous = 0, elapsed = 0;
  const paused = () => reduceMotion.matches || document.hidden;
  const point = (scene, x, y) => [scene.x + scene.paintWidth * x, scene.y + scene.paintHeight * y];

  function fit(scene) {
    const width = scene.element.clientWidth, height = scene.element.clientHeight;
    scene.width = width; scene.height = height;
    if (!width || !height) return;
    const naturalWidth = scene.image.naturalWidth || Number(scene.image.getAttribute('width'));
    const naturalHeight = scene.image.naturalHeight || Number(scene.image.getAttribute('height'));
    const scale = Math.max(width / naturalWidth, height / naturalHeight);
    scene.paintWidth = naturalWidth * scale; scene.paintHeight = naturalHeight * scale;
    const position = getComputedStyle(scene.image).objectPosition.split(' ');
    const fraction = value => value?.endsWith('%') ? parseFloat(value) / 100 : .5;
    scene.x = (width - scene.paintWidth) * fraction(position[0]);
    scene.y = (height - scene.paintHeight) * fraction(position[1]);
    if (scene.context) {
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      scene.canvas.width = Math.round(width * ratio); scene.canvas.height = Math.round(height * ratio);
      scene.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
  }
  function prepare(scene) {
    if (scene.context || scene.unavailable) return;
    try { scene.context = scene.canvas.getContext('2d', { alpha: true }); } catch {}
    scene.unavailable = !scene.context;
    fit(scene);
  }
  function glow(scene, x, y, radius, strength) {
    const ctx = scene.context, [px, py] = point(scene, x, y), r = radius * scene.paintWidth;
    const gradient = ctx.createRadialGradient(px, py, 0, px, py, r);
    gradient.addColorStop(0, `rgba(255,216,124,${strength})`);
    gradient.addColorStop(.35, `rgba(252,179,71,${strength * .4})`);
    gradient.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = gradient; ctx.fillRect(px - r, py - r, r * 2, r * 2);
  }
  function speck(scene, x, y, radius, opacity, colour = '255,222,147') {
    const ctx = scene.context, [px, py] = point(scene, x, y);
    ctx.beginPath(); ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${colour},${opacity})`; ctx.fill();
  }
  function paint(scene, time) {
    const ctx = scene.context;
    if (!ctx || !scene.width || !scene.height) return;
    ctx.clearRect(0, 0, scene.width, scene.height);
    const unit = Math.min(scene.width / 450, 1.4);
    if (scene.kind === 'haldi') {
      for (let i = 0; i < 12; i++) {
        const phase = (time * (.025 + i % 3 * .005) + i * .137) % 1;
        const x = (.1 + i * .173) % .9 + Math.sin(time * .5 + i) * .045;
        const [px, py] = point(scene, x, phase * 1.2 - .1);
        ctx.save(); ctx.translate(px, py); ctx.rotate(time * .35 + i);
        ctx.globalAlpha = .55 * Math.sin(phase * Math.PI);
        ctx.fillStyle = i % 3 ? '#efbd59' : '#d79789';
        ctx.beginPath(); ctx.ellipse(0, 0, 3 * unit, 6 * unit, .3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else if (scene.kind === 'sangeet') {
      [[.256,.229], [.412,.148], [.681,.06], [.889,.121], [.86,.403], [.32,.92]].forEach(([x,y], i) => {
        glow(scene, x, y, .065, .23 + .08 * Math.sin(time * 1.2 + i * 2));
      });
      /* Place dancing lights in the visible crop, including the short phone banner. */
      for (let i = 0; i < 16; i++) {
        const phase = (time / (6 + i % 4) + i / 16) % 1;
        const x = scene.width * (.08 + i / 15 * .84 + Math.sin(time * .8 + i) * .04);
        const y = scene.height * (1.12 - phase * 1.24);
        const size = (2.4 + i % 3 * .6) * unit;
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(time * .65 + i) * .45);
        ctx.globalAlpha = Math.sin(phase * Math.PI) * .85;
        ctx.fillStyle = i % 3 ? '#ffe4a3' : '#fff4d4';
        ctx.shadowColor = '#eaba5d'; ctx.shadowBlur = 5 * unit;
        ctx.beginPath(); ctx.moveTo(0, -size * 1.5); ctx.lineTo(size * .55, 0);
        ctx.lineTo(0, size * 1.5); ctx.lineTo(-size * .55, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    } else if (scene.kind === 'wedding') {
      glow(scene, .5, .742, .13, .18 + .06 * Math.sin(time * 3.2));
      [[.044,.555], [.956,.555], [.068,.677], [.935,.677]].forEach(([x,y], i) => glow(scene, x, y, .045, .15 + .05 * Math.sin(time * 1.8 + i)));
      for (let i = 0; i < 12; i++) {
        const rise = (time * (.11 + i % 3 * .025) + i * .083) % 1;
        const x = .5 + Math.sin(time * .7 + i * 2) * .025 + (i % 5 - 2) * rise * .008;
        speck(scene, x, .755 - rise * .16, (1 + i % 3 * .35) * unit, Math.sin(rise * Math.PI) * .75, '255,195,85');
      }
    }
  }
  function tick(now) {
    frame = 0;
    if (paused() || !scenes.some(scene => scene.visible && scene.context)) { previous = 0; return; }
    if (!previous || now - previous >= 1000 / 30) {
      elapsed += previous ? Math.min(now - previous, 100) / 1000 : 0;
      previous = now;
      scenes.filter(scene => scene.visible).forEach(scene => paint(scene, elapsed));
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    document.body.classList.toggle('art-motion-paused', reduceMotion.matches);
    document.body.classList.toggle('art-page-hidden', document.hidden);
    if (paused()) {
      cancelAnimationFrame(frame); frame = 0; previous = 0;
      if (reduceMotion.matches) scenes.forEach(scene => scene.context?.clearRect(0,0,scene.width,scene.height));
      return;
    }
    scenes.filter(scene => scene.visible).forEach(prepare);
    if (!frame && scenes.some(scene => scene.visible && scene.context)) frame = requestAnimationFrame(tick);
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(item => {
      const scene = scenes.find(scene => scene.element === item.target);
      scene.visible = item.isIntersecting;
      scene.element.classList.toggle('is-art-visible', scene.visible);
    });
    sync();
  }, { threshold: .01 });
  scenes.forEach(scene => {
    observer.observe(scene.element);
    scene.image.addEventListener('load', () => { fit(scene); });
  });
  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(entries => entries.forEach(item => fit(scenes.find(scene => scene.element === item.target))));
    scenes.forEach(scene => resizeObserver.observe(scene.element));
  } else addEventListener('resize', () => scenes.forEach(fit), { passive: true });
  reduceMotion.addEventListener?.('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
})();

/* Only stack cards when every card fits above the navigation in full. */
(() => {
  const stack = $('.event-stack'), cards = [...stack.querySelectorAll(':scope > .ceremony')];
  let layout = [], frame = 0;
  const clamp = value => Math.max(0, Math.min(1, value));
  function render() {
    frame = 0;
    if (reduceMotion.matches || !layout.length) return;
    const start = stack.getBoundingClientRect().top;
    layout.forEach((item, index) => {
      const next = layout[index + 1];
      const overlap = next ? clamp((item.top + item.height - (start + next.offset)) / Math.min(item.height * .8, innerHeight * .7)) : 0;
      item.overlap = overlap;
      item.card.style.setProperty('--stack-scale', (1 - overlap * .045).toFixed(4));
      item.card.style.setProperty('--stack-turn', `${(overlap * (index % 2 ? 1 : -1) * .9).toFixed(3)}deg`);
    });
  }
  function measure() {
    if (reduceMotion.matches) {
      stack.classList.remove('photo-stack'); layout = []; cancelAnimationFrame(frame); frame = 0; return;
    }
    const nav = $('.mobile-nav');
    const navigationHeight = getComputedStyle(nav).display === 'none' ? 0 : nav.offsetHeight;
    const availableBottom = innerHeight - navigationHeight - 24;
    const startTop = navigationHeight ? 12 : 28, step = navigationHeight ? 10 : 14;
    const heights = cards.map(card => card.offsetHeight);
    const fits = heights.every((height, index) => height > 0 && height + startTop + index * step <= availableBottom);
    stack.classList.toggle('photo-stack', fits);
    if (!fits) {
      layout = []; cancelAnimationFrame(frame); frame = 0;
      cards.forEach(card => { card.style.removeProperty('--stack-scale'); card.style.removeProperty('--stack-turn'); });
      return;
    }
    const gap = parseFloat(getComputedStyle(stack).rowGap) || 60;
    let offset = 0;
    layout = cards.map((card, index) => {
      const height = heights[index];
      const top = startTop + index * step;
      card.style.setProperty('--stack-top', `${top}px`);
      card.style.setProperty('--stack-layer', String(index + 1));
      card.style.setProperty('--stack-origin', '0%');
      const item = { card, height, top, offset, overlap: 0 };
      offset += height + gap;
      return item;
    });
    render();
  }
  addEventListener('scroll', () => {
    if (!reduceMotion.matches && !frame) frame = requestAnimationFrame(render);
  }, { passive: true });
  addEventListener('resize', measure, { passive: true });
  reduceMotion.addEventListener?.('change', measure);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    cards.forEach(card => observer.observe(card));
  }
  stack.addEventListener('focusin', event => {
    const item = layout.find(item => item.card.contains(event.target));
    if (item?.overlap > .05) {
      window.scrollTo({ top: scrollY + stack.getBoundingClientRect().top + item.offset - 24, behavior: 'instant' });
    }
  });
  document.fonts?.ready.then(measure);
  measure();
})();
