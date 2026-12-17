/* Quadro "História no MEJ": monta a página a partir de js/eventos.js */
(function(){
  const grid = document.getElementById('ev-grid'); if (!grid) return;
  const data = window.EVENTOS || {}, years = Object.keys(data).sort((a, b) => b - a);
  const tabs = document.getElementById('ev-years'), zoom = document.getElementById('ev-zoom');
  const base = (document.body.dataset.root || '') + 'assets/eventos/';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const button = (cls, label, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.setAttribute('aria-label', label); b.onclick = fn; return b; };

  /* quadro ampliado: setas, teclado, deslize no toque e miniaturas */
  const zImg = zoom.querySelector('.ev-stage img'), zText = zoom.querySelector('p'), strip = zoom.querySelector('.ev-thumbs');
  const zCount = zoom.querySelector('.ev-count'), prev = zoom.querySelector('.ev-prev'), next = zoom.querySelector('.ev-next');
  let album = null;
  const fallback = img => { img.onerror = () => { img.onerror = null; img.src = base + 'semfoto.jpg'; }; };

  function zoomShow(n, smooth = true){
    const total = album.fotos.length;
    album.i = (n + total) % total;
    fallback(zImg);
    zImg.src = base + album.fotos[album.i];
    zImg.alt = album.name + ', foto ' + (album.i + 1);
    zCount.textContent = (album.i + 1) + ' / ' + total;
    [...strip.children].forEach((t, k) => t.setAttribute('aria-current', String(k === album.i)));
    const t = strip.children[album.i];
    if (t) strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'auto' });
    album.sync(album.i); /* o cartão acompanha a foto vista */
  }

  function zoomOpen(data){
    album = data;
    const many = album.fotos.length > 1;
    zText.textContent = album.caption;
    prev.hidden = next.hidden = zCount.hidden = strip.hidden = !many;
    strip.replaceChildren(...(many ? album.fotos.map((foto, k) => {
      const b = button('ev-thumb', 'Ver foto ' + (k + 1), '', () => zoomShow(k)), img = el('img');
      img.alt = ''; img.loading = 'lazy'; fallback(img); img.src = base + foto;
      b.appendChild(img);
      return b;
    }) : []));
    zoom.showModal();
    zoomShow(album.i, false);
  }

  prev.onclick = () => zoomShow(album.i - 1);
  next.onclick = () => zoomShow(album.i + 1);
  zoom.addEventListener('keydown', e => {
    if (!album || album.fotos.length < 2 || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    zoomShow(album.i + (e.key === 'ArrowRight' ? 1 : -1));
  });
  let startX = null;
  const stage = zoom.querySelector('.ev-stage');
  stage.addEventListener('touchstart', e => { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (startX === null || album.fotos.length < 2) return;
    const dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) zoomShow(album.i + (dx < 0 ? 1 : -1));
  }, { passive: true });

  function card(ev, year){
    const fotos = ev.fotos && ev.fotos.length ? ev.fotos : ['semfoto.jpg'];
    const art = el('article', 'tcard ev-card'), box = el('div', 'ev-photo'), img = el('img'), count = el('span', 'ev-count');
    let i = 0;
    function show(n){
      i = (n + fotos.length) % fotos.length;
      img.src = base + fotos[i];
      img.alt = ev.evento + ' ' + year + ', foto ' + (i + 1);
      count.textContent = (i + 1) + ' / ' + fotos.length;
    }
    img.loading = 'lazy';
    img.onerror = () => { img.onerror = null; img.src = base + 'semfoto.jpg'; };
    const name = ev.evento + ' ' + year;
    const open = button('ev-open', 'Ampliar foto de ' + name, '', () =>
      zoomOpen({ fotos, i, name, caption: name + (ev.legenda ? ': ' + ev.legenda : ''), sync: show }));
    open.appendChild(img); box.appendChild(open);
    if (fotos.length > 1) box.append(
      button('ev-nav ev-prev', 'Foto anterior', '‹', () => show(i - 1)),
      button('ev-nav ev-next', 'Próxima foto', '›', () => show(i + 1)), count);
    const body = el('div', 'tbody');
    body.appendChild(el('h3', 'tname', ev.evento));
    if (ev.legenda) body.appendChild(el('p', 'tdesc', ev.legenda));
    art.append(box, body); show(0);
    return art;
  }

  function select(year){
    tabs.querySelectorAll('.chipb').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === year)));
    grid.replaceChildren(...data[year].map(ev => card(ev, year)));
    grid.scrollLeft = 0;
  }

  years.forEach(y => tabs.appendChild(button('chipb', 'Eventos de ' + y, y, () => select(y))));
  zoom.onclick = e => { if (e.target === zoom || e.target.closest('.ev-close')) zoom.close(); };
  if (years.length) select(years[0]);
})();
