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

    // Upgrade Camera Parameters into one unified grouped dropdown list with standard white bottom-sheet picker
    const cameraForm = settingsScreen.querySelector('.app-camera-form');
    if (cameraForm && !cameraForm.querySelector('.studio-cam-list')) {
      const phone = document.querySelector('#phone');
      const scrimEl = document.querySelector('#scrim');
      const paramSheet = element('section', {
        id: 'camera-param-sheet',
        class: 'mini-sheet studio-camera-sheet',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'camera-param-sheet-title',
      });
      paramSheet.hidden = true;
      const handle = element('div', { class: 'sheet-handle' });
      const head = element('header', { class: 'studio-camera-sheet-head' });
      const sheetTitle = element('h3', { id: 'camera-param-sheet-title' });
      const closeBtn = element('button', {
        type: 'button',
        class: 'studio-camera-sheet-close',
        'aria-label': '关闭',
      });
      closeBtn.textContent = '×';
      head.append(sheetTitle, closeBtn);
      const optionList = element('div', { class: 'studio-camera-options', role: 'radiogroup' });
      paramSheet.append(handle, head, optionList);
      if (phone) phone.append(paramSheet);

      const closeParamSheet = () => {
        paramSheet.hidden = true;
        if (scrimEl && phone && ![...phone.querySelectorAll('.bottom-sheet, .mini-sheet')].some(s => !s.hidden)) {
          scrimEl.hidden = true;
        }
      };
      closeBtn.addEventListener('click', closeParamSheet);
      if (scrimEl) scrimEl.addEventListener('click', closeParamSheet);

      const openParamSheet = (titleText, select, syncTrigger) => {
        sheetTitle.textContent = titleText;
        optionList.innerHTML = '';
        for (const opt of select.options) {
          const isSelected = opt.value === select.value;
          const btn = element('button', {
            type: 'button',
            class: isSelected ? 'studio-camera-option is-selected' : 'studio-camera-option',
            role: 'radio',
            'aria-checked': String(isSelected),
          });
          const copy = element('span', { class: 'studio-camera-option-copy' });
          const strong = element('strong');
          strong.textContent = opt.textContent.replace(/\s*×\s*/g, '×');
          copy.append(strong);
          const radio = element('i', { class: 'studio-camera-radio' });
          btn.append(copy, radio);
          btn.addEventListener('click', () => {
            select.value = opt.value;
            select.dispatchEvent(new Event('change', { bubbles: true }));
            syncTrigger();
            closeParamSheet();
          });
          optionList.append(btn);
        }
        paramSheet.hidden = false;
        if (scrimEl) scrimEl.hidden = false;
      };

      const listCard = element('div', { class: 'studio-cam-list' });
      const labels = [...cameraForm.querySelectorAll(':scope > label')];
      for (const label of labels) {
        const select = label.querySelector('select');
        const labelSpan = label.querySelector(':scope > span');
        if (!select) continue;
        const trigger = element('button', {
          type: 'button',
          class: 'studio-cam-dropdown',
          'aria-haspopup': 'dialog',
        });
        const valueEl = element('span', { class: 'studio-cam-dropdown-value' });
        trigger.append(valueEl, icon('caret-down'));
        const syncTrigger = () => {
          const selectedOpt = select.options[select.selectedIndex];
          valueEl.textContent = (selectedOpt ? selectedOpt.textContent : select.value).replace(/\s*×\s*/g, '×');
        };
        select.addEventListener('change', syncTrigger);
        syncTrigger();
        const open = (e) => {
          e.preventDefault();
          openParamSheet(labelSpan ? labelSpan.textContent : '', select, syncTrigger);
        };
        trigger.addEventListener('click', open);
        label.addEventListener('click', (e) => {
          if (e.target.closest('.studio-cam-dropdown')) return;
          open(e);
        });
        select.hidden = true;
        select.after(trigger);
        listCard.append(label);
      }
      cameraForm.prepend(listCard);
      const camTabs = cameraForm.querySelector('.studio-cam-tabs');
      if (camTabs) listCard.before(camTabs);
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

    const otaScroll = otaScreen.querySelector('.ota-scroll');
    const otaHero = otaScreen.querySelector('.ota-hero');
    const otaNotes = otaScreen.querySelector('.ota-notes');
    const otaChecks = otaScreen.querySelector('.ota-checks');
    const otaProgress = otaScreen.querySelector('.ota-progress');
    const otaPrimary = otaScreen.querySelector('.ota-primary');
    const otaLocal = otaScreen.querySelector('.ota-local');
    const otaWarning = otaScreen.querySelector('.ota-warning');

    if (otaScroll && otaHero && !otaScroll.querySelector('.studio-ota-module-card')) {
      const heroHint = element('p', { class: 'studio-ota-hero-hint' });
      heroHint.textContent = '主板从云端升级；协处理器固件随主板包一起下发，眼镜包列表出现即可安装。';
      otaHero.append(heroHint);

      const makeSvg = (paths) => {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('class', 'studio-ota-mod-svg');
        svg.setAttribute('aria-hidden', 'true');
        svg.innerHTML = paths;
        return svg;
      };

      const showOtaToast = (msg) => {
        const t = document.querySelector('#device-toast');
        if (!t) return;
        t.textContent = msg;
        clearTimeout(otaScreen._toastTimer);
        otaScreen._toastTimer = setTimeout(() => { t.textContent = ''; }, 2200);
      };

      // Card 1: Mainboard
      const mainCard = element('section', { class: 'studio-ota-module-card' });
      const mainHead = element('header', { class: 'studio-ota-mod-head' });
      const mainTitleWrap = element('div', { class: 'studio-ota-mod-title' });
      const mainIconBox = element('span', { class: 'studio-ota-mod-icon', 'aria-hidden': 'true' });
      mainIconBox.append(makeSvg('<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="16.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><path d="M7 9.5h5M7 14.5h3.5"/>'));
      const mainName = element('strong');
      mainName.textContent = '主板';
      mainTitleWrap.append(mainIconBox, mainName);
      const checkCloudBtn = element('button', { type: 'button', class: 'studio-ota-mod-link' });
      checkCloudBtn.textContent = '检查云端更新';
      checkCloudBtn.addEventListener('click', () => showOtaToast('已检查云端：主板最新为 v1.1.0'));
      mainHead.append(mainTitleWrap, checkCloudBtn);

      const mainActions = element('div', { class: 'studio-ota-mod-actions' });
      if (otaLocal) {
        otaLocal.textContent = '选择主板 .swu';
        mainActions.append(otaLocal);
      }
      if (otaPrimary) mainActions.append(otaPrimary);

      mainCard.append(mainHead);
      if (otaNotes) {
        otaNotes.classList.add('is-embedded');
        mainCard.append(otaNotes);
      }
      mainCard.append(mainActions);

      // Card 2: Coprocessor
      const coCard = element('section', { class: 'studio-ota-module-card' });
      const coHead = element('header', { class: 'studio-ota-mod-head' });
      const coTitleWrap = element('div', { class: 'studio-ota-mod-title' });
      const coIconBox = element('span', { class: 'studio-ota-mod-icon', 'aria-hidden': 'true' });
      coIconBox.append(makeSvg('<rect x="6" y="4" width="12" height="16" rx="2.5"/><path d="M9.5 16.5h5M9.5 8h5"/>'));
      const coName = element('strong');
      coName.textContent = '协处理器';
      coTitleWrap.append(coIconBox, coName);
      const coVer = element('span', { class: 'studio-ota-mod-version' });
      coVer.textContent = '当前 v2.2.0';
      coHead.append(coTitleWrap, coVer);

      const coDesc = element('p', { class: 'studio-ota-mod-desc' });
      coDesc.textContent = '协处理器不走云端：主板包里带了就用眼镜包列表里的固件直接安装。';
      const coActions = element('div', { class: 'studio-ota-mod-actions' });
      const coLocalBtn = element('button', { type: 'button', class: 'secondary-button ota-local', 'data-action': 'local-firmware' });
      coLocalBtn.textContent = '选择协处理器 .bin';
      const coUpdateBtn = element('button', { type: 'button', class: 'primary-button ota-primary', 'data-action': 'start-ota' });
      coUpdateBtn.textContent = '连接 Wi‑Fi 并更新';
      coActions.append(coLocalBtn, coUpdateBtn);
      coCard.append(coHead, coDesc, coActions);

      // Reorder: Hero -> Checks -> Progress -> Mainboard -> Coprocessor -> Warning
      const ordered = [otaHero, otaChecks, otaProgress, mainCard, coCard, otaWarning].filter(Boolean);
      otaScroll.append(...ordered);
    }

    otaScreen.classList.add('studio-ionic', 'studio-ota');
  }
}

