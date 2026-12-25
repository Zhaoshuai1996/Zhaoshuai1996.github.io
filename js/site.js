const toggle = document.querySelector('#language');
const translations = document.querySelectorAll('[data-zh]');
for (const el of translations) el.dataset.en = el.textContent;

function translate(lang) {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  toggle.querySelector('span').textContent = lang === 'zh' ? 'EN' : '中文';
  for (const el of translations) el.textContent = el.dataset[lang];
}
try {
  if (localStorage.getItem('language') === 'zh') translate('zh');
} catch {}
toggle.onclick = () => {
  const lang = document.documentElement.lang === 'en' ? 'zh' : 'en';
  translate(lang);
  try { localStorage.setItem('language', lang); } catch {}
};

const year = document.querySelector('#year');
if (year) {
  const papers = document.querySelectorAll('#publications article');
  const years = new Set();
  for (const paper of papers) {
    paper.dataset.year = paper.querySelector('time').textContent;
    years.add(paper.dataset.year);
  }
  for (const value of years) year.add(new Option(value, value));
  year.closest('label').hidden = false;
  year.onchange = () => {
    for (const paper of papers) {
      paper.hidden = year.value !== '' && paper.dataset.year !== year.value;
    }
  };
}

const canvas = document.querySelector('canvas');
if (canvas) {
  // Plot two families of wavefronts behind the portrait.
  new ResizeObserver(() => {
    const w = canvas.clientWidth;
    const mobile = w <= 760;
    const h = mobile ? 253 : canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = w * scale;
    canvas.height = canvas.clientHeight * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    const start = mobile ? 0 : w * .35;
    const span = w - start;
    const ink = ctx.createLinearGradient(start, 0, w, 0);
    ink.addColorStop(0, mobile ? '#458ffc' : '#478bfa00');
    ink.addColorStop(.45, '#478bfa');
    ink.addColorStop(1, '#176bfa');
    ctx.strokeStyle = ink;
    ctx.lineWidth = .85;
    for (let x = start; x < w; x += 22) {
      for (let y = 8; y < h; y += 22) {
        ctx.globalAlpha = .3;
        ctx.strokeRect(x, y, .6, .6);
      }
    }
    for (let i = 0; i <= 56; i++) {
      const t = i / 56;
      ctx.globalAlpha = .34;
      ctx.beginPath();
      ctx.moveTo(start, h * (.65 + .33*t));
      ctx.bezierCurveTo(start + .32*span, h*(1.32 - .8*t),
        start + .29*span, h*(.02 + .38*t), start + .6*span, h*(.48 + .26*t));
      ctx.bezierCurveTo(start + .81*span, h*(.78 + .23*t),
        w - .09*span, h*(.03 + .82*t), w + 1, h*(.17 + .38*t));
      ctx.stroke();
      ctx.globalAlpha = .18;
      ctx.beginPath();
      ctx.moveTo(start, h*(.95 - .23*t));
      ctx.bezierCurveTo(start+.5*span, h*(1.2 - .3*t),
        start+.55*span, -h*(.4 - .65*t), w, h*(.74 - .45*t));
      ctx.stroke();
    }
  }).observe(canvas);
}

const viewer = document.querySelector('dialog');
if (viewer) {
  const links = [...document.querySelectorAll('.gallery a')];
  const photo = viewer.querySelector('img');
  const [close, previous, next] = viewer.querySelectorAll('button');
  let current;
  function show(i) {
    current = (i + links.length) % links.length;
    photo.src = links[current].href;
    photo.alt = links[current].firstElementChild.alt;
  }
  links.forEach((link, i) => {
    link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      show(i);
      viewer.showModal();
    };
  });
  close.onclick = () => viewer.close();
  previous.onclick = () => show(current - 1);
  next.onclick = () => show(current + 1);
  viewer.onclick = event => { if (event.target === viewer) viewer.close(); };
  viewer.onkeydown = event => {
    if (event.key === 'ArrowLeft') previous.click();
    if (event.key === 'ArrowRight') next.click();
  };
}
