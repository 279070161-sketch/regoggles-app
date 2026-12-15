import { element, loadIonic } from './studio-ionic.js';

let installed = false;

export async function installIonicSettings(icon) {
  if (installed) return;
  installed = true;

  await loadIonic(new URL('./studio-ionic-settings.css', import.meta.url));

  const settingsScreen = document.querySelector('.device-settings-screen');
  const otaScreen = document.querySelector('.ota-screen');

  if (settingsScreen) {
    // Replace back chevron with Phosphor arrow-left
    settingsScreen.querySelector('[data-action="close-device-settings"]')?.replaceChildren(icon('arrow-left'));

    // Replace broken front cutout with clean studio oblique render
    const cardImg = settingsScreen.querySelector('.settings-device-card img');
    if (cardImg) cardImg.src = 'assets/regoggles-oblique.png';

    // Enhance main menu rows with Phosphor icons & carets
    const rowIcons = [
      ['[data-settings-panel-target="info"]', 'info'],
      ['[data-settings-panel-target="wifi"]', 'wifi-high'],
      ['[data-settings-panel-target="capture"]', 'video-camera'],
      ['[data-action="show-capture-parameters"]', 'sliders-horizontal'],
      ['[data-action="show-ota"]', 'upload-simple'],
    ];

    for (const [selector, glyph] of rowIcons) {
      const btn = settingsScreen.querySelector(`[data-settings-menu] ${selector}`);
      if (!btn || btn.querySelector('.settings-row-icon')) continue;
      const badge = element('span', { class: 'settings-row-icon' });
      badge.append(icon(glyph));
      btn.prepend(badge);
      btn.querySelector(':scope > i')?.replaceChildren(icon('caret-right'));

      if (selector.includes('show-ota')) {
        const updateTag = element('span', { class: 'studio-ota-badge' });
        updateTag.textContent = 'v1.1.0';
        btn.querySelector(':scope > i')?.before(updateTag);
      }
    }

    // Rename row caret
    settingsScreen.querySelector('[data-action="rename-device"] > i')?.replaceChildren(icon('caret-right'));

    // Wi-Fi preference icons & standard Radio circle indicator
    const apBtn = settingsScreen.querySelector('[data-wifi-preference="ap"]');
    const staBtn = settingsScreen.querySelector('[data-wifi-preference="sta"]');
    apBtn?.querySelector('svg')?.replaceWith(icon('wifi-high'));
    staBtn?.querySelector('svg')?.replaceWith(icon('hard-drive'));
    for (const btn of settingsScreen.querySelectorAll('.wifi-preference-options button')) {
      btn.querySelector(':scope > i')?.replaceChildren();
    }

    // Keep capture options directly visible & use unified Phosphor check indicator
    const captureDropdown = settingsScreen.querySelector('.capture-dropdown');
    if (captureDropdown) {
      captureDropdown.open = true;
      captureDropdown.querySelector('summary')?.addEventListener('click', e => e.preventDefault());
      for (const label of captureDropdown.querySelectorAll('.capture-dropdown-options label')) {
        const input = label.querySelector('input[type="checkbox"]');
        if (!input || label.querySelector('.studio-check-circle')) continue;
        const box = element('span', { class: 'studio-check-circle', 'aria-hidden': 'true' });
        box.append(icon('check'));
        input.after(box);
      }
    }

    // Upgrade 2-option native <select> dropdowns in Camera Parameters into one unified grouped list
    const cameraForm = settingsScreen.querySelector('.app-camera-form');
    if (cameraForm && !cameraForm.querySelector('.studio-cam-list')) {
      const listCard = element('div', { class: 'studio-cam-list' });
      const labels = [...cameraForm.querySelectorAll(':scope > label')];
      for (const label of labels) {
        const select = label.querySelector('select');
        if (!select) continue;
        const segment = element('div', { class: 'studio-cam-segment', role: 'radiogroup' });
        const buttons = [];
        for (const opt of select.options) {
          const btn = element('button', { type: 'button', role: 'radio' });
          btn.textContent = opt.textContent.replace(/\s*×\s*/g, '×');
          btn.dataset.value = opt.value;
          btn.addEventListener('click', () => {
            select.value = opt.value;
            select.dispatchEvent(new Event('change', { bubbles: true }));
            syncSegment();
          });
          buttons.push(btn);
          segment.append(btn);
        }
        const syncSegment = () => {
          buttons.forEach(b => {
            const active = b.dataset.value === select.value;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-checked', String(active));
          });
        };
        select.addEventListener('change', syncSegment);
        syncSegment();
        select.hidden = true;
        select.after(segment);
        listCard.append(label);
      }
      cameraForm.prepend(listCard);
    }

    settingsScreen.classList.add('studio-ionic', 'studio-settings');
  }

  if (otaScreen) {
    otaScreen.querySelector('[data-action="close-ota"]')?.replaceChildren(icon('arrow-left'));

    const heroIcon = otaScreen.querySelector('.ota-version-icon');
    if (heroIcon) heroIcon.replaceChildren(icon('upload-simple'));

    const heroTag = otaScreen.querySelector('.ota-hero > small');
    if (heroTag) heroTag.textContent = '发现新版本';

    for (const ready of otaScreen.querySelectorAll('.ota-checks > span.is-ready > i')) {
      ready.replaceChildren(icon('check'));
    }

    otaScreen.classList.add('studio-ionic', 'studio-ota');
  }
}

