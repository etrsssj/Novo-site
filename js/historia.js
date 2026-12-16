/* Quadro "História no MEJ": monta a página a partir de js/eventos.js */
(function(){
  const grid = document.getElementById('ev-grid'); if (!grid) return;
  const data = window.EVENTOS || {}, years = Object.keys(data).sort((a, b) => b - a);
  const tabs = document.getElementById('ev-years'), zoom = document.getElementById('ev-zoom');
  const base = (document.body.dataset.root || '') + 'assets/eventos/';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const button = (cls, label, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.setAttribute('aria-label', label); b.onclick = fn; return b; };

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
    const open = button('ev-open', 'Ampliar foto de ' + ev.evento + ' ' + year, '', () => {
      zoom.querySelector('img').src = img.src;
      zoom.querySelector('img').alt = img.alt;
      zoom.querySelector('p').textContent = ev.evento + ' ' + year + (ev.legenda ? ': ' + ev.legenda : '');
      zoom.showModal();
    });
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
