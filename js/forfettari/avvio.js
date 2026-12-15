// Portale forfettari dentro la sezione Forfettari: ogni parte vive nel suo shadow DOM,
// con gli stili del portale, senza toccare quelli del sito (e viceversa).
const V = '?v=7';
for (const host of document.querySelectorAll('.portale-f[data-parte]')) {
  const tpl = document.querySelector(`template[data-parte="${host.dataset.parte}"]`);
  if (!tpl || host.shadowRoot) continue;
  const r = host.attachShadow({ mode: 'open' });
  const css = document.createElement('link'); css.rel = 'stylesheet';
  css.href = `css/forfettari-${host.dataset.parte === 'simulatore' ? 'sim' : 'home'}.css${V}`;
  r.append(css, tpl.content.cloneNode(true));
}
if (document.getElementById('f-simulatore')?.shadowRoot) await import('./simulatore.js' + V);
