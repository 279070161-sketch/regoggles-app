(() => {
  const options = new URLSearchParams(location.search);
  if (options.get('design') !== 'studio') return;

  if (options.get('platform') === 'pc') {
    const isCardEmbed = options.get('embed') === 'card';
    document.body.classList.add('studio', 'studio-pc');
    if (isCardEmbed) document.body.classList.add('studio-card-embed');
    document.title = 'reGoggles · PC Web 控制台设计稿';
    if (options.get('webDialog') !== 'password') {
      try { authorizedWebDevice = 'A1B2'; } catch { /* ignore */ }
    }
    import('./studio-web.js?v=2')
      .then(({ installStudioWeb }) => installStudioWeb(options))
      .catch(err => console.error('PC 端设计稿加载失败:', err))
      .finally(() => {
        requestAnimationFrame(() => requestAnimationFrame(() => {
          document.documentElement.classList.remove('studio-booting', 'studio-embed-boot');
          if (isCardEmbed && window.parent !== window) {
            window.parent.postMessage({ type: 'studio-card-ready', href: location.href }, '*');
          }
        }));
      });
    return;
  }

  document.body.classList.add('studio');
  if (options.get('embed') === 'card') document.body.classList.add('studio-card-embed');
  document.title = '精密硬件 · reGoggles 移动端交互稿';
  wifiConnected = options.get('wifi') !== 'off';
  showScreen('connected');
  document.querySelector('.status-icons').innerHTML = `
    <svg viewBox="0 0 16 16"><path d="M2 13v-2m4 2V8m4 5V5m4 8V2"/></svg>
    <svg viewBox="0 0 16 16"><path d="M1 5a11 11 0 0 1 14 0M3.5 8a7 7 0 0 1 9 0m-6.5 3a3 3 0 0 1 4 0M8 13.5v.2"/></svg>
    <svg class="status-battery" viewBox="0 0 22 16"><rect x="1" y="4" width="17" height="8" rx="2"/><path d="M21 6v4"/><rect x="3.5" y="6" width="12" height="4" rx=".5" fill="currentColor" stroke="none"/></svg>`;

  function create(tag, className, content) {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = content;
    return element;
  }

  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 256 256');
    svg.setAttribute('class', 'studio-icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = studioIcons[name];
    return svg;
  }

  function replaceGraphic(control, name) {
    const graphic = control.querySelector(':scope > svg, :scope > img');
    if (graphic) graphic.replaceWith(icon(name));
    else control.prepend(icon(name));
  }

  const consoleScreen = document.querySelector('.connected-console');
  const consoleContent = create('div', 'studio-console-content', '');
  const deviceOverview = consoleScreen.querySelector('.device-overview');
  const captureSection = consoleScreen.querySelector('.capture-section');
  const previewEntry = consoleScreen.querySelector('.preview-entry');
  consoleContent.append(deviceOverview, captureSection, previewEntry);
  const consoleNav = consoleScreen.querySelector('.bottom-nav');
  consoleScreen.insertBefore(consoleContent, consoleNav);
  const consoleDeviceHeader = consoleScreen.querySelector('.connected-head');
  replaceGraphic(consoleDeviceHeader.querySelector(':scope > .icon-button'), 'gear-six');
  const deviceSwitch = consoleDeviceHeader.querySelector('.device-switch');
  const deviceName = deviceSwitch.querySelector('#active-device-name');
  const statusSource = deviceSwitch.querySelector('#active-device-status');
  const deviceMeta = create('span', 'studio-switch-meta', '');
  const connectionIcon = create('span', 'studio-connection-icon', '');
  const connectionStatus = create('span', 'studio-device-connection', '');
  deviceMeta.append(connectionIcon, connectionStatus);
  deviceName.parentElement.append(deviceMeta);
  deviceSwitch.querySelector(':scope > b').replaceWith(icon('caret-down'));

  const previewButton = previewEntry.querySelector('[data-action="open-live-preview"]');
  const previewInfo = create('span', 'studio-preview-info', '');
  previewInfo.append(create('strong', '', previewEntry.querySelector('h3').textContent),
    create('small', '', 'Camera1 · 720p@30fps'), create('small', '', '连接 Wi-Fi 后查看低延迟画面'));
  const previewAction = create('span', 'studio-preview-action', '打开');
  previewAction.append(icon('caret-right'));
  previewButton.setAttribute('aria-label', '打开实时预览');
  previewButton.replaceChildren(icon('corners-out'), previewInfo, previewAction);
  previewEntry.replaceChildren(previewButton);

  const hud = deviceOverview.querySelector('.device-hud');
  const deviceArt = hud.querySelector('img');
  deviceArt.src = 'assets/console-reference.png';
  deviceArt.alt = 'reGoggles 智能眼镜正面';
  deviceOverview.querySelector('header').classList.add('sr-only');
  const moduleStatus = create('div', 'studio-module-status', '');
  hud.querySelectorAll('.hud-node').forEach(node => {
    const [name] = node.textContent.split('·').map(text => text.trim());
    const isExt = node.classList.contains('node-ext');
    const isCam1 = /^Camera\s*1$/i.test(name);
    const isCam2 = /^Camera\s*2$/i.test(name);
    const isClickable = isExt || isCam1 || isCam2;
    node.className = isClickable ? 'studio-module is-ext' : 'studio-module';
    node.replaceChildren(node.querySelector('i'), create('b', '', name));
    if (isClickable) {
      node.setAttribute('role', 'button');
      node.setAttribute('tabindex', '0');
      node.title = isExt ? '打开拓展模组设置' : `打开 ${name} 实时预览`;
      node.append(icon('caret-right'));
      const openTarget = () => {
        if (isExt) {
          showDeviceSettingsPanel('tof');
          showScreen('device-settings');
        } else {
          const mode = isCam2 ? 'camera2' : 'camera1';
          previewButton.click();
          if (typeof setLivePreviewMode === 'function') setLivePreviewMode(mode);
          const seg = document.querySelector('.ionic-preview-modes');
          if (seg) seg.value = mode;
          document.querySelectorAll('[data-preview-mode]').forEach(b => b.classList.toggle('is-active', b.dataset.previewMode === mode));
        }
      };
      node.addEventListener('click', openTarget);
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openTarget();
        }
      });
    }
    moduleStatus.append(node);
  });
  const modules = create('div', 'studio-modules', '');
  modules.append(create('h4', '', '采集模组'), moduleStatus);
  deviceOverview.append(modules);

  const metrics = deviceOverview.querySelector('.telemetry-grid');
  const storage = metrics.querySelector('.storage-meter');
  const storagePercent = storage.querySelector('.meter-ring b');
  const storageCapacity = storage.querySelector('strong');
  storageCapacity.classList.add('studio-metric-caption');
  const storageRing = create('span', 'studio-storage-ring', '');
  storageRing.style.setProperty('--storage-used', storagePercent.textContent.trim());
  storageRing.setAttribute('aria-hidden', 'true');
  storagePercent.className = 'studio-metric-value';
  const storageReading = create('span', 'studio-metric-reading', '');
  storageReading.append(storagePercent, storageRing);
  const storageCard = create('div', 'studio-metric studio-storage', '');
  storageCard.append(create('span', 'studio-metric-label', storage.querySelector('small').textContent), storageReading, storageCapacity);

  const temperature = metrics.querySelector('.temp-meter');
  const temperatureValue = temperature.querySelector('.thermometer b');
  temperatureValue.className = 'studio-metric-value';
  const temperatureLabel = temperature.querySelector('small');
  temperatureLabel.className = 'studio-metric-label';
  const temperatureReading = create('span', 'studio-metric-reading studio-temperature-reading', '');
  const thermoSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  thermoSvg.setAttribute('viewBox', '0 0 24 24');
  thermoSvg.setAttribute('class', 'studio-thermometer-glyph');
  thermoSvg.setAttribute('aria-hidden', 'true');
  thermoSvg.innerHTML =
    '<path class="thermo-track" d="M16 13.1V4.5a4 4 0 0 0-8 0v8.6a6.4 6.4 0 1 0 8 0Z"/>' +
    '<rect class="thermo-fill" x="10.2" y="7.5" width="3.6" height="10" rx="1.8"/>' +
    '<circle class="thermo-fill" cx="12" cy="17.6" r="3.9"/>';
  temperatureReading.append(temperatureValue, thermoSvg);
  const temperatureStatus = temperature.querySelector('strong');
  temperatureStatus.classList.add('studio-metric-caption');
  const temperatureCard = create('div', 'studio-metric studio-temperature', '');
  temperatureCard.append(temperatureLabel, temperatureReading, temperatureStatus);

  const link = metrics.querySelector('.link-meter');
  const connectionMode = link.querySelector('#device-connection');
  connectionMode.className = 'studio-metric-value';
  const linkLabel = link.querySelector('small');
  linkLabel.className = 'studio-metric-label';
  const signalBars = link.querySelector('.signal-bars');
  signalBars.setAttribute('aria-hidden', 'true');
  const linkReading = create('span', 'studio-metric-reading', '');
  linkReading.append(connectionMode, signalBars);
  const linkCard = create('div', 'studio-metric studio-link', '');
  linkCard.append(linkLabel, linkReading, create('small', 'studio-metric-caption', '信号强度'));
  metrics.className = 'studio-metrics';
  metrics.replaceChildren(storageCard, temperatureCard, linkCard);

  function syncDeviceState() {
    const status = statusSource.textContent;
    const connection = status.split('·')[0].replace(/^(蓝牙|Wi-Fi)\s*|\d+\s*%/g, '').trim();
    connectionStatus.textContent = connection;
    connectionIcon.replaceChildren(icon(connectionMode.textContent === 'Wi-Fi' ? 'wifi-high' : 'bluetooth'));
    deviceSwitch.setAttribute('aria-label', ['切换设备', deviceName.textContent, connection].filter(Boolean).join('，'));
    const network = wifiConnected ? 'Wi-Fi' : 'Wi-Fi 未连接';
    document.querySelector('#preview-device-label').textContent = deviceName.textContent + ' · ' + network;
  }
  new MutationObserver(syncDeviceState).observe(statusSource, {
    childList: true,
    characterData: true,
    subtree: true,
  });

  const captureIcons = ['camera', 'video-camera', 'microphone'];
  const captureHeaderMeta = captureSection.querySelector(':scope > header > small');
  if (captureHeaderMeta) captureHeaderMeta.remove();

  const phone = document.querySelector('#phone');
  const scrimEl = document.querySelector('#scrim');
  const previewSpec = previewInfo.querySelector('small');
  const cameraState = { photo: 'Camera 1', video: 'Camera 1' };

  const cameraSheet = create('section', 'mini-sheet studio-camera-sheet', '');
  cameraSheet.id = 'camera-picker-sheet';
  cameraSheet.setAttribute('role', 'dialog');
  cameraSheet.setAttribute('aria-modal', 'true');
  cameraSheet.setAttribute('aria-labelledby', 'camera-picker-title');
  cameraSheet.hidden = true;

  const handle = create('div', 'sheet-handle', '');
  const sheetHead = create('header', 'studio-camera-sheet-head', '');
  const sheetTitle = create('h3', '', '选择采集镜头');
  sheetTitle.id = 'camera-picker-title';
  const closeBtn = create('button', 'studio-camera-sheet-close', '×');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', '关闭');
  sheetHead.append(sheetTitle, closeBtn);

  const optionList = create('div', 'studio-camera-options', '');
  optionList.setAttribute('role', 'radiogroup');
  optionList.setAttribute('aria-labelledby', 'camera-picker-title');
  cameraSheet.append(handle, sheetHead, optionList);
  phone.append(cameraSheet);

  let activePicker = null;
  const closeCameraSheet = () => {
    cameraSheet.hidden = true;
    if (activePicker?.trigger) activePicker.trigger.setAttribute('aria-expanded', 'false');
    activePicker = null;
    if (scrimEl && ![...phone.querySelectorAll('.bottom-sheet, .mini-sheet')].some(s => !s.hidden)) {
      scrimEl.hidden = true;
    }
  };
  closeBtn.addEventListener('click', closeCameraSheet);
  if (scrimEl) scrimEl.addEventListener('click', closeCameraSheet);

  const cameras = [
    { id: 'Camera 1', desc: '主镜头 · 1920×1080' },
    { id: 'Camera 2', desc: '副镜头 · 1280×720' },
    { id: '双目', desc: 'Camera 1 + Camera 2 同步采集' },
  ];

  const openCameraPicker = (kind, titleText, triggerBtn) => {
    activePicker = { kind, trigger: triggerBtn };
    sheetTitle.textContent = titleText;
    optionList.innerHTML = '';
    const current = cameraState[kind];
    cameras.forEach(({ id, desc }) => {
      const isSelected = id === current;
      const opt = create('button', isSelected ? 'studio-camera-option is-selected' : 'studio-camera-option', '');
      opt.type = 'button';
      opt.setAttribute('role', 'radio');
      opt.setAttribute('aria-checked', String(isSelected));
      const copy = create('span', 'studio-camera-option-copy', '');
      copy.append(create('strong', '', id), create('small', '', desc));
      const radio = create('i', 'studio-camera-radio', '');
      opt.append(copy, radio);
      opt.addEventListener('click', () => {
        cameraState[kind] = id;
        if (kind === 'video' && previewSpec) previewSpec.textContent = id === '双目' ? '双目 · 30fps' : `${id} · 30fps`;
        closeCameraSheet();
        const toast = document.querySelector('#device-toast');
        if (toast) {
          toast.textContent = kind === 'photo' ? `拍照已切换至 ${id}` : `录像已切换至 ${id}`;
          clearTimeout(cameraSheet._toastTimer);
          cameraSheet._toastTimer = setTimeout(() => { toast.textContent = ''; }, 1800);
        }
      });
      optionList.append(opt);
    });
    cameraSheet.hidden = false;
    if (scrimEl) scrimEl.hidden = false;
    triggerBtn.setAttribute('aria-expanded', 'true');
  };

  let firstCamTrigger = null;
  const captureButtons = [...captureSection.querySelectorAll('.capture-grid button')];
  captureButtons.forEach((button, index) => {
    replaceGraphic(button, captureIcons[index]);
    if (index === 0 || index === 1) {
      const kind = index === 0 ? 'photo' : 'video';
      const pickerTitle = index === 0 ? '选择拍照镜头' : '选择录像镜头';
      button.removeAttribute('data-capture');
      button.removeAttribute('data-toggle-capture');
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-expanded', 'false');
      button.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openCameraPicker(kind, pickerTitle, button);
      });
      if (!firstCamTrigger) firstCamTrigger = button;
    }
  });

  if (options.get('sheet') === 'camera-picker' && firstCamTrigger) {
    firstCamTrigger.click();
  }

  const liveScreen = document.querySelector('.live-preview-screen');
  liveScreen.querySelector('.preview-back').replaceChildren(icon('arrow-left'));
  const previewParameters = liveScreen.querySelector('.preview-parameters-icon');
  replaceGraphic(previewParameters, 'sliders-horizontal');
  previewParameters.append(create('span', '', '拍摄参数'));
  replaceGraphic(liveScreen.querySelector('[data-preview-action="photo"]'), 'camera');
  replaceGraphic(liveScreen.querySelector('.wifi-required-icon'), 'wifi-high');
  const fullscreenButton = liveScreen.querySelector('[data-preview-action="fullscreen"]');
  replaceGraphic(fullscreenButton, 'corners-out');
  fullscreenButton.setAttribute('aria-pressed', 'false');
  new MutationObserver(() => {
    const expanded = fullscreenButton.classList.contains('is-active');
    fullscreenButton.setAttribute('aria-pressed', String(expanded));
    fullscreenButton.querySelector('span').textContent = expanded ? '退出全屏' : '全屏';
    replaceGraphic(fullscreenButton, expanded ? 'corners-in' : 'corners-out');
  }).observe(fullscreenButton, { attributes: true, attributeFilter: ['class'] });
  liveScreen.append(consoleNav.cloneNode(true));

  const setNavCurrent = button => button.setAttribute('aria-current', button.classList.contains('is-active') ? 'page' : 'false');
  const navState = new MutationObserver(records => records.forEach(({ target }) => setNavCurrent(target)));
  document.querySelectorAll('.phone .bottom-nav button:not([hidden])').forEach(button => {
    const navIcon = { 'show-console': 'gauge', 'show-files': 'folder-simple', 'show-profile': 'user' }[button.dataset.action];
    if (!navIcon) return;
    const regular = icon(navIcon);
    const filled = icon(navIcon + '-fill');
    regular.classList.add('studio-nav-outline');
    filled.classList.add('studio-nav-fill');
    const symbol = create('span', 'studio-nav-symbol', '');
    symbol.append(regular, filled);
    button.querySelector(':scope > svg').replaceWith(symbol);
    setNavCurrent(button);
    navState.observe(button, { attributes: true, attributeFilter: ['class'] });
  });

  const fileScreen = document.querySelector('.files-screen');
  fileScreen.prepend(create('h1', 'sr-only', '文件管理'));
  const fileScroll = create('div', 'studio-files-scroll', '');
  const filterSection = fileScreen.querySelector('.file-filter-section');
  const locations = filterSection.querySelector('.export-filters');
  locations.classList.add('studio-segmented');
  const types = filterSection.querySelector('.file-filters');
  const libraryHeader = create('header', 'studio-file-library-head', '');
  const libraryTitle = create('h2', '', '文件记录');
  libraryTitle.id = 'studio-file-library-title';
  const fileCount = create('span', 'studio-file-count', '');
  fileCount.setAttribute('aria-live', 'polite');
  libraryHeader.append(libraryTitle, fileCount, filterSection.querySelector('.files-selection-header'));
  const library = create('section', 'studio-file-library', '');
  library.setAttribute('aria-labelledby', libraryTitle.id);
  const fileList = fileScreen.querySelector('#file-list');
  library.append(libraryHeader, types, fileList);
  fileScroll.append(locations, fileScreen.querySelector('.storage-summary'), library);
  filterSection.replaceWith(fileScroll);

  const filterState = new MutationObserver(records => records.forEach(({ target }) => {
    target.setAttribute('aria-pressed', String(target.classList.contains('is-active')));
  }));
  for (const group of [locations, types]) {
    group.setAttribute('role', 'group');
    group.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.classList.contains('is-active')));
      filterState.observe(button, { attributes: true, attributeFilter: ['class'] });
    });
  }
  locations.querySelector('[data-export-filter="pending"]').prepend(icon('hard-drive'));
  locations.querySelector('[data-export-filter="exported"]').prepend(icon('device-mobile'));

  const exportTask = fileScreen.querySelector('#export-task');
  const exportDetail = exportTask.querySelector('#export-task-detail');
  const exportButton = exportTask.querySelector('[data-action="toggle-export"]');
  const dock = create('div', 'studio-files-dock', '');
  dock.append(exportTask, fileScreen.querySelector('.selection-toolbar'));
  fileScreen.querySelector('.bottom-nav').before(dock);
  function syncExportTask() {
    exportTask.classList.toggle('is-paused', exportPaused);
    replaceGraphic(exportButton, exportPaused ? 'play-fill' : 'pause-fill');
    exportDetail.textContent = exportDetail.textContent.replace(/^\d+%\s*·\s*/, '');
  }
  syncExportTask();
  new MutationObserver(syncExportTask).observe(exportButton, { attributes: true, attributeFilter: ['aria-label'] });
  exportTask.querySelector(':scope > span').prepend(icon('upload-simple'));

  fileList.querySelectorAll('.file-row').forEach(row => {
    row.querySelector('.file-check').replaceChildren(icon('check'));
    row.querySelector('.file-meta').append(icon('caret-right'));
    const filename = row.querySelector('strong');
    filename.title = filename.textContent;
    const tags = row.querySelector('em');
    if (tags) {
      tags.classList.add('studio-tag-list');
      for (const tag of tags.children) tag.classList.add('studio-tag');
    }
  });
  const videoIndicator = icon('play');
  videoIndicator.classList.add('thumb-play');
  fileList.querySelector('.thumb-play').replaceWith(videoIndicator);
  replaceGraphic(fileList.querySelector('.file-thumb.audio-thumb'), 'waveform');
  applyFileFilters();

  const desktopNav = document.createElement('aside');
  desktopNav.className = 'studio-review';
  desktopNav.setAttribute('aria-label', '精密硬件页面导航');
  desktopNav.innerHTML = `
    <a class="studio-back" href="mobile-design.html">← 设计稿</a>
    <strong>精密硬件</strong>
    <p>reGoggles 移动端交互稿</p>
    <nav aria-label="试做页面">
      <button type="button" data-action="profile-login">登录流程</button>
      <button type="button" data-action="skip-login">控制台（未连接）</button>
      <button type="button" data-action="show-console">设备控制台</button>
      <button type="button" data-action="open-live-preview">实时预览</button>
      <button type="button" data-action="show-files">文件管理</button>
      <button type="button" data-action="show-profile">我的</button>
      <button type="button" data-action="show-device-settings">设备设置</button>
      <button type="button" data-action="show-ota">固件更新</button>
    </nav>`;
  document.querySelector('.preview-shell').prepend(desktopNav);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const motionDuration = parseFloat(getComputedStyle(document.body).getPropertyValue('--studio-motion-fast'));

  // Run after app.js has updated the capture state. Ignore scripted demo clicks.
  if (!document.body.classList.contains('studio-card-embed') && typeof navigator.vibrate === 'function') {
    document.addEventListener('click', event => {
      if (!event.isTrusted || event.pointerType !== 'touch' || reducedMotion.matches || document.hidden) return;
      const control = event.target.closest('button, ion-segment-button');
      if (!control || !phone.contains(control) || control.matches(':disabled, [disabled], [aria-disabled="true"]')) return;

      let pulse;
      if (control.matches('[data-preview-action="record"], [data-toggle-capture]')) {
        if (control.hasAttribute('data-preview-action') && !wifiConnected) return;
        pulse = control.matches('.is-running, .is-recording') ? 18 : [10, 45, 10];
      } else if (control.matches('[data-preview-action="photo"].is-captured') && wifiConnected) {
        pulse = 14;
      } else if (control.matches('.bottom-nav button:not(.is-active), .studio-camera-option:not(.is-selected), ion-segment-button, [data-orient], [data-action="toggle-export"]')) {
        pulse = 8;
      }
      if (pulse) navigator.vibrate(pulse);
    });
  }

  document.addEventListener('click', event => {
    if (event.target.closest('[data-action="open-live-preview"], [data-action="wifi-done"]')) syncDeviceState();
    const sourceNav = event.target.closest('.bottom-nav button')?.closest('.bottom-nav');
    if (!sourceNav || reducedMotion.matches) return;
    const targetNav = document.querySelector('.screen.is-active .bottom-nav');
    if (!targetNav || targetNav === sourceNav) return;

    const symbol = targetNav.querySelector('button.is-active .studio-nav-symbol');
    if (!symbol) return;
    symbol.getAnimations().forEach(animation => animation.cancel());
    symbol.animate([
      { transform: 'translateY(2px) scale(.92)' },
      { transform: 'translateY(-2px) scale(1.06)', offset: .6 },
      { transform: 'none' },
    ], { duration: motionDuration, easing: 'ease-out' });
  });

  syncDeviceState();
  const loginScreen = document.querySelector('[data-screen="login"]');
  const emptyConsoleScreen = document.querySelector('[data-screen="console"]');
  const screen = options.get('screen');
  if (screen === 'login') {
    showScreen('login');
    const authView = options.get('view');
    if (authView && ['entry', 'verify', 'password', 'set-password'].includes(authView)) {
      if (authView !== 'entry') {
        authState.email = REGISTERED_EMAIL;
        authState.registered = true;
      }
      showAuthView(authView);
    }
  }
  else if (screen === 'console') showScreen('console');
  else if (screen === 'live-preview') previewButton.click();
  else if (screen === 'files') showScreen('files');
  else if (screen === 'profile') showScreen('profile');
  else if (screen === 'device-settings') {
    showScreen('device-settings');
    const panel = options.get('panel');
    showDeviceSettingsPanel(panel && ['info', 'wifi', 'capture', 'camera', 'tof'].includes(panel) ? panel : '');
  }
  else if (screen === 'ota') showScreen('ota');

  const bootPromises = [];

  function loadOnFirstVisit(page, load) {
    const enhance = () => load().catch(error => {
      console.error(`Ionic 组件加载失败 (${page.dataset.screen})`, error);
      const notice = create('p', 'studio-ionic-notice', '部分样式未加载，可以继续使用当前页面。');
      notice.setAttribute('role', 'status');
      page.querySelector('.studio-files-scroll, .profile-scroll, .studio-live-scroll')?.prepend(notice);
    });
    if (page.classList.contains('is-active')) {
      bootPromises.push(enhance());
      return;
    }
    const firstVisit = new MutationObserver(() => {
      if (!page.classList.contains('is-active')) return;
      firstVisit.disconnect();
      enhance();
    });
    firstVisit.observe(page, { attributeFilter: ['class'] });
  }

  loadOnFirstVisit(loginScreen, async () => {
    const { installIonicAuth } = await import('./studio-ionic-auth.js');
    await installIonicAuth(loginScreen, icon);
  });
  loadOnFirstVisit(emptyConsoleScreen, async () => {
    const { installIonicConsoleEmpty } = await import('./studio-ionic-console-empty.js');
    await installIonicConsoleEmpty(emptyConsoleScreen, icon);
  });
  loadOnFirstVisit(liveScreen, async () => {
    const { installIonicPreview } = await import('./studio-ionic-preview.js');
    await installIonicPreview(liveScreen, icon);
    if (options.get('recording') === '1') {
      liveScreen.querySelector('[data-action="preview-record"]')?.click();
    }
    if (options.get('fullscreen') === '1') {
      liveScreen.querySelector('[data-action="preview-fullscreen"]')?.click();
    }
  });
  loadOnFirstVisit(fileScreen, async () => {
    const { installIonicFiles } = await import('./studio-ionic-files.js');
    await installIonicFiles(fileScreen, icon);
    if (options.get('empty') === '1') {
      const locSeg = fileScreen.querySelector('.ionic-file-location');
      const typeSeg = fileScreen.querySelector('.ionic-file-types');
      if (locSeg) locSeg.value = 'exported';
      if (typeSeg) typeSeg.value = 'audio';
      fileScreen.querySelectorAll('[data-export-filter]').forEach(el => el.classList.toggle('is-active', el.dataset.exportFilter === 'exported'));
      fileScreen.querySelectorAll('[data-file-filter]').forEach(el => el.classList.toggle('is-active', el.dataset.fileFilter === 'audio'));
      applyFileFilters();
    }
    if (options.get('select') === '1') {
      document.querySelector('#select-files')?.click();
      const visibleRows = [...fileScreen.querySelectorAll('.file-row:not([hidden])')];
      visibleRows.slice(0, 2).forEach(row => row.click());
    }
    const filePrompt = options.get('filePrompt');
    if (filePrompt === 'wifi') {
      showFileWifiPrompt('导出设备文件');
    } else if (filePrompt === 'export') {
      showMessage('已加入导出任务', '已选文件：Capture_20261110_143208、IMG_20261110_132847.jpg。任务会在后台继续，并支持断点续传。');
    } else if (filePrompt === 'delete') {
      showMessage('确认删除', '删除会移除眼镜内的原始文件，且无法恢复。此原型不执行真实删除。', { confirmLabel: '确认删除', danger: true });
    } else if (filePrompt === 'share') {
      showMessage('系统分享', '文件导出完成后，将调用系统分享面板。');
    }
    const previewKind = options.get('preview');
    if (previewKind && ['folder', 'video', 'image', 'audio'].includes(previewKind)) {
      fileScreen.querySelector(`.file-row[data-file-preview="${previewKind}"]`)?.click();
    }
    const childPrompt = options.get('childPrompt');
    if (childPrompt === 'video') {
      showMessage('视频流式预览', '支持播放、暂停和进度拖拽。视频将直接从眼镜读取，不会下载到手机。');
    } else if (childPrompt === 'csv') {
      showMessage('传感器数据预览', '显示列名、前 20 行采样数据、采样率和总行数。');
    } else if (childPrompt === 'json') {
      showMessage('采集元信息', '设备型号 RG-01 · 固件 v1.0.0 · 双目 + IMU + TOF · 包含 6 个文件。');
    }
  });
  loadOnFirstVisit(document.querySelector('.profile-screen'), async () => {
    const { installIonicProfile } = await import('./studio-ionic-profile.js');
    await installIonicProfile(icon);
    const profileView = options.get('profileView');
    if (options.get('loggedIn') === '1' || profileView) {
      isLoggedIn = true;
      renderProfileState();
    }
    if (profileView && ['personal', 'language', 'notifications', 'password', 'delete', 'help', 'about'].includes(profileView)) {
      document.querySelector(`.profile-screen [data-profile-target="${profileView}"]`)?.click();
    }
    const profilePrompt = options.get('profilePrompt');
    if (profilePrompt === 'permissions') {
      document.querySelector('[data-action="profile-permissions"]')?.click();
    } else if (profilePrompt === 'follow') {
      document.querySelector('[data-action="profile-follow"]')?.click();
    } else if (profilePrompt === 'policies') {
      document.querySelector('[data-action="profile-policies"]')?.click();
    } else if (profilePrompt === 'confirm-delete') {
      document.querySelector('[data-action="confirm-delete-account"]')?.click();
    }
  });

  const isCardEmbed = options.get('embed') === 'card';
  const needDeviceSwitch = !isCardEmbed || options.get('sheet') === 'device-switch';
  const needWifi = !isCardEmbed || Boolean(options.get('wifiStep')) || options.get('sheet') === 'wifi';
  const needConnect = !isCardEmbed || Boolean(options.get('connect'));
  const needSettings = !isCardEmbed
    || screen === 'device-settings'
    || screen === 'ota'
    || options.get('sheet') === 'rename'
    || Boolean(options.get('prompt'))
    || Boolean(options.get('filePrompt'))
    || Boolean(options.get('childPrompt'))
    || Boolean(options.get('profilePrompt'));

  if (needDeviceSwitch) {
    const deviceSwitchReady = import('./studio-ionic-device-switch.js')
      .then(({ installIonicDeviceSwitch }) => installIonicDeviceSwitch(icon))
      .then(() => {
        if (options.get('sheet') === 'device-switch') {
          document.querySelector('[data-action="open-device-menu"]')?.click();
        }
      })
      .catch(err => console.error('切换设备弹层加载失败:', err));
    if (options.get('sheet') === 'device-switch') bootPromises.push(deviceSwitchReady);
  }

  if (needWifi) {
    const wifiReady = import('./studio-ionic-wifi.js')
      .then(({ installIonicWifi }) => installIonicWifi(icon))
      .then(() => {
        const wifiStep = options.get('wifiStep');
        if (wifiStep && ['mode', 'ap-ready', 'ap-wait', 'sta-select', 'sta-password', 'sta-connecting', 'wifi-failed', 'connected'].includes(wifiStep)) {
          showWifiStep(wifiStep);
          clearTimeout(wifiTimer);
        } else if (options.get('sheet') === 'wifi') {
          showWifiStep('mode');
        }
      })
      .catch(err => console.error('Wi-Fi 配网弹层加载失败:', err));
    if (options.get('wifiStep') || options.get('sheet') === 'wifi') bootPromises.push(wifiReady);
  }

  if (needConnect) {
    const connectReady = import('./studio-ionic-connect.js')
      .then(({ installIonicConnect }) => installIonicConnect(icon))
      .then(() => {
        const connectStep = options.get('connect');
        if (connectStep && ['prep', 'scanning', 'found', 'connecting', 'success', 'empty', 'permission', 'failed'].includes(connectStep)) {
          showConnectStep(connectStep, false);
        }
      })
      .catch(err => console.error('蓝牙连接弹层加载失败:', err));
    if (options.get('connect')) bootPromises.push(connectReady);
  }

  if (needSettings) {
    const settingsReady = import('./studio-ionic-settings.js')
      .then(({ installIonicSettings }) => installIonicSettings(icon))
      .then(() => {
        if (options.get('panel') === 'capture') {
          const dropdown = document.querySelector('.capture-dropdown');
          if (dropdown) dropdown.open = true;
        }
        if (options.get('sheet') === 'rename') {
          document.querySelector('[data-action="rename-device"]')?.click();
        }
        if (options.get('paramSheet') === 'resolution') {
          document.querySelector('.studio-cam-list .studio-cam-dropdown')?.click();
        }
        const promptAction = options.get('prompt');
        if (promptAction && ['factory-reset', 'unpair-device', 'local-firmware'].includes(promptAction)) {
          document.querySelector(`[data-action="${promptAction}"]`)?.click();
        }
        if (options.get('otaProgress') === '1') {
          const otaWifi = document.querySelector('#ota-wifi-check');
          if (otaWifi) {
            otaWifi.classList.add('is-ready');
            otaWifi.querySelector('i')?.replaceChildren(icon('check'));
            const em = otaWifi.querySelector('em');
            if (em) em.textContent = 'AP 直连 · 86 Mbps';
          }
          const progress = document.querySelector('#ota-progress');
          if (progress) {
            progress.hidden = false;
            document.querySelector('#ota-stage-title').textContent = '传输固件包';
            document.querySelector('#ota-stage-percent').textContent = '64%';
            document.querySelector('#ota-progress-bar').style.width = '64%';
            document.querySelector('#ota-stage-detail').textContent = '正在通过 Wi‑Fi 向眼镜写入固件包（18.4 MB/s）…';
            const steps = progress.querySelectorAll(':scope > div span');
            steps.forEach((el, idx) => el.classList.toggle('is-active', idx <= 1));
          }
          const startOtaBtn = document.querySelector('[data-action="start-ota"]');
          if (startOtaBtn) {
            startOtaBtn.textContent = '正在更新…';
            startOtaBtn.disabled = true;
          }
        }
      })
      .catch(err => console.error('设备设置与固件页面加载失败:', err));
    bootPromises.push(settingsReady);
  }

  let revealed = false;
  const revealStudio = () => {
    if (revealed) return;
    revealed = true;
    document.documentElement.classList.remove('studio-booting', 'studio-embed-boot');
    if (isCardEmbed && window.parent !== window) {
      window.parent.postMessage({ type: 'studio-card-ready', href: location.href }, '*');
    }
  };
  const fallbackReveal = setTimeout(revealStudio, 10000);
  Promise.allSettled(bootPromises).then(() => {
    clearTimeout(fallbackReveal);
    requestAnimationFrame(() => requestAnimationFrame(revealStudio));
  });
})();
