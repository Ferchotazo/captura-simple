let ultima = null; // la última captura, para mostrarla en la página de vista previa
const espera = (ms) => new Promise(r => setTimeout(r, ms));

async function abrirVista(dataUrl, titulo) {
  ultima = { dataUrl, titulo };
  await chrome.tabs.create({ url: 'captura.html' });
}

async function visible(tab) {
  const url = await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'png' });
  abrirVista(url, tab.title);
}

async function blobABitmap(dataUrl) { return createImageBitmap(await (await fetch(dataUrl)).blob()); }
async function canvasADataUrl(c) { const b = await c.convertToBlob({ type: 'image/png' }); return new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); }); }

async function entera(tab) {
  const run = (func, args = []) => chrome.scripting.executeScript({ target: { tabId: tab.id }, func, args }).then(r => r[0].result);
  const info = await run(() => {
    const el = document.scrollingElement || document.documentElement;
    window.__capY = scrollY;
    return { alto: el.scrollHeight, vista: innerHeight, dpr: devicePixelRatio, ancho: innerWidth };
  });
  const alto = Math.min(info.alto, 20000); // tope para páginas infinitas
  const pasos = Math.ceil(alto / info.vista);
  const canvas = new OffscreenCanvas(Math.round(info.ancho * info.dpr), Math.round(alto * info.dpr));
  const ctx = canvas.getContext('2d');
  for (let i = 0; i < pasos; i++) {
    const y = Math.min(i * info.vista, alto - info.vista);
    await run((y, ocultar) => {
      scrollTo(0, y);
      // después de la primera foto escondo lo fijo (menús que te siguen) para que no se repitan
      if (ocultar) document.querySelectorAll('body *').forEach(e => { const p = getComputedStyle(e).position; if ((p === 'fixed' || p === 'sticky') && !e.dataset.capOculto) { e.dataset.capOculto = e.style.visibility || '-'; e.style.visibility = 'hidden'; } });
    }, [y, i > 0]);
    await espera(550); // Chrome deja sacar como mucho 2 capturas por segundo
    const shot = await blobABitmap(await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'png' }));
    ctx.drawImage(shot, 0, Math.round(y * info.dpr));
  }
  await run(() => {
    document.querySelectorAll('[data-cap-oculto]').forEach(e => { e.style.visibility = e.dataset.capOculto === '-' ? '' : e.dataset.capOculto; delete e.dataset.capOculto; });
    scrollTo(0, window.__capY);
  });
  abrirVista(await canvasADataUrl(canvas), tab.title);
}

async function zona(tab) {
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['zona.js'] });
}

async function recorte(tab, r) {
  await espera(80);
  const img = await blobABitmap(await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'png' }));
  const c = new OffscreenCanvas(Math.round(r.w * r.dpr), Math.round(r.h * r.dpr));
  c.getContext('2d').drawImage(img, r.x * r.dpr, r.y * r.dpr, r.w * r.dpr, r.h * r.dpr, 0, 0, c.width, c.height);
  abrirVista(await canvasADataUrl(c), tab.title);
}

const acciones = { visible, entera, zona };
async function hacer(cual, tab) {
  tab = tab || (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
  try { await acciones[cual](tab); }
  catch (e) { chrome.action.setBadgeText({ tabId: tab.id, text: '✕' }); setTimeout(() => chrome.action.setBadgeText({ tabId: tab.id, text: '' }), 2000); }
}

chrome.commands.onCommand.addListener((cmd, tab) => hacer(cmd, tab));
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m.tipo === 'hacer') { hacer(m.cual); reply(true); }
  if (m.tipo === 'zona') { recorte(sender.tab, m.rect); reply(true); }
  if (m.tipo === 'dame') reply(ultima);
});
