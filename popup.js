document.querySelectorAll('[data-c]').forEach(b => b.onclick = async () => {
  if (b.dataset.c === 'entera') document.getElementById('estado').textContent = 'Sacando la página entera, esperá un toque…';
  await chrome.runtime.sendMessage({ tipo: 'hacer', cual: b.dataset.c });
  if (b.dataset.c !== 'entera') window.close();
});
