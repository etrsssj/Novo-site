const SITE_ROOT = document.body.dataset.root || './';
function showPage(n){ location.href = SITE_ROOT + (n === 'inicio' ? '' : n + '/'); }

/* menu */
const burger = document.getElementById('burger'), menu = document.getElementById('menu'), nav = document.getElementById('nav');
function setMenu(o){ menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Fechar menu' : 'Abrir menu'); }
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); } });

/* vídeo */
function playVideo(){
  document.getElementById('video-thumb').style.display = 'none';
  document.getElementById('video-iframe-wrap').style.display = 'block';
  document.getElementById('video-close-btn').style.display = 'grid';
  document.getElementById('yt-iframe').src = 'https://www.youtube.com/embed/MrQW5XVRAt0?autoplay=1&rel=0&modestbranding=1';
}
function closeVideo(){
  const t = document.getElementById('video-thumb'); if (!t) return;
  t.style.display = 'block';
  document.getElementById('video-iframe-wrap').style.display = 'none';
  document.getElementById('video-close-btn').style.display = 'none';
  document.getElementById('yt-iframe').src = '';
}

/* quadro de serviços (home) */
const SERVICES = [
  { t:'Projeto fotovoltaico', d:'Dimensionamento e instalação de sistemas de energia solar.', r:'Marabá tem em média 5,5 horas de sol pleno por dia.', k:'fotovoltaico' },
  { t:'Projeto elétrico', d:'Desenvolvimento e adequação de projetos elétricos completos.', r:'Referência: NBR 5410, com ART de engenheiro habilitado.', k:'eletrico' },
  { t:'SPDA', d:'Instalação de Sistemas de Proteção contra Descargas Atmosféricas (SPDA).', r:'Referência: NBR 5419, com análise de risco.', k:'spda' },
  { t:'Projeto luminotécnico', d:'Dimensionamento e instalação de projetos luminotécnicos.', r:'Referência: NBR ISO/CIE 8995-1.', k:'luminotecnico' },
  { t:'Capacitações', d:'Capacitações na área de Engenharia Elétrica', r:'Inclui segurança elétrica para profissionais e empresas.', k:'capacitacoes' }
];
(function(){
  const tabs = Array.from(document.querySelectorAll('.brk')); if (!tabs.length) return;
  function pick(i, focus){
    tabs.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
    const s = SERVICES[i];
    document.getElementById('rd-title').textContent = s.t;
    document.getElementById('rd-desc').textContent = s.d;
    document.getElementById('rd-ref').textContent = s.r;
    document.getElementById('rd-link').href = SITE_ROOT + 'servicos/#' + s.k;
    if (focus) tabs[i].focus();
  }
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => pick(i));
    b.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); pick((i + 1) % tabs.length, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); pick((i + tabs.length - 1) % tabs.length, true); }
    });
  });
  pick(0);
})();

/* artigos: botões de compartilhar */
(function(){
  if (!document.getElementById('share-whatsapp')) return;
  const url = encodeURIComponent(location.href), text = encodeURIComponent('Confira este artigo da E3J: ' + document.querySelector('.mtitle').textContent);
  document.getElementById('share-whatsapp').href = 'https://wa.me/?text=' + text + '%20' + url;
  document.getElementById('share-linkedin').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + url;
  document.getElementById('share-email').href = 'mailto:?subject=' + text + '&body=' + url;
})();

/* blog: filtro + busca */
let currentFilter = 'all';
function setBlogFilter(cat, btn){
  currentFilter = cat;
  document.querySelectorAll('.chipb').forEach(b => b.setAttribute('aria-pressed', b === btn));
  filterBlog();
}
function filterBlog(){
  const q = (document.getElementById('blog-search')?.value || '').toLowerCase();
  let n = 0;
  document.querySelectorAll('[data-category]').forEach(c => {
    const ok = (currentFilter === 'all' || c.dataset.category === currentFilter) && (!q || c.textContent.toLowerCase().includes(q));
    c.classList.toggle('hidden', !ok); if (ok) n++;
  });
  const e = document.getElementById('blog-empty'); if (e) e.style.display = n ? 'none' : 'block';
}

