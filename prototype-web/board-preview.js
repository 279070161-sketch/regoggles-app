(() => {
  const params = new URLSearchParams(location.search);
  const page = prototypeBoard.pages.find(item => item.id === params.get('board'));
  if (!page) return;

  const embedded = params.get('embed') === '1';
  if (embedded) {
    document.body.classList.add('board-embed');
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = 'board-preview.css';
    document.head.append(style);
  }

  const click = selector => document.querySelector(selector).click();
  const action = name => click(`[data-action="${name}"]`);
  const appHandlers = {
    auth(name) {
      authState.email = REGISTERED_EMAIL;
      authState.registered = true;
      showAuthView(name);
    },
    screen: showScreen,
    scan(name) {
      showScreen('console');
      showConnectStep(name, false);
    },
    wifi(name) {
      wifiReturnScreen = 'connected';
      showScreen('connected');
      showWifiStep(name);
      if (embedded) clearTimeout(wifiTimer);
    },
    live(state) {
      wifiConnected = state === 'ready';
      action('open-live-preview');
    },
    settings(name) {
      showScreen('device-settings');
      showDeviceSettingsPanel(name);
    },
    profile(state) {
      isLoggedIn = state !== 'guest';
      action('show-profile');
      if (state !== 'guest' && state !== 'signed-in') {
        click(`[data-profile-target="${state}"]`);
      }
    },
    action([screen, name, settingsPanel]) {
      showScreen(screen);
      if (settingsPanel) showDeviceSettingsPanel(settingsPanel);
      action(name);
    },
    ota() {
      wifiConnected = true;
      showScreen('ota');
      action('start-ota');
      if (embedded) {
        clearInterval(otaTimer);
        document.querySelector('#ota-stage-percent').textContent = '45%';
        document.querySelector('#ota-progress-bar').style.width = '45%';
      }
    },
    click([screen, selector]) {
      showScreen(screen);
      click(selector);
    },
    file(kind) {
      wifiConnected = true;
      showScreen('files');
      click(`[data-file-preview="${kind}"]`);
    },
    'file-child'(kind) {
      appHandlers.file('folder');
      click(`[data-child-preview="${kind}"]`);
    },
    'file-action'(name) {
      wifiConnected = true;
      appHandlers.click(['files', '#select-files']);
      action(name);
    },
  };

  const webTab = name => click(`[data-drawer-tab="${name}"]`);
  function openMenu() {
    click('.web-device-entry:has(.web-side-device.is-active) .web-device-edit');
  }
  function openSetting(name) {
    openMenu();
    click(`.web-device-entry:has(.web-side-device.is-active) [data-device-menu-target="${name}"]`);
  }
  const webHandlers = {
    tab: webTab,
    add() {
      document.querySelector('[data-add-device-layer]').hidden = false;
    },
    menu: openMenu,
    setting: openSetting,
    'wifi-sta'() {
      openSetting('wifi');
      click('[data-wifi-mode="sta"]');
    },
    'firmware-release'() {
      openSetting('firmware');
      click('[data-firmware-view]');
    },
    file(kind) {
      webTab('files');
      click(`[data-drawer-file="${kind}"]`);
    },
    'folder-file'(kind) {
      webHandlers.file('folder');
      click(`[data-drawer-folder-file="${kind}"]`);
    },
    select() {
      webTab('files');
      click('[data-web-file-select]');
    },
    panel(name) {
      document.querySelectorAll('[data-web-view-panel]').forEach(panel => {
        panel.classList.toggle('is-active', panel.dataset.webViewPanel === name);
      });
    },
  };

  function showWebPage() {
    const tab = document.querySelector('[data-prototype-tab="web"]');
    tab.click();
    if (page.view === 'password') return;

    if (page.view === 'locked') {
      deviceAccessLayer.querySelector('[data-access-cancel]').click();
      return;
    }
    deviceAccessLayer.querySelector('input').value = 'regoggles';
    deviceAccessLayer.querySelector('form').requestSubmit();
    webHandlers[page.view](page.state);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (page.platform === 'app') appHandlers[page.view](page.state);
    else showWebPage();
    if (embedded) {
      // Reused handlers may scroll to a detail view. Frame the preview at the top.
      window.scrollTo(0, 0);
      document.activeElement?.blur();
    }
    document.documentElement.dataset.boardReady = page.id;
  }, { once: true });
})();
