import { loadIonic } from './studio-ionic.js';

let installed = false;

export async function installIonicWifi(icon) {
  if (installed) return;
  installed = true;

  await loadIonic(new URL('./studio-ionic-wifi.css', import.meta.url));
  const sheet = document.querySelector('#wifi-sheet');
  if (!sheet) return;

  // Replace broken cutout with clean studio oblique render
  const apImg = sheet.querySelector('.ap-device-visual img');
  if (apImg) apImg.src = 'assets/regoggles-front-hq.png?v=2';

  // Upgrade mode cards icons & carets
  for (const card of sheet.querySelectorAll('.wifi-mode-card')) {
    card.querySelector('.wifi-mode-icon')?.replaceChildren(icon('wifi-high'));
    card.querySelector(':scope > b')?.replaceChildren(icon('caret-right'));
  }

  // Upgrade back buttons with Phosphor arrow-left
  for (const back of sheet.querySelectorAll('[data-wifi-back].wifi-icon-button')) {
    back.replaceChildren(icon('arrow-left'));
  }

  // Upgrade network list icons & carets
  for (const btn of sheet.querySelectorAll('.network-list button')) {
    btn.querySelector('.network-wifi-icon')?.replaceChildren(icon('wifi-high'));
    const caret = btn.querySelector(':scope > b');
    if (caret && caret.textContent.trim() === '›') {
      caret.replaceChildren(icon('caret-right'));
    }
  }

  // Upgrade pulse icons & success check
  for (const pulse of sheet.querySelectorAll('.wifi-pulse')) {
    pulse.replaceChildren(icon('wifi-high'));
  }
  const successMark = sheet.querySelector('.success-mark');
  if (successMark) successMark.replaceChildren(icon('check'));

  // Upgrade password toggle button from "◉" to Phosphor eye / eye-slash
  const toggle = sheet.querySelector('[data-toggle-password="sta-password"]');
  if (toggle) {
    const syncEye = () => {
      const input = document.querySelector('#sta-password');
      toggle.replaceChildren(icon(input && input.type === 'text' ? 'eye-slash' : 'eye'));
    };
    syncEye();
    new MutationObserver(syncEye).observe(toggle, { attributes: true, attributeFilter: ['aria-label'] });
  }

  sheet.classList.add('studio-wifi-sheet');
}