/* cookies, topo, avisos */
function acceptCookie(){ try { localStorage.setItem('e3j_cookie', '1'); } catch (e) {} document.getElementById('cookie').classList.remove('show'); }
function dismissCookie(){ document.getElementById('cookie').classList.remove('show'); }
function showToast(msg){ const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 3000); }
function subscribeNewsletter(){
  const i = document.getElementById('newsletter-email'), v = i.value.trim();
  if (!v || !v.includes('@')) { showToast('Digite um e-mail válido'); return; }
  i.value = ''; showToast('Inscrição feita. Obrigado!');
}
window.addEventListener('scroll', () => {
  document.getElementById('top').classList.toggle('show', scrollY > 400);
  nav.classList.toggle('stuck', scrollY > 10);
}, { passive: true });

/* contadores */
function animateCounter(el){
  const target = +el.dataset.target, suffix = el.dataset.suffix || '', t0 = performance.now(), dur = 1400;
  (function f(t){ const p = Math.min((t - t0) / dur, 1); el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix; if (p < 1) requestAnimationFrame(f); })(t0);
}
const co = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.querySelectorAll('[data-target]').forEach(animateCounter); co.unobserve(e.target); } }), { threshold: .3 });

window.addEventListener('DOMContentLoaded', () => {
  try { if (!localStorage.getItem('e3j_cookie')) setTimeout(() => document.getElementById('cookie').classList.add('show'), 1500); } catch (e) {}
  document.querySelectorAll('.meter').forEach(el => co.observe(el));
});

/* diretoria por ano + carrossel da liderança (celular/tablet) */
(function(){
  const grid = document.getElementById('team-grid'); if (!grid) return;
  const data = window.DIRETORIAS || {}, years = Object.keys(data).map(Number).sort((a, b) => b - a);
  const tabs = document.getElementById('year-tabs'), note = document.getElementById('year-note'),
        box = document.getElementById('team-dots'), prev = document.getElementById('team-prev'), next = document.getElementById('team-next');
  let cards = [], dots = [];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const root = document.body.dataset.root || '';
  const step = () => (cards[0] ? cards[0].getBoundingClientRect().width : 0) + 16;

  function cardHTML(m){
    const li = m.linkedin ? '<a class="tin" href="' + esc(m.linkedin) + '" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn de ' + esc(m.nome) + '"><svg class="ic " aria-hidden="true"><use href="#i-in"/></svg></a>' : '';
    return '<article class="tcard"><img src="' + root + 'assets/img/' + esc(m.foto) + '" alt="' + esc(m.nome) + '" loading="lazy"><div class="tbody"><div class="trole">' + esc(m.cargo) + '</div><div class="tname">' + esc(m.nome) + '</div><p class="tdesc">' + esc(m.desc) + '</p>' + li + '</div></article>';
  }

  function update(){
    const max = grid.scrollWidth - grid.clientWidth; let i = step() ? Math.round(grid.scrollLeft / step()) : 0;
    if (grid.scrollLeft >= max - 4) i = cards.length - 1;
    i = Math.max(0, Math.min(cards.length - 1, i));
    dots.forEach((d, j) => d.classList.toggle('active', j === i));
    prev.disabled = grid.scrollLeft <= 4; next.disabled = grid.scrollLeft >= max - 4;
  }

  function buildDots(){
    box.innerHTML = '';
    cards.forEach((c, i) => {
      const d = document.createElement('button'); d.type = 'button'; d.className = 'team-dot'; d.setAttribute('aria-label', 'Ir para o membro ' + (i + 1));
      d.addEventListener('click', () => grid.scrollTo({ left: c.offsetLeft - grid.offsetLeft - 18, behavior: 'smooth' }));
      box.appendChild(d);
    });
    dots = Array.from(box.children);
  }

  function render(year){
    grid.innerHTML = (data[year] || []).map(cardHTML).join('');
    cards = Array.from(grid.querySelectorAll('.tcard'));
    grid.scrollLeft = 0; buildDots(); update();
    if (note) note.textContent = 'Diretoria de ' + year;
  }

  function select(year){
    tabs.querySelectorAll('.chipb').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.year === year)));
    grid.classList.add('swap');
    setTimeout(() => { render(year); grid.classList.remove('swap'); }, 160);
  }

  years.forEach((y, k) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chipb'; b.dataset.year = y; b.textContent = y;
    b.setAttribute('aria-pressed', String(k === 0));
    b.addEventListener('click', () => { if (b.getAttribute('aria-pressed') !== 'true') select(y); });
    tabs.appendChild(b);
  });

  prev.addEventListener('click', () => grid.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => grid.scrollBy({ left: step(), behavior: 'smooth' }));
  grid.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  addEventListener('resize', update);
  if (years.length) render(years[0]);
})();
