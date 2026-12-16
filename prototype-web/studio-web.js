function loadWebStyle() {
  return new Promise((resolve, reject) => {
    const href = new URL('./studio-web.css?v=2', import.meta.url).href;
    if (document.querySelector(`link[href="${href}"]`)) {
      resolve();
      return;
    }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.addEventListener('load', resolve, { once: true });
    link.addEventListener('error', reject, { once: true });
    document.head.append(link);
  });
}

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}

function createThermometerSvg() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'studio-web-thermo-svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML =
    '<path class="thermo-track" d="M12 2.5A3 3 0 0 0 9 5.5v7.65a5.25 5.25 0 1 0 6 0V5.5a3 3 0 0 0-3-3Z"/>' +
    '<rect class="thermo-fill" x="10.4" y="8.2" width="3.2" height="8" rx="1.6"/>' +
    '<circle class="thermo-fill" cx="12" cy="17.3" r="3.4"/>';
  return svg;
}

export async function installStudioWeb(options) {
  await loadWebStyle();

  const webColumn = document.querySelector('#web-preview');
  const shell = webColumn?.querySelector('.web-browser-shell');
  const drawer = webColumn?.querySelector('[data-device-drawer]');
  if (!webColumn || !shell || !drawer) return;

  // Activate PC Studio layout and unlock workspace by default
  document.body.classList.add('studio-pc');
  webColumn.hidden = false;
  shell.classList.remove('is-entry-locked');
  drawer.classList.remove('is-access-locked');
  document.querySelector('.web-device-access-layer')?.setAttribute('hidden', '');

  // Clean brand subtitle (Chinese default; translates via app-i18n.js in English mode)
  const brandSub = shell.querySelector('.web-brand small');
  if (brandSub) brandSub.textContent = 'Web 控制台';

  // Replace broken regoggles_front.png with regoggles-oblique.png across Web Console
  for (const img of shell.querySelectorAll('img[src*="regoggles_front.png"]')) {
    img.setAttribute('src', 'assets/regoggles-oblique.png');
  }

  // Inject clean device title above tabs & keep it synced with sidebar selection
  const headWrap = drawer.querySelector('.drawer-head-tabs > div');
  const titleTabs = drawer.querySelector('.drawer-title-tabs');
  if (headWrap && titleTabs && !headWrap.querySelector('.studio-web-device-banner')) {
    const banner = el('div', { class: 'studio-web-device-banner' });
    const deviceTitle = el('h2', {}, 'reGoggles-A1B2');
    banner.append(deviceTitle);
    titleTabs.before(banner);

    const syncBanner = () => {
      const active = shell.querySelector('.web-side-device.is-active');
      if (!active) return;
      deviceTitle.textContent = active.dataset.deviceName || 'reGoggles-A1B2';
    };
    syncBanner();
    shell.querySelector('.web-sidebar-devices')?.addEventListener('click', () => queueMicrotask(syncBanner));
  }

  // Page 1: Device Status visual — group floating module nodes into a tidy bottom bar + mount interactive 3D goggles
  const statusVisual = drawer.querySelector('.web-status-visual');
  if (statusVisual && !statusVisual.querySelector('.studio-web-node-bar')) {
    const nodes = [...statusVisual.querySelectorAll('.web-status-node')];
    const bar = el('div', { class: 'studio-web-node-bar' });
    bar.append(...nodes);
    statusVisual.append(bar);

    const isCardEmbed = options.get('embed') === 'card';
    const isStatusView = (options.get('webTab') === 'status')
      || (!options.get('webTab') && !options.get('webSetting') && !options.get('webState') && !options.get('webDialog'));
    if (!isCardEmbed || isStatusView) {
      const stage3d = el('div', { class: 'studio-web-3d-stage' });
      statusVisual.prepend(stage3d);
      import('./studio-goggles-3d.js')
        .then(({ mountGoggles3D }) => {
          mountGoggles3D(stage3d, {
            preset: 'pc',
            interactive: !isCardEmbed,
            onReady: () => statusVisual.classList.add('has-3d'),
          });
        })
        .catch(err => console.warn('PC 3D 模型加载失败:', err));
    }
  }

  // Page 1: Device Status metrics — rebuild into clean Studio precision metric cards
  const metrics = drawer.querySelector('.web-status-metrics');
  if (metrics && !metrics.querySelector('.studio-web-metric-card')) {
    const linkValue = metrics.querySelector('[data-web-status-link]')?.textContent?.trim() || 'USB RNDIS';

    const storageCard = el('div', { class: 'studio-web-metric-card' });
    const storageReading = el('div', { class: 'studio-web-metric-reading' });
    storageReading.append(el('span', { class: 'studio-web-metric-value' }, '67%'), el('span', { class: 'studio-web-ring', 'aria-hidden': 'true' }));
    storageCard.append(
      el('span', { class: 'studio-web-metric-label' }, 'eMMC'),
      storageReading,
      el('span', { class: 'studio-web-metric-caption' }, '42.8 / 64 GB'),
    );

    const tempCard = el('div', { class: 'studio-web-metric-card' });
    const tempReading = el('div', { class: 'studio-web-metric-reading' });
    tempReading.append(el('span', { class: 'studio-web-metric-value' }, '41°'), createThermometerSvg());
    tempCard.append(
      el('span', { class: 'studio-web-metric-label' }, '设备温度'),
      tempReading,
      el('span', { class: 'studio-web-metric-caption' }, '状态正常'),
    );

    const linkCard = el('div', { class: 'studio-web-metric-card' });
    const linkReading = el('div', { class: 'studio-web-metric-reading' });
    const bars = el('span', { class: 'studio-web-signal-bars', 'aria-hidden': 'true' });
    bars.append(el('b'), el('b'), el('b'), el('b'));
    const linkValEl = el('span', { class: 'studio-web-metric-value is-text', 'data-web-status-link': '' }, linkValue);
    linkReading.append(linkValEl, bars);
    linkCard.append(
      el('span', { class: 'studio-web-metric-label' }, '连接模式'),
      linkReading,
      el('span', { class: 'studio-web-metric-caption' }, '192.168.42.1 · USB'),
    );

    metrics.replaceChildren(storageCard, tempCard, linkCard);
  }

  // Page 2: PC Live Preview — add 4-mode orientation switcher, camera params shortcut, live HUD, and fullscreen toggle
  const previewPane = drawer.querySelector('[data-drawer-pane="preview"]');
  if (previewPane && !previewPane.querySelector('.studio-web-preview-toolbar')) {
    const camTabs = previewPane.querySelector('.drawer-camera-tabs');
    const previewStage = previewPane.querySelector('[data-camera-preview]');
    if (camTabs && previewStage) {
      const makeIconSvg = (name, fallbackPath) => {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 256 256');
        svg.setAttribute('class', 'studio-icon');
        svg.setAttribute('aria-hidden', 'true');
        svg.innerHTML = (typeof studioIcons !== 'undefined' && studioIcons[name]) ? studioIcons[name] : fallbackPath;
        return svg;
      };

      const toolbar = el('div', { class: 'studio-web-preview-toolbar' });
      const rightGroup = el('div', { class: 'studio-web-preview-right' });
      const orientBar = el('div', {
        class: 'studio-web-orient-tabs',
        role: 'radiogroup',
        'aria-label': '画面方向',
      });
      previewStage.dataset.orientation = 'normal';
      [
        ['normal', '正常'],
        ['mirror', '镜像'],
        ['flip', '翻转'],
        ['rotate180', '180° 翻转'],
      ].forEach(([key, label]) => {
        const btn = el('button', {
          type: 'button',
          role: 'radio',
          'data-orient': key,
          'aria-checked': String(key === 'normal'),
          class: key === 'normal' ? 'is-active' : '',
        }, label);
        btn.addEventListener('click', () => {
          previewStage.dataset.orientation = key;
          for (const b of orientBar.children) {
            const on = b.dataset.orient === key;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-checked', String(on));
          }
        });
        orientBar.append(btn);
      });

      const paramsBtn = el('button', {
        type: 'button',
        class: 'studio-web-preview-params',
        'aria-label': '拍摄参数',
      });
      paramsBtn.append(
        makeIconSvg('sliders-horizontal', '<path d="M40,88H73a32,32,0,0,0,62,0h81a8,8,0,0,0,0-16H135a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16Z"/>'),
        el('span', {}, '拍摄参数'),
      );
      paramsBtn.addEventListener('click', () => {
        const activeEntry = shell.querySelector('.web-device-entry:has(.web-side-device.is-active)') || shell.querySelector('.web-device-entry');
        const camItem = activeEntry?.querySelector('[data-device-menu-target="camera"]');
        if (camItem) {
          camItem.click();
          document.querySelector('.web-device-access-layer')?.setAttribute('hidden', '');
        }
      });

      rightGroup.append(orientBar, paramsBtn);
      camTabs.before(toolbar);
      toolbar.append(camTabs, rightGroup);

      // Bottom-left live stream telemetry HUD (matching Mobile Live Preview)
      const streamHud = el('div', { class: 'studio-web-stream-hud' });
      const hudSpec = el('span', { 'data-web-stream-spec': '' }, '1920×1080 · 30fps');
      const hudLatency = el('b', {}, '18 ms · USB');
      streamHud.append(el('i', { 'aria-hidden': 'true' }), hudSpec, hudLatency);
      previewStage.append(streamHud);

      const syncStreamHud = () => {
        const activeTab = camTabs.querySelector('button.is-active')?.dataset.cameraTab || 'Camera 1';
        if (activeTab === '双目') {
          hudSpec.textContent = '双路 360p · 30fps';
        } else if (activeTab === 'Camera 2') {
          hudSpec.textContent = '1280×720 · 30fps';
        } else {
          hudSpec.textContent = '1920×1080 · 30fps';
        }
      };
      camTabs.addEventListener('click', () => queueMicrotask(syncStreamHud));
      syncStreamHud();

      // Bottom-right fullscreen button
      const fsBtn = el('button', {
        type: 'button',
        class: 'studio-web-fullscreen-btn',
        'aria-pressed': 'false',
        'aria-label': '全屏',
      });
      const syncFsBtn = (expanded) => {
        fsBtn.setAttribute('aria-pressed', String(expanded));
        fsBtn.replaceChildren(
          makeIconSvg(expanded ? 'corners-in' : 'corners-out', ''),
          el('span', {}, expanded ? '退出全屏' : '全屏'),
        );
      };
      syncFsBtn(false);
      fsBtn.addEventListener('click', () => {
        const expanded = previewPane.classList.toggle('is-fullscreen');
        syncFsBtn(expanded);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && previewPane.classList.contains('is-fullscreen')) {
          previewPane.classList.remove('is-fullscreen');
          syncFsBtn(false);
        }
      });
      previewStage.append(fsBtn);
    }
  }

  // Optimize PC Firmware Update: rich "update available (v1.1.0)" layout with release notes & pre-update checks
  const firmwarePanel = drawer.querySelector('[data-setting-panel="firmware"]');
  if (firmwarePanel && !firmwarePanel.querySelector('.studio-web-ota-hero')) {
    const viewBtn = firmwarePanel.querySelector('[data-firmware-view]');
    if (viewBtn) viewBtn.hidden = true;
    const release = firmwarePanel.querySelector('[data-firmware-release]');
    const startBtn = firmwarePanel.querySelector('[data-firmware-start]');
    const statusBox = firmwarePanel.querySelector('[data-firmware-status]');
    const introP = firmwarePanel.querySelector(':scope > p');
    if (introP) introP.hidden = true;
    if (release) release.hidden = true;

    const makeCheckIcon = () => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 256 256');
      svg.setAttribute('class', 'studio-icon');
      svg.innerHTML = typeof studioIcons !== 'undefined' && studioIcons.check
        ? studioIcons.check
        : '<path d="M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z"/>';
      return svg;
    };
    const makeUploadIcon = () => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 256 256');
      svg.setAttribute('class', 'studio-icon');
      svg.innerHTML = typeof studioIcons !== 'undefined' && studioIcons['upload-simple']
        ? studioIcons['upload-simple']
        : '<path d="M224,152v56a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V152a8,8,0,0,1,16,0v56H208V152a8,8,0,0,1,16,0ZM93.66,85.66,120,59.31V152a8,8,0,0,0,16,0V59.31l26.34,26.35a8,8,0,0,0,11.32-11.32l-40-40a8,8,0,0,0-11.32,0l-40,40A8,8,0,0,0,93.66,85.66Z"/>';
      return svg;
    };

    const makeModSvg = (paths) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('class', 'studio-web-ota-mod-svg');
      svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = paths;
      return svg;
    };

    const hero = el('section', { class: 'studio-web-ota-hero' });
    const heroLeft = el('div', { class: 'studio-web-ota-hero-left' });
    const badge = el('span', { class: 'studio-web-ota-icon', 'aria-hidden': 'true' });
    badge.append(makeUploadIcon());
    const heroText = el('div', { class: 'studio-web-ota-hero-text' });
    const titleRow = el('div', { class: 'studio-web-ota-title-row' });
    titleRow.append(el('strong', {}, 'v1.1.0'), el('span', { class: 'studio-web-ota-pill' }, '发现新版本'));
    heroText.append(
      titleRow,
      el('p', {}, '当前版本 v1.0.0 · 128 MB · 发布于 2026-11-12 · 主板从云端升级，协处理器固件随主板包下发。'),
    );
    heroLeft.append(badge, heroText);
    hero.append(heroLeft);

    const checks = el('section', { class: 'studio-web-ota-card' });
    checks.append(el('h3', {}, '更新前检查'));
    const checkList = el('div', { class: 'studio-web-ota-checks' });
    [
      ['USB 连接', 'USB RNDIS · 已就绪'],
      ['可用存储', '21.2 GB · 空间充足'],
    ].forEach(([label, detail]) => {
      const row = el('div', { class: 'studio-web-ota-check-row' });
      const dot = el('i', { 'aria-hidden': 'true' });
      dot.append(makeCheckIcon());
      row.append(dot, el('strong', {}, label), el('span', {}, detail));
      checkList.append(row);
    });
    checks.append(checkList);

    // Module Card 1: Mainboard
    const mainCard = el('section', { class: 'studio-web-ota-card studio-web-ota-module' });
    const mainHead = el('div', { class: 'studio-web-ota-mod-head' });
    const mainTitle = el('div', { class: 'studio-web-ota-mod-title' });
    const mainIcon = el('span', { class: 'studio-web-ota-mod-icon', 'aria-hidden': 'true' });
    mainIcon.append(makeModSvg('<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="16.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><path d="M7 9.5h5M7 14.5h3.5"/>'));
    mainTitle.append(mainIcon, el('strong', {}, '主板'));
    const mainCheck = el('button', { type: 'button', class: 'studio-web-ota-mod-link' }, '检查云端更新');
    mainHead.append(mainTitle, mainCheck);
    const ul = el('ul', { class: 'studio-web-ota-notes' });
    [
      '提升 Camera 2 双目预览稳定性',
      '优化 Wi‑Fi AP 连接和大文件传输',
      '修复部分情况下录制停止失败的问题',
    ].forEach(item => ul.append(el('li', {}, item)));
    const mainActions = el('div', { class: 'studio-web-ota-mod-actions' });
    const mainLocalBtn = el('button', { type: 'button', class: 'studio-web-ota-secondary' }, '选择主板 .swu');
    mainActions.append(mainLocalBtn);
    if (startBtn) {
      startBtn.textContent = '开始更新';
      mainActions.append(startBtn);
    }
    mainCard.append(mainHead, ul, mainActions);

    // Module Card 2: Coprocessor
    const coCard = el('section', { class: 'studio-web-ota-card studio-web-ota-module' });
    const coHead = el('div', { class: 'studio-web-ota-mod-head' });
    const coTitle = el('div', { class: 'studio-web-ota-mod-title' });
    const coIcon = el('span', { class: 'studio-web-ota-mod-icon', 'aria-hidden': 'true' });
    coIcon.append(makeModSvg('<rect x="6" y="4" width="12" height="16" rx="2.5"/><path d="M9.5 16.5h5M9.5 8h5"/>'));
    coTitle.append(coIcon, el('strong', {}, '协处理器'));
    coHead.append(coTitle, el('span', { class: 'studio-web-ota-mod-ver' }, '当前 v2.2.0'));
    const coDesc = el('p', { class: 'studio-web-ota-mod-desc' }, '协处理器不走云端：主板包里带了就用设备包列表里的固件直接安装。');
    const coActions = el('div', { class: 'studio-web-ota-mod-actions' });
    const coLocalBtn = el('button', { type: 'button', class: 'studio-web-ota-secondary' }, '选择协处理器 .bin');
    const coUpdateBtn = el('button', { type: 'button', class: 'web-primary' }, '开始更新');
    if (startBtn) coUpdateBtn.addEventListener('click', () => startBtn.click());
    coActions.append(coLocalBtn, coUpdateBtn);
    coCard.append(coHead, coDesc, coActions);

    const warn = el('p', { class: 'studio-web-ota-warn' }, '更新过程中请保持 USB 连接且不要关闭眼镜，安装完成后设备将自动重启。');

    if (statusBox) {
      statusBox.before(hero, checks);
      statusBox.after(mainCard, coCard, warn);
    } else {
      firmwarePanel.append(hero, checks, mainCard, coCard, warn);
    }
  }

  // Keep PC file-detail download icon cleanly placed at top-right of .drawer-file-detail-head (no floating overlay)
  const fileDetail = drawer.querySelector('[data-drawer-file-detail]');
  if (fileDetail) {
    const syncDetailDownload = () => {
      const head = fileDetail.querySelector('.drawer-file-detail-head');
      const dl = fileDetail.querySelector('[data-download-drawer-file]');
      if (!head || !dl) return;
      if (dl.classList.contains('drawer-download-icon') && dl.parentElement !== head) {
        dl.classList.remove('drawer-download-overlay');
        head.append(dl);
      }
    };
    syncDetailDownload();
    new MutationObserver(syncDetailDownload).observe(fileDetail, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  // Upgrade PC Camera Settings (<select> -> inline pills) & Capture Types (flat open list + Studio checkboxes)
  const detailsPane = drawer.querySelector('[data-drawer-pane="details"]');
  if (detailsPane) {
    const enhanceSettingsForms = () => {
      const forms = detailsPane.querySelectorAll('.web-device-edit-form');
      for (const form of forms) {
        // 1. Flat open Capture Types list with unified 20x20 Studio checkboxes
        const dropdown = form.querySelector('.web-capture-dropdown');
        if (dropdown && !dropdown.dataset.flatEnhanced) {
          dropdown.dataset.flatEnhanced = '1';
          dropdown.open = true;
          dropdown.addEventListener('toggle', () => { if (!dropdown.open) dropdown.open = true; });
          for (const opt of dropdown.querySelectorAll('.web-device-option')) {
            const input = opt.querySelector('input[type="checkbox"]');
            if (!input || opt.querySelector('.studio-web-checkbox')) continue;
            const box = el('span', { class: 'studio-web-checkbox', 'aria-hidden': 'true' });
            const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            svg.setAttribute('viewBox', '0 0 256 256');
            svg.setAttribute('class', 'studio-icon');
            svg.innerHTML = typeof studioIcons !== 'undefined' && studioIcons.check
              ? studioIcons.check
              : '<path d="M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z"/>';
            box.append(svg);
            input.after(box);
          }
        }

        // 2. Inline option pills for Camera Settings
        const selectRows = [...form.querySelectorAll('.web-device-select-row')];
        if (!selectRows.length || form.dataset.pillsEnhanced) continue;
        form.dataset.pillsEnhanced = '1';
        const list = el('div', { class: 'studio-web-camera-list' });
        selectRows[0].before(list);
        for (const row of selectRows) {
          const select = row.querySelector('select');
          if (!select) continue;
          const pills = el('div', { class: 'studio-web-option-pills', role: 'radiogroup' });
          const syncPills = () => {
            for (const btn of pills.children) {
              const active = btn.dataset.value === select.value;
              btn.classList.toggle('is-selected', active);
              btn.setAttribute('aria-checked', String(active));
            }
          };
          for (const opt of select.options) {
            const btn = el('button', { type: 'button', role: 'radio', 'data-value': opt.value }, opt.textContent);
            btn.addEventListener('click', () => {
              select.value = opt.value;
              select.dispatchEvent(new Event('change', { bubbles: true }));
              syncPills();
            });
            pills.append(btn);
          }
          select.addEventListener('change', syncPills);
          syncPills();
          select.hidden = true;
          row.append(pills);
          list.append(row);
        }
      }
    };
    enhanceSettingsForms();
    new MutationObserver(enhanceSettingsForms).observe(detailsPane, { childList: true, subtree: true });
  }

  // Build refined Studio entry-lock stage (shown when webState=locked)
  if (!shell.querySelector('.studio-web-entry-stage')) {
    const stage = el('div', { class: 'studio-web-entry-stage' });
    const card = el('div', { class: 'studio-web-entry-card' });
    const visual = el('div', { class: 'studio-web-entry-visual' });
    visual.append(el('img', { src: 'assets/regoggles-oblique.png', alt: 'reGoggles' }));
    const title = el('h2', {}, 'reGoggles Web 控制台');
    const desc = el('p', {}, '验证当前连接设备的访问密码后，即可查看状态、实时画面并导出文件。');
    const unlockBtn = el('button', { type: 'button' }, '验证设备密码');
    unlockBtn.addEventListener('click', () => shell.querySelector('.web-entry-unlock')?.click());
    card.append(visual, title, desc, unlockBtn);
    stage.append(card);
    shell.append(stage);
  }

  // Optional tab, file detail, device setting & dialog routing for PC design cards
  const webState = options.get('webState');
  if (webState === 'locked') {
    shell.classList.add('is-entry-locked');
    drawer.classList.add('is-access-locked');
  } else if (webState === 'menu') {
    const activeEntry = shell.querySelector('.web-device-entry:has(.web-side-device.is-active)') || shell.querySelector('.web-device-entry');
    activeEntry?.querySelector('.web-device-edit')?.click();
  }

  const webTab = options.get('webTab');
  if (webTab && ['status', 'details', 'preview', 'files', 'terminal'].includes(webTab)) {
    drawer.querySelector(`[data-drawer-tab="${webTab}"]`)?.click();
  }

  if (options.get('webSelect') === '1') {
    drawer.querySelector('[data-web-file-select]')?.click();
    const boxes = [...drawer.querySelectorAll('.web-file-checkbox')];
    boxes.slice(0, 2).forEach(box => box.click());
  }

  const webFile = options.get('webFile');
  if (webFile && ['folder', 'video', 'image', 'audio'].includes(webFile)) {
    drawer.querySelector(`[data-drawer-file="${webFile}"]`)?.click();
  } else if (webFile && ['camera1', 'camera2', 'imu', 'tof', 'timestamps', 'metadata'].includes(webFile)) {
    drawer.querySelector('[data-drawer-file="folder"]')?.click();
    drawer.querySelector(`[data-drawer-folder-file="${webFile}"]`)?.click();
  }

  // Allow clicking PC Camera1/2 (-> Live Preview) and expansion module tags (-> ToF Ranging) in Device Status
  drawer.querySelectorAll('.web-status-modules b').forEach(tag => {
    const label = tag.textContent.trim();
    const isExt = /扩展模组|Extension|ToF/i.test(label);
    const isCam1 = /^Camera\s*1$/i.test(label);
    const isCam2 = /^Camera\s*2$/i.test(label);
    if (!isExt && !isCam1 && !isCam2) return;
    tag.classList.add('is-ext-link');
    tag.setAttribute('role', 'button');
    tag.setAttribute('tabindex', '0');
    tag.title = isExt ? '打开拓展模组设置' : `打开 ${label} 实时预览`;
    if (!tag.querySelector('.studio-web-ext-arrow')) {
      const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      arrow.setAttribute('viewBox', '0 0 256 256');
      arrow.setAttribute('class', 'studio-web-ext-arrow');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.innerHTML = (typeof studioIcons !== 'undefined' && studioIcons['caret-right'])
        ? studioIcons['caret-right']
        : '<path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"/>';
      tag.append(arrow);
    }
    const openTarget = () => {
      if (isExt) {
        const activeEntry = shell.querySelector('.web-device-entry:has(.web-side-device.is-active)') || shell.querySelector('.web-device-entry');
        activeEntry?.querySelector('[data-device-menu-target="tof"]')?.click();
      } else {
        drawer.querySelector('[data-drawer-tab="preview"]')?.click();
        const camTab = isCam2 ? 'Camera 2' : 'Camera 1';
        drawer.querySelector(`[data-camera-tab="${camTab}"]`)?.click();
      }
    };
    tag.addEventListener('click', openTarget);
    tag.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openTarget(); } });
  });

  const webSetting = options.get('webSetting');
  if (webSetting && ['info', 'wifi', 'capture', 'camera', 'tof', 'firmware', 'reset', 'unpair'].includes(webSetting)) {
    const activeEntry = shell.querySelector('.web-device-entry:has(.web-side-device.is-active)') || shell.querySelector('.web-device-entry');
    activeEntry?.querySelector(`[data-device-menu-target="${webSetting}"]`)?.click();
    if (options.get('webDialog') !== 'password') {
      document.querySelector('.web-device-access-layer')?.setAttribute('hidden', '');
    }
    if (webSetting === 'wifi' && options.get('webWifi') === 'sta') {
      drawer.querySelector('[data-wifi-mode="sta"]')?.click();
    }
    if (webSetting === 'capture') {
      const dd = drawer.querySelector('.web-capture-dropdown');
      if (dd) dd.open = true;
    }
    if (webSetting === 'firmware' && options.get('webOta') === 'progress') {
      const status = drawer.querySelector('[data-firmware-status]');
      const bar = drawer.querySelector('[data-firmware-progress]');
      const pct = drawer.querySelector('[data-firmware-percent]');
      if (status) status.hidden = false;
      if (bar) bar.style.width = '64%';
      if (pct) pct.textContent = '64%';
    }
  }

  const webDialog = options.get('webDialog');
  if (webDialog === 'add-device') {
    shell.querySelector('[data-add-web-device]')?.click();
  } else if (webDialog === 'password') {
    const accessLayer = document.querySelector('.web-device-access-layer');
    if (accessLayer) {
      const nameEl = accessLayer.querySelector('[data-access-device]');
      if (nameEl) nameEl.textContent = 'reGoggles-A1B2';
      accessLayer.hidden = false;
    }
  }
}
