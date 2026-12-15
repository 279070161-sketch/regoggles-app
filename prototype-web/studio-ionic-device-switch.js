import { loadIonic } from './studio-ionic.js';

let installed = false;

export async function installIonicDeviceSwitch(icon) {
  if (installed) return;
  installed = true;

  await loadIonic(new URL('./studio-ionic-device-switch.css', import.meta.url));
  const sheet = document.querySelector('#device-switch-sheet');
  if (!sheet) return;

  // Replace broken front cutout thumbnails with clean studio oblique render
  for (const img of sheet.querySelectorAll('.bound-device-image img')) {
    img.src = 'assets/regoggles-oblique.png';
  }

  // Upgrade Add Device button with Phosphor bluetooth icon
  const addBtn = sheet.querySelector('.add-bound-device');
  if (addBtn) {
    addBtn.replaceChildren(icon('bluetooth'), document.createTextNode('添加新设备'));
  }

  const closeBtn = sheet.querySelector('[data-action="close-sheet"]');
  if (closeBtn) closeBtn.setAttribute('aria-label', '关闭切换设备');

  sheet.classList.add('studio-device-switch');
}
