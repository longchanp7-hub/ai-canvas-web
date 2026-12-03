'use strict';
const button = document.getElementById('installWeb');
let promptEvent;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  promptEvent = event;
  button.hidden = false;
});
button.addEventListener('click', async () => {
  if (!promptEvent) return;
  const event = promptEvent;
  promptEvent = undefined;
  button.hidden = true;
  await event.prompt();
});
window.addEventListener('appinstalled', () => { button.hidden = true; });
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
}
