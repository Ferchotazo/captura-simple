const img = document.getElementById('img');
let nombre = 'captura';
const msg = (t) => { document.getElementById('msg').textContent = t; setTimeout(() => document.getElementById('msg').textContent = '', 2500); };

chrome.runtime.sendMessage({ tipo: 'dame' }).then((c) => {
  if (!c) { document.querySelector('.lienzo').textContent = 'No encontré la captura 😕'; return; }
  img.src = c.dataUrl;
  const d = new Date();
  nombre = `${(c.titulo || 'captura').replace(/[\\/:*?"<>|]/g, '').slice(0, 60)} ${d.toLocaleDateString('es-AR').replace(/\//g, '-')} ${d.getHours()}.${String(d.getMinutes()).padStart(2, '0')}`;
  img.onload = () => document.getElementById('tam').textContent = `${img.naturalWidth} × ${img.naturalHeight}`;
});

function bajar(tipo) {
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0);
  const a = document.createElement('a'); a.href = c.toDataURL(tipo === 'jpg' ? 'image/jpeg' : 'image/png', 0.92); a.download = `${nombre}.${tipo}`; a.click();
}
document.getElementById('png').onclick = () => bajar('png');
document.getElementById('jpg').onclick = () => bajar('jpg');
document.getElementById('copiar').onclick = async () => {
  const blob = await (await fetch(img.src)).blob();
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  msg('¡Copiada! Ya la podés pegar en WhatsApp, Word, etc.');
};
