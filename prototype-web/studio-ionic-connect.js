import { loadIonic } from './studio-ionic.js';

let installed = false;

export async function installIonicConnect(icon) {
  if (installed) return;
  installed = true;

  await loadIonic(new URL('./studio-ionic-connect.css', import.meta.url));
  const sheet = document.querySelector('#connect-sheet');
  if (!sheet) return;

  // Keep the product render in the animated radar and connection states.
  for (const img of sheet.querySelectorAll('img[src*="regoggles_front"]')) {
    if (img.closest('.prep-product')) {
      img.src = 'assets/scenes/pair.webp';
      img.alt = '手机与 reGoggles 眼镜配对';
    } else {
      img.src = 'assets/regoggles-oblique.png';
    }
  }

  // Build layered precision radar inside .scan-rings
  const scanRings = sheet.querySelector('.scan-rings');
  if (scanRings && !scanRings.querySelector('.studio-radar-sweep')) {
    const radarMarkup = document.createElement('div');
    radarMarkup.className = 'studio-radar-layers';
    radarMarkup.setAttribute('aria-hidden', 'true');
    radarMarkup.innerHTML =
      '<span class="studio-radar-grid"></span>' +
      '<span class="studio-radar-sweep"></span>';
    scanRings.prepend(radarMarkup);
  }

  // Add Phosphor bluetooth icon to Start Scan CTA
  const startBtn = sheet.querySelector('[data-action="start-scan"]');
  if (startBtn) {
    startBtn.replaceChildren(icon('bluetooth'), document.createTextNode('开始扫描'));
  }

  // Upgrade empty / permission / success state symbols with Phosphor icons
  const emptySym = sheet.querySelector('[data-connect-step="empty"] .state-symbol');
  if (emptySym) emptySym.replaceChildren(icon('bluetooth'));

  const permSym = sheet.querySelector('[data-connect-step="permission"] .state-symbol');
  if (permSym) permSym.replaceChildren(icon('shield-check'));

  const successMark = sheet.querySelector('[data-connect-step="success"] .success-mark');
  if (successMark) successMark.replaceChildren(icon('check'));

  for (const closeBtn of sheet.querySelectorAll('[data-action="close-sheet"].icon-button')) {
    closeBtn.setAttribute('aria-label', '关闭蓝牙连接');
  }

  sheet.classList.add('studio-connect-sheet');
}

