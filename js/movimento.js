// Grafici in movimento delle anteprime dei portali: barre che diventano tendenza, cifre che girano
// a rullo fino al numero vero, anello della soglia che si chiude, avviso WhatsApp che arriva con la
// risposta OK, interruttore trimestrale / semestrale / annuale del prezzo con lo sconto.
// Ogni scena parte quando entra nello schermo e si gioca una volta (al clic riparte).
// Senza JavaScript tutto resta fermo e già al suo valore finale.
(() => {
  const H = 1.1; // altezza di una cifra in em, come .rullo nel CSS

  // Sostituisce il testo con cifre a rullo; il testo vero resta per i lettori di schermo.
  // "partenza" è il valore mostrato prima: ogni cifra parte da lì (allineata a destra).
  const preparaRulli = (el, testo, partenza = '') => {
    const leggi = document.createElement('span'); leggi.className = 'solo-lettori'; leggi.textContent = testo;
    const vis = document.createElement('span'); vis.className = 'rullo-vis'; vis.setAttribute('aria-hidden', 'true');
    const cifre = testo.replace(/\D/g, ''), prima = partenza.replace(/\D/g, '');
    let k = 0;
    for (const c of testo) {
      if (!/\d/.test(c)) { vis.append(c); continue; }
      const daDestra = cifre.length - 1 - k++;
      const da = Number(prima[prima.length - 1 - daDestra] ?? 0);
      const r = document.createElement('span'); r.className = 'rullo';
      const n = document.createElement('span'); n.className = 'rullo-nastro';
      for (let i = 0; i < 30; i++) { const s = document.createElement('span'); s.textContent = String(i % 10); n.append(s); }
      n.dataset.a = String(10 * (daDestra < 2 ? 2 : 1) + Number(c)); // le cifre di destra fanno un giro in più
      n.style.transform = `translateY(-${da * H}em)`;
      r.append(n); vis.append(r);
    }
    el.replaceChildren(leggi, vis);
  };
  const giraRulli = (el, ritardo = 0) => {
    el.classList.add('gira');
    el.querySelectorAll('.rullo-nastro').forEach((n, i) => {
      n.style.transitionDelay = n.style.animationDelay = `${ritardo + i * 70}ms`;
      n.style.transform = `translateY(-${Number(n.dataset.a) * H}em)`;
    });
  };

  // Interruttore del periodo nei cartellini dei prezzi
  document.querySelectorAll('.periodo').forEach((g) => {
    const cart = g.closest('.cartellino'), b = cart.querySelector('.cartellino-cifra b'), u = cart.querySelector('.cartellino-cifra span');
    const giorno = cart.querySelector('.cartellino-giorno'), sconto = cart.querySelector('.cartellino-sconto');
    const bott = [...g.querySelectorAll('button')];
    const segna = (x) => { if (sconto) { sconto.textContent = x.dataset.sconto; sconto.classList.toggle('base', !/Risparmi/.test(x.dataset.sconto)); } if (giorno) giorno.textContent = x.dataset.giorno; };
    g.hidden = false; cart.classList.add('con-periodo');
    const iniziale = bott.findIndex((x) => x.getAttribute('aria-pressed') === 'true');
    g.style.setProperty('--n', String(Math.max(0, iniziale))); segna(bott[Math.max(0, iniziale)]);
    bott.forEach((x, i) => x.addEventListener('click', () => {
      if (x.getAttribute('aria-pressed') === 'true') return;
      bott.forEach((y) => y.setAttribute('aria-pressed', String(y === x)));
      g.style.setProperty('--n', String(i));
      const prima = b.querySelector('.solo-lettori')?.textContent ?? b.textContent;
      u.textContent = x.dataset.unita; segna(x);
      if (sconto) { sconto.classList.remove('salta'); void sconto.offsetWidth; sconto.classList.add('salta'); }
      preparaRulli(b, x.dataset.prezzo, prima);
      void b.offsetWidth; // fa partire il rullo dalla cifra di prima
      giraRulli(b);
    }));
  });

  if (!('IntersectionObserver' in window)) return;

  const avvii = new Map();
  const io = new IntersectionObserver((voci) => voci.forEach((v) => {
    if (!v.isIntersecting) return;
    io.unobserve(v.target); v.target.classList.add('in-scena'); avvii.get(v.target)?.();
  }), { threshold: 0.35 });
  const scena = (el, avvio) => { el.classList.add('mv'); if (avvio) avvii.set(el, avvio); io.observe(el); };

  // Fatturato di ogni quindicina: le barre salgono una alla volta, poi la linea del totale
  // le attraversa e in fondo compare il totale dell'anno.
  document.querySelectorAll('.pt-grafico').forEach((g) => {
    g.querySelectorAll('.pt-barra-q').forEach((r, i) => r.style.setProperty('--i', String(i)));
    g.querySelector('.pt-linea')?.setAttribute('pathLength', '1');
    scena(g);
  });

  // Cifre dei riquadri: girano fino al valore, una casella dopo l'altra
  document.querySelectorAll('.pt-kpi b, .kpi b, .anello-cifra').forEach((b) => {
    const t = b.textContent.trim();
    if (!/\d/.test(t)) return;
    const casella = b.parentElement, riga = casella.parentElement;
    const pos = b.classList.contains('anello-cifra') ? 0 : [...riga.children].indexOf(casella);
    preparaRulli(b, t);
    scena(b, () => giraRulli(b, pos * 160));
  });

  // Anello della soglia e avviso WhatsApp con la risposta OK
  document.querySelectorAll('.anello-soglia, .telefono').forEach((el) => scena(el));

  // Al clic la scena riparte: un grafico cliccato si ridisegna, una scheda aperta rigira le sue cifre
  const rigioca = (el) => {
    if (!el.classList.contains('in-scena')) return;
    el.classList.remove('in-scena'); void el.getBoundingClientRect(); el.classList.add('in-scena');
  };
  const rigiraCifre = (zona) => zona.querySelectorAll('.pt-kpi b, .kpi b, .anello-cifra').forEach((b) => {
    const t = b.querySelector('.solo-lettori')?.textContent; if (!t) return;
    const riga = b.parentElement.parentElement, pos = b.classList.contains('anello-cifra') ? 0 : [...riga.children].indexOf(b.parentElement);
    preparaRulli(b, t); void b.offsetWidth; giraRulli(b, pos * 160);
  });
  document.querySelectorAll('.pt-grafico').forEach((g) => {
    g.title = 'Clicca per rivedere il grafico';
    g.addEventListener('click', () => { rigioca(g); rigiraCifre(g.closest('.pt-main')); });
  });
  document.querySelectorAll('.finestra [role="tab"]').forEach((t) => t.addEventListener('click', () => {
    const p = document.getElementById(t.getAttribute('aria-controls'));
    if (!p) return;
    requestAnimationFrame(() => { rigiraCifre(p); p.querySelectorAll('.anello-soglia').forEach(rigioca); });
  }));
})();

// Anteprima sul PC: finché il dominio asa.studioagostinelli.it non è online, i pulsanti "Accedi ad ASA" aprono ASA locale
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
  document.querySelectorAll('a[href^="https://asa.studioagostinelli.it"]').forEach((a) => { a.href = 'http://localhost:4317/'; });
}
