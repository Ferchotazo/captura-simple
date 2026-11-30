(() => {
  if (document.getElementById('__zonaCap')) return;
  const capa = document.createElement('div');
  capa.id = '__zonaCap';
  capa.style.cssText = 'position:fixed;inset:0;z-index:2147483647;cursor:crosshair;background:rgba(0,0,0,.25);';
  const caja = document.createElement('div');
  caja.style.cssText = 'position:fixed;border:2px solid #fff;box-shadow:0 0 0 9999px rgba(0,0,0,.35);display:none;pointer-events:none;';
  const ayuda = document.createElement('div');
  ayuda.textContent = 'Arrastrá para elegir la zona · Esc para cancelar';
  ayuda.style.cssText = 'position:fixed;top:14px;left:50%;transform:translateX(-50%);background:#1d1f27;color:#fff;font:13px system-ui;padding:8px 12px;border-radius:8px;pointer-events:none;';
  capa.append(caja, ayuda); document.documentElement.appendChild(capa);
  let x0, y0, r = null;
  const fin = () => { capa.remove(); document.removeEventListener('keydown', esc, true); };
  const esc = (e) => { if (e.key === 'Escape') fin(); };
  document.addEventListener('keydown', esc, true);
  capa.onmousedown = (e) => { x0 = e.clientX; y0 = e.clientY; caja.style.display = 'block'; capa.style.background = 'transparent'; ayuda.remove(); };
  capa.onmousemove = (e) => {
    if (x0 == null) return;
    r = { x: Math.min(x0, e.clientX), y: Math.min(y0, e.clientY), w: Math.abs(e.clientX - x0), h: Math.abs(e.clientY - y0) };
    Object.assign(caja.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
  };
  capa.onmouseup = () => {
    fin();
    if (r && r.w > 5 && r.h > 5) chrome.runtime.sendMessage({ tipo: 'zona', rect: { ...r, dpr: devicePixelRatio } });
  };
})();
