// Pendolo dell'apertura: la tessera "Studio Agostinelli" appesa a un filo parte da sola dopo un secondo
// e a ogni passaggio spazza la scritta. Ogni sezione del menu ha i suoi colori e le sue frasi:
// scegliendola, il pendolo resta e la passata successiva porta il nuovo colore. La si può afferrare e lanciare.
(() => {
  const radice = document.querySelector('.pendolo');
  if (!radice) return;
  const braccio = radice.querySelector('.braccio'), peso = radice.querySelector('.peso'), pausa = radice.querySelector('.pausa');
  const blocchi = {}; radice.querySelectorAll('.scritte').forEach(b => { blocchi[b.dataset.vista] = [...b.querySelectorAll('.scritta')]; });
  const viste = [...document.querySelectorAll('.vista')], voci = [...document.querySelectorAll('.barra-menu a')];
  const nomi = Object.keys(blocchi);
  // ogni lettera in uno span (le parole restano intere), così al cambio di sezione nascono dalla sfocatura
  Object.values(blocchi).flat().forEach((p) => {
    let i = 0; const nuovi = [];
    p.childNodes.forEach((n) => {
      if (n.nodeType !== 3) { nuovi.push(n.cloneNode(true)); return; }
      n.textContent.split(/(\s+)/).forEach((pz) => {
        if (!pz) return; if (/^\s+$/.test(pz)) { nuovi.push(document.createTextNode(' ')); return; }
        const par = document.createElement('span'); par.className = 'parola';
        for (const c of pz) { const l = document.createElement('span'); l.className = 'lettera'; l.textContent = c; l.style.setProperty('--i', String(i++)); par.append(l); }
        nuovi.push(par);
      });
    });
    const testo = document.createElement('span'); testo.className = 'testo'; testo.append(...nuovi); // un solo elemento nella griglia
    p.replaceChildren(testo);
  });
  // l'oggetto appeso: sale sul filo, cambia, e riscende a molla
  let su = 0, ritiro = null;
  const molla = (p) => 1 - Math.exp(-6.5 * p) * Math.cos(9 * p);
  const cambiaOggetto = (nome, subito) => {
    if (subito) { peso.dataset.oggetto = nome; ritiro = { t0: null, fase: 'giu', da: null, nome }; return; }
    if (peso.dataset.oggetto === nome && !ritiro) return;
    ritiro = { t0: performance.now(), fase: 'su', da: su, nome };
  };
  const tiraFilo = (t) => {
    if (!ritiro) return;
    if (ritiro.t0 == null) { ritiro.t0 = t + 350; ritiro.da = L * 0.95; } // all'apertura l'oggetto cala dall'alto
    const p = Math.max(0, t - ritiro.t0) / 1000;
    if (ritiro.fase === 'su') {
      const q = Math.min(1, p / 0.38); su = ritiro.da + (L * 0.95 - ritiro.da) * q * q;
      if (q >= 1) { peso.dataset.oggetto = ritiro.nome; ritiro = { t0: t, fase: 'giu', da: su, nome: ritiro.nome }; }
    } else {
      const q = Math.min(1, p / 1.1); su = ritiro.da * (1 - molla(q));
      if (q >= 1) { su = 0; ritiro = null; }
    }
    braccio.style.setProperty('--su', su.toFixed(1) + 'px');
  };
  // cambio di sezione: la nuova scritta si apre in cerchio dall'oggetto appeso
  const cerchio = (el) => {
    const x = w / 2 + Math.sin(th) * (L - su), y = Math.cos(th) * (L - su) + 70;
    cambio = { lato: 1, el, cerchio: performance.now(), x, y, max: Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) };
    el.classList.remove('nasce'); void el.offsetWidth; el.classList.add('nasce');
    stato(el, 'entra'); el.style.clipPath = `circle(0px at ${x}px ${y}px)`;
  };
  const allarga = (t) => {
    if (!cambio || !cambio.cerchio) return;
    const p = Math.min(1, (t - cambio.cerchio) / 850), e = 1 - Math.pow(1 - p, 3);
    cambio.el.style.clipPath = `circle(${(e * cambio.max).toFixed(1)}px at ${cambio.x}px ${cambio.y}px)`;
    if (p >= 1) completa();
  };

  const GRADI = Math.PI / 180, PERIODO = 4.4;
  let AMPIEZZA = 60 * GRADI, SOGLIA = 30 * GRADI;
  let w = 0, h = 0, L = 0, g = 0;
  let th = 0, om = 0, omPrima = 0;   // angolo dalla verticale (positivo = a destra) e velocità angolare
  let vista = 'chi-siamo', attuale = blocchi[vista][0], cambio = null, trascina = null, inPausa = false, visibile = true, ultimo = 0;

  const misura = () => {
    w = radice.clientWidth; h = radice.clientHeight;
    L = w < 640 ? Math.max(170, h * 0.3) : Math.max(200, Math.min(h * 0.62, h - 230));
    AMPIEZZA = Math.min(60 * GRADI, Math.asin(Math.min(1, (w / 2 - (w < 640 ? 95 : 70)) / L))); SOGLIA = AMPIEZZA * 0.55;
    braccio.style.height = L + 'px';
    g = L * (2 * Math.PI / PERIODO) ** 2;
  };
  const energia = (a) => (g / L) * (1 - Math.cos(a));

  // semipiano "dietro" al filo, dal lato da cui arriva la tessera
  const ritaglio = (angolo, lato) => {
    const ax = w / 2, R = 4 * (w + h), dx = Math.sin(angolo), dy = Math.cos(angolo);
    const nx = lato * Math.cos(angolo), ny = -lato * Math.sin(angolo);
    const p = [[ax - dx * R, -dy * R], [ax + dx * R, dy * R], [ax + dx * R + nx * R, dy * R + ny * R], [ax - dx * R + nx * R, -dy * R + ny * R]];
    return `polygon(${p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
  };
  const stato = (el, s) => { if (!s) el.classList.remove('nasce'); el.classList.toggle('attiva', s === 'attiva'); el.classList.toggle('entra', s === 'entra'); if (s !== 'entra') el.style.clipPath = ''; };
  const completa = () => {
    if (!cambio) return;
    stato(attuale, ''); stato(cambio.el, 'attiva'); attuale = cambio.el; cambio = null;
    radice.dataset.vista = attuale.parentElement.dataset.vista;   // filo, tessera e menu prendono i colori della scritta visibile
  };
  const taglia = () => { cambio.el.style.clipPath = ritaglio(th, cambio.lato); attuale.style.clipPath = ritaglio(th, -cambio.lato); };
  const prossima = () => { const l = blocchi[vista], i = l.indexOf(attuale); return l[(i + 1) % l.length]; }; // fuori sezione: i = -1 -> prima frase
  const avvia = (lato) => { cambio = { lato, el: prossima() }; stato(cambio.el, 'entra'); taglia(); };

  const passo = (dt) => {
    if (trascina) return;
    const E = 0.5 * om * om + energia(th);
    let acc = -(g / L) * Math.sin(th) - (inPausa ? 0.6 : 0.05) * om;
    if (!inPausa && E < energia(AMPIEZZA) && Math.abs(om) > 0.01) acc += 0.18 * (g / L) * Math.sign(om); // la spinta che la tiene in moto
    omPrima = om; om += acc * dt; th += om * dt;
    if (omPrima !== 0 && Math.sign(om) !== Math.sign(omPrima) && !cambio?.cerchio) {   // punto di inversione: nuova passata
      completa();
      if (!inPausa && Math.abs(th) > SOGLIA) avvia(Math.sign(th));
    }
    if (cambio && !cambio.cerchio) taglia();
  };

  const disegna = () => {
    braccio.style.transform = `rotate(${(-th).toFixed(4)}rad)`;
    // l'ombra cade sempre in basso a destra, anche mentre il braccio ruota
    const c = Math.cos(th), s2 = Math.sin(th), ox = 16, oy = 26;
    braccio.style.setProperty('--ox', (c * ox - s2 * oy).toFixed(1) + 'px'); braccio.style.setProperty('--oy', (s2 * ox + c * oy).toFixed(1) + 'px');
  };
  const ciclo = (t) => {
    const dt = Math.min(0.033, (t - (ultimo || t)) / 1000); ultimo = t;
    if (visibile && !document.hidden) { for (let i = 0; i < 3; i++) passo(dt / 3); tiraFilo(t); allarga(t); disegna(); }
    requestAnimationFrame(ciclo);
  };

  // sezioni: il menu cambia colori, frasi e contenuto sotto, senza lasciare l'apertura
  const mostra = (nome, dalMenu) => {
    if (!blocchi[nome]) return false;
    vista = nome; document.body.dataset.vista = nome;
    viste.forEach(v => { v.hidden = v.dataset.vista !== nome; });
    voci.forEach(a => a.getAttribute('href') === '#' + nome ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    if (attuale.parentElement.dataset.vista !== nome) {
      completa();
      if (!dalMenu) { cambio = { lato: 1, el: blocchi[nome][0] }; completa(); }   // all'apertura della pagina: subito
      else cerchio(blocchi[nome][0]);                                              // dal menu: si apre in cerchio dall'oggetto, le lettere nascono
    }
    cambiaOggetto(nome, !dalMenu);
    if (dalMenu) scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    return true;
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); const nome = a && a.getAttribute('href').slice(1);
    if (!nome || !blocchi[nome] || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    if (nome !== vista) history.pushState(null, '', '#' + nome);
    mostra(nome, true);
  });
  // un'ancora dentro una sezione (es. #f-prezzi) apre quella sezione; altre ancore (#contatti) non cambiano sezione
  const vistaDi = (h) => { if (!h) return 'chi-siamo'; if (blocchi[h]) return h; const el = document.getElementById(h); const v = el && el.closest('.vista'); return v ? v.dataset.vista : null; };
  addEventListener('popstate', () => { const h = location.hash.slice(1), v = vistaDi(h); if (!v) return; mostra(v, blocchi[h] || !h); });

  // afferra e lancia
  const angoloDa = (e) => { const r = radice.getBoundingClientRect(); return Math.max(-1.75, Math.min(1.75, Math.atan2(e.clientX - r.left - w / 2, e.clientY - r.top))); };
  peso.addEventListener('pointerdown', (e) => {
    e.preventDefault(); peso.setPointerCapture(e.pointerId); radice.classList.add('preso');
    completa(); trascina = { th: angoloDa(e), t: performance.now() }; th = trascina.th; om = 0; disegna();
  });
  peso.addEventListener('pointermove', (e) => {
    if (!trascina) return;
    const a = angoloDa(e), t = performance.now(), dt = Math.max(8, t - trascina.t) / 1000;
    om = 0.6 * om + 0.4 * (a - trascina.th) / dt; th = a; trascina = { th: a, t }; disegna();
  });
  const lascia = () => {
    if (!trascina) return; trascina = null; radice.classList.remove('preso');
    om = Math.max(-6, Math.min(6, om)); omPrima = om;
    if (Math.abs(om) < 0.3 && Math.abs(th) > SOGLIA) avvia(Math.sign(th)); // tirata di lato e lasciata: spazza subito
  };
  peso.addEventListener('pointerup', lascia); peso.addEventListener('pointercancel', lascia);

  pausa.hidden = false;
  pausa.addEventListener('click', () => {
    inPausa = !inPausa; pausa.setAttribute('aria-pressed', String(inPausa));
    pausa.setAttribute('aria-label', inPausa ? 'Riprendi il pendolo' : 'Ferma il pendolo'); pausa.title = pausa.getAttribute('aria-label');
    if (inPausa) completa(); else if (Math.abs(om) < 0.05) om = 0.4;
  });
  new IntersectionObserver(([v]) => { visibile = v.isIntersecting; ultimo = 0; }).observe(radice);
  addEventListener('resize', misura);
  radice.classList.add('vivo');

  // mappa: Google Maps si carica solo su richiesta
  const bott = document.querySelector('.mappa-carica');
  if (bott) {
    bott.hidden = false;
    bott.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = 'https://www.google.com/maps?q=Via%20Bologna%202%2C%2071048%20Stornarella%20FG&output=embed';
      f.title = 'Mappa: Via Bologna 2, Stornarella (FG)'; f.loading = 'lazy'; f.referrerPolicy = 'strict-origin-when-cross-origin';
      document.getElementById('mappa').append(f);
    });
  }

  const iniziale = vistaDi(location.hash.slice(1)) || 'chi-siamo';
  mostra(iniziale, false);
  if (location.hash && !blocchi[location.hash.slice(1)]) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
  misura(); disegna(); requestAnimationFrame(ciclo);
  setTimeout(() => { if (!inPausa && !trascina && Math.abs(om) < 0.01) om = -Math.sqrt(2 * energia(AMPIEZZA)) * 0.85; }, 1000); // dopo un secondo parte da solo
})();

// Anteprime dei portali: tre schede per finestra, con frecce da tastiera
document.querySelectorAll('.finestra').forEach((f) => {
  const tab = [...f.querySelectorAll('[role="tab"]')];
  const scegli = (t, fuoco) => {
    tab.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    if (fuoco) t.focus();
  };
  tab.forEach((t, i) => {
    t.addEventListener('click', () => scegli(t));
    t.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
      e.preventDefault(); scegli(tab[(i + d + tab.length) % tab.length], true);
    });
  });
  scegli(tab[0]);
});

// Modulo contatti: prepara il messaggio e lo apre in WhatsApp o nella posta. Nulla passa da questo sito.
(() => {
  const f = document.getElementById('modulo');
  if (!f) return;
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(f), msg = f.elements.messaggio;
    msg.setCustomValidity(String(d.get('messaggio') || '').trim() ? '' : 'Scrivi due righe sul tuo bisogno.');
    if (!msg.reportValidity()) return;
    const nome = String(d.get('nome') || '').trim(), email = String(d.get('email') || '').trim(), arg = d.get('argomento');
    const testo = `Buongiorno${nome ? `, sono ${nome}` : ''}.\nArgomento: ${arg}\n\n${String(d.get('messaggio')).trim()}${email ? `\n\nLa mia email: ${email}` : ''}`;
    if (e.submitter?.value === 'email') location.href = `mailto:francesco@studioagostinelli.it?subject=${encodeURIComponent('Richiesta dal sito: ' + arg)}&body=${encodeURIComponent(testo)}`;
    else open(`https://wa.me/393298767802?text=${encodeURIComponent(testo)}`, '_blank', 'noopener,noreferrer');
  });
  f.elements.messaggio.addEventListener('input', (e) => e.target.setCustomValidity(''));
})();
