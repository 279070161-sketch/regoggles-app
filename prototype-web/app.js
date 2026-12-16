const screens = [...document.querySelectorAll('[data-screen]')];
const screenLinks = [...document.querySelectorAll('[data-screen-target]')];
const scrim = document.querySelector('#scrim');
const connectSheet = document.querySelector('#connect-sheet');
const messageSheet = document.querySelector('#message-sheet');
const deviceSwitchSheet = document.querySelector('#device-switch-sheet');
const filePreviewSheet = document.querySelector('#file-preview-sheet');
const fileWifiPrompt = document.querySelector('#file-wifi-prompt');
const wifiSheet = document.querySelector('#wifi-sheet');
const renameSheet = document.querySelector('#rename-sheet');
let scanTimer;
let codeTimer;
let selectedDevice = 'A1B2';
let wifiTimer;
let wifiConnected = false;
let previewRecordTimer;
let previewRecordSeconds = 0;
let livePreviewMode = 'camera1';
let appCameraSettings = {};
let cameraSettingsFromPreview = false;
let exportPaused = false;
let wifiReturnScreen = 'live-preview';
let otaTimer;
let isLoggedIn = false;
const captureTimers = new Map();
const REGISTERED_EMAIL = 'demo@regoggles.example';
const DEMO_CODE = '246810';
const DEMO_PASSWORD = 'Demo2026';
const authState = { email: '', registered: false, purpose: 'login' };

function showAuthView(name) {
  document.querySelectorAll('[data-auth-view]').forEach(view => {
    view.hidden = view.dataset.authView !== name;
  });
  document.querySelector('#auth-back').hidden = name === 'entry' || name === 'set-password';
  document.querySelector('#skip-login').hidden = name !== 'entry';
  document.querySelector('#verify-email').textContent = authState.email;
  document.querySelector('#password-email').value = authState.email;
  document.querySelector('#use-password').hidden = !authState.registered || authState.purpose === 'reset';
  document.querySelectorAll('.form-error').forEach(error => error.textContent = '');
}

function resetCodeButton() {
  clearInterval(codeTimer);
  const button = document.querySelector('#send-code');
  button.disabled = false;
  button.textContent = '发送验证码';
}

function startCodeCountdown() {
  clearInterval(codeTimer);
  const button = document.querySelector('#send-code');
  let remaining = 60;
  button.disabled = true;
  button.textContent = `${remaining} 秒后可重发`;
  codeTimer = setInterval(() => {
    remaining -= 1;
    button.textContent = remaining > 0 ? `${remaining} 秒后可重发` : '重新发送';
    if (remaining <= 0) {
      clearInterval(codeTimer);
      button.disabled = false;
    }
  }, 1000);
}

const consoleDeviceHeader = document.querySelector('.connected-head');
const consoleDeviceHeaderHost = consoleDeviceHeader.parentElement;
const filesDeviceSwitchSlot = document.querySelector('#files-device-switch-slot');

function showDeviceSettingsPanel(name) {
  const panelTitles = {info: '设备信息', wifi: 'Wi‑Fi 设置', capture: '采集种类', camera: '拍摄参数', tof: 'ToF 测距'};
  document.querySelector('.device-settings-screen').classList.toggle('is-subpage', Boolean(name));
  document.querySelector('.device-settings-screen .settings-page-head strong').textContent = panelTitles[name] || '设备设置';
  document.querySelector('[data-settings-menu]').hidden = Boolean(name);
  document.querySelectorAll('[data-settings-panel]').forEach(panel => {
    panel.hidden = panel.dataset.settingsPanel !== name;
  });
  document.querySelector('.device-settings-screen .settings-scroll').scrollTop = 0;
}

document.querySelectorAll('[data-settings-panel-target]').forEach(button => {
  button.addEventListener('click', () => showDeviceSettingsPanel(button.dataset.settingsPanelTarget));
});

function showScreen(name) {
  const switchHost = name === 'files' ? filesDeviceSwitchSlot : consoleDeviceHeaderHost;
  if (consoleDeviceHeader.parentElement !== switchHost) switchHost.prepend(consoleDeviceHeader);
  screens.forEach(screen => screen.classList.toggle('is-active', screen.dataset.screen === name));
  screenLinks.forEach(link => link.classList.toggle('is-active', link.dataset.screenTarget === name));
  closeSheets();
}

function syncBottomNav(action) {
  document.querySelectorAll('.screen.is-active .bottom-nav button').forEach(button => button.classList.toggle('is-active', button.dataset.action === action));
}

function renderProfileState() {
  document.querySelector('#profile-guest').hidden = isLoggedIn;
  document.querySelectorAll('.profile-auth-content').forEach(node => node.hidden = !isLoggedIn);
}

function showConnectStep(step, autoAdvance = true) {
  connectSheet.hidden = false;
  messageSheet.hidden = true;
  fileWifiPrompt.hidden = true;
  deviceSwitchSheet.hidden = true;
  filePreviewSheet.hidden = true;
  wifiSheet.hidden = true;
  renameSheet.hidden = true;
  scrim.hidden = false;
  connectSheet.querySelectorAll('[data-connect-step]').forEach(stage => stage.hidden = stage.dataset.connectStep !== step);
  document.querySelectorAll('[data-connect-preview]').forEach(button => button.classList.toggle('is-active', button.dataset.connectPreview === step));
  clearTimeout(scanTimer);
  if (autoAdvance && step === 'scanning') scanTimer = setTimeout(() => showConnectStep('found'), 2200);
  if (autoAdvance && step === 'connecting') scanTimer = setTimeout(() => showConnectStep('success'), 1800);
}

function closeSheets() {
  clearTimeout(scanTimer);
  clearTimeout(wifiTimer);
  connectSheet.hidden = true;
  messageSheet.hidden = true;
  fileWifiPrompt.hidden = true;
  deviceSwitchSheet.hidden = true;
  filePreviewSheet.hidden = true;
  wifiSheet.hidden = true;
  renameSheet.hidden = true;
  scrim.hidden = true;
  const activeScreen = document.querySelector('.screen.is-active')?.dataset.screen;
  if (activeScreen === 'files') syncBottomNav('show-files');
  if (activeScreen === 'console' || activeScreen === 'connected' || activeScreen === 'live-preview') syncBottomNav('show-console');
}

let messageConfirmHandler = null;
function showMessage(title, body, opts = {}) {
  document.querySelector('#message-title').textContent = title;
  document.querySelector('#message-body').textContent = body;
  const cancelBtn = document.querySelector('#message-cancel');
  const confirmBtn = document.querySelector('#message-confirm');
  if (cancelBtn && confirmBtn) {
    if (opts.confirmLabel) {
      cancelBtn.hidden = false;
      cancelBtn.textContent = opts.cancelLabel || '取消';
      confirmBtn.textContent = opts.confirmLabel;
      confirmBtn.classList.toggle('is-danger', Boolean(opts.danger));
      messageConfirmHandler = typeof opts.onConfirm === 'function' ? opts.onConfirm : null;
    } else {
      cancelBtn.hidden = true;
      confirmBtn.textContent = '知道了';
      confirmBtn.classList.remove('is-danger');
      messageConfirmHandler = null;
    }
  }
  messageSheet.hidden = false;
  fileWifiPrompt.hidden = true;
  connectSheet.hidden = true;
  deviceSwitchSheet.hidden = true;
  filePreviewSheet.hidden = true;
  wifiSheet.hidden = true;
  renameSheet.hidden = true;
  scrim.hidden = false;
}

function showFileWifiPrompt(operation) {
  document.querySelector('#file-wifi-prompt-copy').textContent = `${operation}需要通过 Wi‑Fi 连接眼镜。连接后即可继续操作。`;
  closeSheets();
  fileWifiPrompt.hidden = false;
  scrim.hidden = false;
}

const filesScreen = document.querySelector('.files-screen');
const statusFilters = filesScreen.querySelector('.export-filters');
statusFilters.hidden = false;
const folderChildren = document.querySelector('#folder-children');
const previewExport = document.querySelector('[data-action="export-preview"]');

folderChildren.querySelectorAll('[data-child-preview]').forEach(button => {
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.setAttribute('aria-label', `选择 ${button.querySelector('strong').textContent}`);
  const row = document.createElement('div');
  row.className = 'folder-select-row';
  button.before(row);
  row.append(checkbox, button);
});

function selectedChildren() {
  return [...folderChildren.querySelectorAll('input:checked')].map(input =>
    input.parentElement.querySelector('strong').textContent
  );
}

function updatePreviewExport() {
  const count = selectedChildren().length;
  previewExport.textContent = count ? `导出所选（${count}）` : '导出';
}

folderChildren.addEventListener('change', updatePreviewExport);

function updateFileSelection() {
  const selectedCount = filesScreen.querySelectorAll('.file-row.is-selected').length;
  document.querySelector('#selected-count').textContent = selectedCount;
  if (document.body.classList.contains('studio')) {
    filesScreen.querySelectorAll('[data-action="export-selected"], [data-action="delete-selected"]')
      .forEach(button => { button.disabled = selectedCount === 0; });
  }
}

function applyFileFilters() {
  const type = document.querySelector('[data-file-filter].is-active')?.dataset.fileFilter || 'all';
  const state = document.querySelector('[data-export-filter].is-active')?.dataset.exportFilter || 'all';
  const hasDemoFiles = document.querySelector('[data-switch-device].is-current')?.dataset.switchDevice === 'A1B2';
  let visibleCount = 0;
  filesScreen.querySelectorAll('.file-row').forEach(row => {
    const typeMatch = type === 'all' || row.dataset.fileType === type;
    const stateMatch = state === 'all' || row.dataset.exportState === state;
    row.hidden = !(hasDemoFiles && typeMatch && stateMatch);
    if (row.hidden) row.classList.remove('is-selected');
    else visibleCount += 1;
  });
  document.querySelector('[data-action="export-selected"]').hidden = state === 'exported';
  updateFileSelection();
  document.querySelector('#files-empty').hidden = visibleCount > 0;
  const fileCount = filesScreen.querySelector('.studio-file-count');
  if (fileCount) {
    fileCount.textContent = `${visibleCount} 项`;
    filesScreen.querySelector('#select-files').disabled = !visibleCount && !filesScreen.classList.contains('is-selecting');
  }
}
applyFileFilters();

function showWifiStep(step) {
  fileWifiPrompt.hidden = true;
  wifiSheet.hidden = false;
  connectSheet.hidden = true;
  messageSheet.hidden = true;
  deviceSwitchSheet.hidden = true;
  filePreviewSheet.hidden = true;
  renameSheet.hidden = true;
  scrim.hidden = false;
  wifiSheet.querySelectorAll('[data-wifi-step]').forEach(stage => stage.hidden = stage.dataset.wifiStep !== step);
  clearTimeout(wifiTimer);
  if (step === 'sta-connecting') {
    document.querySelector('#joining-ssid').textContent = document.querySelector('#sta-ssid').value;
    wifiTimer = setTimeout(() => {
      const password = document.querySelector('#sta-password').value;
      if (password.toLowerCase() === 'wrong') showWifiStep('wifi-failed');
      else {
        document.querySelector('#wifi-success-detail').innerHTML = `STA 局域网 · ${document.querySelector('#sta-ssid').value}<br>设备 IP：192.168.1.86`;
        showWifiStep('connected');
      }
    }, 1800);
  }
}

screenLinks.forEach(link => link.addEventListener('click', () => showScreen(link.dataset.screenTarget)));

document.querySelectorAll('[data-prototype-tab]').forEach(tabButton => tabButton.addEventListener('click', () => {
  const mode = tabButton.dataset.prototypeTab;
  document.querySelectorAll('[data-prototype-tab]').forEach(button => {
    const active = button.dataset.prototypeTab === mode;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  const webColumn = document.querySelector('#web-preview');
  const appPanel = document.querySelector('.review-panel');
  const deviceColumn = document.querySelector('.device-column');
  const isWeb = mode === 'web';
  webColumn.hidden = !isWeb;
  appPanel.hidden = isWeb;
  deviceColumn.hidden = isWeb;
}));

document.querySelectorAll('[data-web-view]').forEach(button => button.addEventListener('click', () => {
  const view = button.dataset.webView;
  document.querySelectorAll('[data-web-view]').forEach(item => item.classList.toggle('is-active', item.dataset.webView === view));
  document.querySelectorAll('[data-web-view-panel]').forEach(panel => panel.classList.toggle('is-active', panel.dataset.webViewPanel === view));
  document.querySelector('.web-sidebar-back')?.toggleAttribute('hidden', view !== 'logs');
  document.querySelector('.web-sidebar-log')?.toggleAttribute('hidden', view === 'logs');
}));

let currentWebConnection = 'USB';
let authorizedWebDevice = null;
let pendingDeviceAccess = null;
const deviceAccessLayer = document.createElement('div');
deviceAccessLayer.className = 'web-device-access-layer';
deviceAccessLayer.hidden = true;
deviceAccessLayer.innerHTML = '<form class="web-device-access-dialog" role="dialog" aria-modal="true" aria-labelledby="device-access-title"><h3 id="device-access-title">验证设备密码</h3><p data-access-device></p><label>设备密码<input type="password" required autocomplete="current-password" aria-label="设备密码"></label><small>原型演示密码：regoggles</small><p data-access-error role="alert"></p><div><button type="button" data-access-cancel>取消</button><button type="submit">验证并进入</button></div></form>';
document.querySelector('.web-browser-shell')?.append(deviceAccessLayer);
document.querySelector('[data-device-drawer]')?.classList.add('is-access-locked');
document.querySelector('.web-browser-shell')?.classList.add('is-entry-locked');
const requestWebDeviceAccess = (device, proceed) => {
  if (authorizedWebDevice === device.dataset.openDevice) { proceed(); return; }
  pendingDeviceAccess = { device, proceed };
  deviceAccessLayer.querySelector('[data-access-device]').textContent = device.dataset.deviceName || 'reGoggles';
  deviceAccessLayer.querySelector('input').value = '';
  deviceAccessLayer.querySelector('[data-access-error]').textContent = '';
  deviceAccessLayer.hidden = false;
  deviceAccessLayer.querySelector('input').focus();
};
deviceAccessLayer.querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  if (deviceAccessLayer.querySelector('input').value !== 'regoggles') {
    deviceAccessLayer.querySelector('[data-access-error]').textContent = '密码错误，请重试';
    return;
  }
  const pending = pendingDeviceAccess;
  pendingDeviceAccess = null;
  deviceAccessLayer.hidden = true;
  deviceAccessLayer.querySelector('input').value = '';
  if (pending) {
    authorizedWebDevice = pending.device.dataset.openDevice;
    document.querySelector('.web-browser-shell')?.classList.remove('is-entry-locked');
    document.querySelector('[data-device-drawer]')?.classList.remove('is-access-locked');
    pending.proceed();
  }
});
const cancelDeviceAccess = () => { pendingDeviceAccess = null; deviceAccessLayer.hidden = true; deviceAccessLayer.querySelector('input').value = ''; };
deviceAccessLayer.querySelector('[data-access-cancel]').addEventListener('click', cancelDeviceAccess);
deviceAccessLayer.addEventListener('keydown', event => { if (event.key === 'Escape') cancelDeviceAccess(); });
document.querySelectorAll('[data-prototype-tab="web"]').forEach(button => button.addEventListener('click', () => {
  if (authorizedWebDevice) return;
  const device = document.querySelector('.web-side-device.is-active') || document.querySelector('.web-side-device');
  if (device) requestWebDeviceAccess(device, () => selectWebDevice(device));
}));
const retryDeviceAccess = document.createElement('button');
retryDeviceAccess.type = 'button';
retryDeviceAccess.className = 'web-entry-unlock';
retryDeviceAccess.textContent = '输入设备密码';
retryDeviceAccess.addEventListener('click', () => document.querySelector('[data-prototype-tab="web"]')?.click());
document.querySelector('.web-browser-shell')?.append(retryDeviceAccess);
const webPreviewLabel = (camera) => camera === '双目'
  ? `双目 · ${currentWebConnection} LIVE · 360p × 2 · 30fps`
  : `${camera} · ${currentWebConnection} LIVE · 720p · 30fps`;
document.querySelectorAll('.web-side-device').forEach((device) => {
  const savedName = localStorage.getItem(`regoggles-device-name-${device.dataset.openDevice}`);
  if (savedName) {
    device.dataset.deviceName = savedName;
    const label = device.querySelector('strong');
    if (label) label.textContent = savedName;
  }
});
const selectWebDevice = button => {
  if (authorizedWebDevice !== button.dataset.openDevice) {
    requestWebDeviceAccess(button, () => selectWebDevice(button));
    return;
  }
  document.querySelectorAll('[data-web-view-panel]').forEach(panel => panel.classList.toggle('is-active', panel.dataset.webViewPanel === 'devices'));
  document.querySelector('.web-sidebar-back')?.setAttribute('hidden', '');
  document.querySelector('.web-sidebar-log')?.removeAttribute('hidden');
  const drawer = document.querySelector('[data-device-drawer]');
  if (drawer) drawer.classList.add('is-open');
  document.querySelectorAll('.web-side-device').forEach(item => item.classList.toggle('is-active', item === button));
  const name = button.dataset.deviceName || button.querySelector('strong')?.textContent || 'reGoggles';
  const serial = button.dataset.deviceSerial || '—';
  const status = button.dataset.deviceStatus || '待连接';
  const connection = button.dataset.deviceConnection || 'IP 地址';
  const ip = button.dataset.deviceIp || '—';
  const nameInput = document.querySelector('[data-device-detail-name]');
  const serialOutput = document.querySelector('[data-device-detail-serial]');
  const statusOutput = document.querySelector('[data-device-detail-status]');
  const connectionOutput = document.querySelector('[data-device-detail-connection]');
  const ipOutput = document.querySelector('[data-device-detail-ip]');
  const selectedLabel = document.querySelector('[data-selected-device-label]');
  const topConnection = document.querySelector('[data-web-connection-type]');
  const topIp = document.querySelector('[data-web-connection-ip]');
  const logConnection = document.querySelector('[data-log-connection]');
  const logDevice = document.querySelector('[data-log-device]');
  if (nameInput) nameInput.value = name;
  const nameValue = document.querySelector('[data-device-name-value]');
  if (nameValue) nameValue.textContent = name;
  document.querySelector('[data-device-name-display]')?.removeAttribute('hidden');
  document.querySelector('[data-device-name-editor]')?.setAttribute('hidden', '');
  const nameFeedback = document.querySelector('[data-device-detail-feedback]');
  if (nameFeedback) nameFeedback.textContent = '';
  if (serialOutput) serialOutput.textContent = serial;
  if (statusOutput) {
    statusOutput.textContent = '';
    const dot = document.createElement('i');
    dot.className = 'inline-status-dot';
    if (!status.startsWith('在线')) dot.style.background = status === '离线' ? '#b6beb7' : '#e3ad4d';
    statusOutput.append(dot, document.createTextNode(status));
  }
  if (connectionOutput) connectionOutput.textContent = connection;
  if (ipOutput) ipOutput.textContent = ip;
  if (selectedLabel) selectedLabel.textContent = `${name} · ${connection}`;
  if (topConnection) topConnection.textContent = connection;
  if (topIp) topIp.textContent = ip;
  if (logConnection) logConnection.textContent = `${connection} · ${ip}`;
  if (logDevice && [...logDevice.options].some(option => option.value === button.dataset.openDevice)) logDevice.value = button.dataset.openDevice;
  currentWebConnection = connection.startsWith('USB') ? 'USB' : 'IP';
  const activeCamera = document.querySelector('[data-camera-tab].is-active')?.dataset.cameraTab || 'Camera 1';
  const cameraLabel = document.querySelector('[data-camera-label]');
  if (cameraLabel) cameraLabel.textContent = webPreviewLabel(activeCamera);
  const statusText = document.querySelector('[data-web-status-text]');
  if (statusText) statusText.textContent = status === '离线' || status === '未发现' ? '设备未发现 · 等待连接' : status === '已发现' ? '设备已发现 · 等待连接' : '设备在线 · 运行正常';
  const statusLink = document.querySelector('[data-web-status-link]');
  if (statusLink) statusLink.textContent = connection;
  document.querySelector('[data-drawer-tab="status"]')?.click();
};

document.querySelectorAll('[data-open-device]').forEach(button => button.addEventListener('click', () => selectWebDevice(button)));

document.querySelectorAll('[data-close-drawer]').forEach(button => button.addEventListener('click', () => document.querySelector('[data-device-drawer]')?.classList.remove('is-open')));

document.querySelector('[data-refresh-web-devices]')?.addEventListener('click', () => {
  const feedback = document.querySelector('[data-usb-refresh-feedback]');
  if (feedback) feedback.textContent = '正在刷新设备列表…';
  setTimeout(() => { if (feedback) feedback.textContent = '刷新完成 · 已发现 2 台 USB 设备'; }, 650);
});

const closeWebAddDevice = () => {
  const layer = document.querySelector('[data-add-device-layer]');
  if (layer) layer.hidden = true;
};
document.querySelector('[data-add-web-device]')?.addEventListener('click', () => {
  const layer = document.querySelector('[data-add-device-layer]');
  const input = document.querySelector('[data-device-ip-input]');
  const feedback = document.querySelector('[data-ip-connect-feedback]');
  if (!layer) return;
  layer.hidden = false;
  if (feedback) { feedback.textContent = '电脑与设备需要处于同一局域网。'; feedback.className = ''; }
  setTimeout(() => input?.focus(), 0);
});
document.querySelector('[data-close-add-device]')?.addEventListener('click', closeWebAddDevice);
document.querySelector('[data-add-device-layer]')?.addEventListener('click', event => {
  if (event.target === event.currentTarget) closeWebAddDevice();
});

document.querySelector('[data-ip-connect-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const input = document.querySelector('[data-device-ip-input]');
  const feedback = document.querySelector('[data-ip-connect-feedback]');
  const ip = input?.value.trim() || '';
  const valid = /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/.test(ip);
  if (!valid) {
    if (feedback) { feedback.textContent = '请输入有效的 IPv4 地址。'; feedback.className = 'is-error'; }
    input?.focus();
    return;
  }
  if (feedback) { feedback.textContent = `正在连接 ${ip}…`; feedback.className = ''; }
  setTimeout(() => {
    let device = document.querySelector(`.web-side-device[data-device-ip="${ip}"]`);
    if (!device) {
      device = document.createElement('button');
      device.type = 'button';
      device.className = 'web-side-device';
      device.dataset.openDevice = `IP-${ip.split('.').pop()}`;
      device.dataset.deviceName = `reGoggles-IP${ip.split('.').pop()}`;
      device.dataset.deviceSerial = '通过 IP 接入';
      device.dataset.deviceStatus = '在线 · 运行正常';
      device.dataset.deviceConnection = 'IP 地址';
      device.dataset.deviceIp = ip;
      device.innerHTML = `<img src="assets/regoggles_front.png" alt=""><span><strong>${device.dataset.deviceName}</strong><small><b class="is-found">已发现</b> · IP · ${ip}</small></span><i></i>`;
      device.addEventListener('click', () => selectWebDevice(device));
      document.querySelector('.web-sidebar-devices')?.append(device);
      const count = document.querySelector('[data-web-device-count]');
      if (count) count.textContent = document.querySelectorAll('.web-side-device').length;
    }
    selectWebDevice(device);
    if (feedback) { feedback.textContent = `已连接 ${ip}，设备已加入左侧列表。`; feedback.className = 'is-success'; }
    setTimeout(closeWebAddDevice, 650);
  }, 700);
});
document.querySelectorAll('[data-drawer-tab]').forEach(button => button.addEventListener('click', () => {
  const tab = button.dataset.drawerTab;
  document.querySelectorAll('[data-drawer-tab]').forEach(item => item.classList.toggle('is-active', item.dataset.drawerTab === tab));
  document.querySelectorAll('[data-drawer-pane]').forEach(pane => pane.classList.toggle('is-active', pane.dataset.drawerPane === tab));
}));
const drawerActionTimers = new Map();
document.querySelectorAll('[data-drawer-action]').forEach(button => button.addEventListener('click', () => {
  const action = button.dataset.drawerAction;
  const feedback = document.querySelector('[data-drawer-feedback]');
  if (action === 'photo') {
    const preview = document.querySelector('.drawer-preview');
    preview?.classList.remove('is-flashing');
    requestAnimationFrame(() => preview?.classList.add('is-flashing'));
    setTimeout(() => preview?.classList.remove('is-flashing'), 420);
    button.classList.add('is-confirmed');
    setTimeout(() => button.classList.remove('is-confirmed'), 900);
    if (feedback) feedback.textContent = '拍照完成，照片已保存';
    return;
  }
  const running = button.classList.toggle('is-running');
  const title = button.querySelector('span');
  const detail = button.querySelector('small');
  const copy = {
    video: ['录像', '停止录像', '开始录制', '录像已开始'],
    audio: ['录音', '停止录音', '独立音频', '录音已开始'],
    speaker: ['扬声器', '停止播放', '播放控制', '扬声器开始播放']
  }[action];
  if (title) title.textContent = running ? copy[1] : copy[0];
  if (drawerActionTimers.has(action)) clearInterval(drawerActionTimers.get(action));
  if (running && action !== 'speaker') {
    let seconds = 0;
    detail.textContent = '00:00';
    drawerActionTimers.set(action, setInterval(() => {
      seconds += 1;
      detail.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    }, 1000));
  } else if (detail) detail.textContent = running ? '正在播放' : copy[2];
  if (feedback) feedback.textContent = running ? copy[3] : `${copy[0]}已停止`;
}));
document.querySelectorAll('[data-camera-tab]').forEach(button => button.addEventListener('click', () => {
  const camera = button.dataset.cameraTab;
  document.querySelectorAll('[data-camera-tab]').forEach(item => item.classList.toggle('is-active', item === button));
  const label = document.querySelector('[data-camera-label]');
  if (label) label.textContent = webPreviewLabel(camera);
  const preview = document.querySelector('.drawer-preview');
  const image = document.querySelector('[data-camera-image]');
  const secondaryImage = document.querySelector('[data-camera-image-secondary]');
  preview?.classList.toggle('is-dual', camera === '双目');
  preview?.classList.toggle('is-camera-two', camera === 'Camera 2');
  if (image) {
    image.src = camera === 'Camera 2' ? 'assets/thumb-campus-photo.png' : 'assets/thumb-lab-video.png';
    image.alt = `${camera} 实时画面`;
  }
  if (secondaryImage) secondaryImage.hidden = camera !== '双目';
}));

let pendingWebDeviceAction = null;
const openWebConfirm = (action) => {
  const layer = document.querySelector('[data-web-confirm]');
  const title = document.querySelector('[data-web-confirm-title]');
  const copy = document.querySelector('[data-web-confirm-copy]');
  if (!layer || !title || !copy) return;
  pendingWebDeviceAction = action;
  title.textContent = action === 'reset' ? '恢复出厂设置？' : '移除设备？';
  copy.textContent = action === 'reset'
    ? '将清除设备中的网络、配对及采集配置，设备会重启。此操作无法撤销。'
    : '设备会从当前控制台的设备列表中移除；设备内文件不会删除。';
  layer.hidden = false;
};
const resetSettingPage = (target) => {
  if (target === 'firmware') {
    const view = document.querySelector('[data-firmware-view]');
    const release = document.querySelector('[data-firmware-release]');
    const status = document.querySelector('[data-firmware-status]');
    const progress = document.querySelector('[data-firmware-progress]');
    const percent = document.querySelector('[data-firmware-percent]');
    const start = document.querySelector('[data-firmware-start]');
    if (view) view.hidden = false;
    if (release) release.hidden = true;
    if (status) {
      status.hidden = true;
      const span = status.querySelector('span');
      if (span) span.textContent = '正在演示固件更新';
    }
    if (progress) progress.style.width = '0%';
    if (percent) percent.textContent = '0%';
    if (start) { start.disabled = false; start.textContent = '开始更新（原型演示）'; }
  }
};
document.querySelectorAll('[data-setting-open]').forEach(button => button.addEventListener('click', () => {
  const target = button.dataset.settingOpen;
  if (target === 'reset' || target === 'unpair') {
    openWebConfirm(target);
    return;
  }
  const main = document.querySelector('[data-device-details-main]');
  if (main) main.hidden = true;
  resetSettingPage(target);
  document.querySelectorAll('[data-setting-panel]').forEach(panel => {
    panel.hidden = panel.dataset.settingPanel !== target;
  });
  document.querySelector(`[data-setting-panel="${target}"]`)?.scrollIntoView({ behavior: 'auto', block: 'start' });
}));
document.querySelectorAll('[data-setting-close]').forEach(button => button.addEventListener('click', () => {
  button.closest('[data-setting-panel]').hidden = true;
  const main = document.querySelector('[data-device-details-main]');
  if (main) main.hidden = false;
}));
document.querySelector('[data-firmware-view]')?.addEventListener('click', event => {
  document.querySelector('[data-firmware-release]').hidden = false;
  event.currentTarget.hidden = true;
});
document.querySelector('[data-firmware-start]')?.addEventListener('click', event => {
  const button = event.currentTarget;
  const status = document.querySelector('[data-firmware-status]');
  const progress = document.querySelector('[data-firmware-progress]');
  const percent = document.querySelector('[data-firmware-percent]');
  if (!status || !progress || !percent) return;
  button.disabled = true;
  status.hidden = false;
  let value = 0;
  const timer = setInterval(() => {
    value = Math.min(value + 10, 100);
    progress.style.width = `${value}%`;
    percent.textContent = `${value}%`;
    if (value === 100) {
      clearInterval(timer);
      status.querySelector('span').textContent = '原型演示完成，设备固件未更改';
      button.textContent = '演示完成';
    }
  }, 220);
});

document.querySelector('[data-web-confirm-cancel]')?.addEventListener('click', () => {
  document.querySelector('[data-web-confirm]').hidden = true;
  pendingWebDeviceAction = null;
});
document.querySelector('[data-web-confirm-accept]')?.addEventListener('click', () => {
  const feedback = document.querySelector('[data-device-detail-feedback]');
  if (feedback && pendingWebDeviceAction) feedback.textContent = pendingWebDeviceAction === 'reset' ? '已恢复出厂设置，设备正在重启' : '已从当前控制台移除设备';
  document.querySelector('[data-web-confirm]').hidden = true;
  pendingWebDeviceAction = null;
});

document.querySelectorAll('.setting-chip-row button').forEach(button => button.addEventListener('click', () => {
  if (button.textContent.trim() !== 'Camera 1') button.classList.toggle('is-active');
}));
const deviceNameDisplay = document.querySelector('[data-device-name-display]');
const deviceNameEditor = document.querySelector('[data-device-name-editor]');
const deviceNameInput = document.querySelector('[data-device-detail-name]');
const cancelDeviceName = () => {
  const selected = document.querySelector('.web-side-device.is-active');
  if (deviceNameInput && selected) deviceNameInput.value = selected.dataset.deviceName || '';
  deviceNameEditor?.setAttribute('hidden', '');
  deviceNameDisplay?.removeAttribute('hidden');
  const feedback = document.querySelector('[data-device-detail-feedback]');
  if (feedback) feedback.textContent = '';
};
document.querySelector('[data-edit-device-name]')?.addEventListener('click', () => {
  deviceNameDisplay?.setAttribute('hidden', '');
  deviceNameEditor?.removeAttribute('hidden');
  deviceNameInput?.focus();
  deviceNameInput?.select();
});
document.querySelector('[data-cancel-device-name]')?.addEventListener('click', cancelDeviceName);
const saveDeviceName = () => {
  const selected = document.querySelector('.web-side-device.is-active');
  const feedback = document.querySelector('[data-device-detail-feedback]');
  const name = deviceNameInput?.value.trim() || '';
  if (!selected || !feedback) return;
  if (!name) {
    feedback.textContent = '请输入设备名称';
    deviceNameInput?.focus();
    return;
  }
  selected.dataset.deviceName = name;
  const listName = selected.querySelector('strong');
  if (listName) listName.textContent = name;
  const detailName = document.querySelector('[data-device-name-value]');
  if (detailName) detailName.textContent = name;
  const selectedLabel = document.querySelector('[data-selected-device-label]');
  if (selectedLabel) selectedLabel.textContent = `${name} · ${selected.dataset.deviceConnection || ''}`;
  const tableName = document.querySelector(`.device-table tr[data-open-device="${selected.dataset.openDevice}"] td:first-child strong`);
  if (tableName) tableName.textContent = name;
  localStorage.setItem(`regoggles-device-name-${selected.dataset.openDevice}`, name);
  deviceNameEditor?.setAttribute('hidden', '');
  deviceNameDisplay?.removeAttribute('hidden');
  feedback.textContent = '名称已保存（原型演示）';
};
document.querySelector('[data-confirm-device-name]')?.addEventListener('click', saveDeviceName);
deviceNameInput?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') { event.preventDefault(); saveDeviceName(); }
  if (event.key === 'Escape') { event.preventDefault(); cancelDeviceName(); }
});
let drawerMediaTimer = null;
let drawerMediaKind = null;
let drawerMediaSeconds = 0;
const drawerMediaDurations = { video: 138, audio: 106 };
const formatDrawerTime = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
const stopDrawerMedia = () => {
  window.clearInterval(drawerMediaTimer);
  drawerMediaTimer = null;
  document.querySelector('[data-drawer-media-toggle]')?.classList.remove('is-playing');
  const icon = document.querySelector('[data-drawer-media-icon]');
  if (icon) icon.textContent = '▶';
};
const updateDrawerMedia = () => {
  const duration = drawerMediaDurations[drawerMediaKind] || 0;
  const progress = document.querySelector('[data-drawer-media-progress]');
  const time = document.querySelector('[data-drawer-media-time]');
  if (progress) progress.style.width = `${duration ? (drawerMediaSeconds / duration) * 100 : 0}%`;
  if (time) time.textContent = `${formatDrawerTime(drawerMediaSeconds)} / ${formatDrawerTime(duration)}`;
};
let drawerFileOpenedFromFolder = false;
const drawerFiles = {
  folder: { title: 'Capture_20261110_143208', type: '', image: 'assets/thumb-lab-video.png', meta: '多模态文件夹 · 6 个文件 · 1.28 GB', folder: true },
  video: { title: 'VID_20261110_135512.mp4', type: 'MP4 VIDEO', image: 'assets/thumb-lab-video.png', meta: 'MP4 · H.264 · 842 MB · 02:18', media: 'video' },
  image: { title: 'IMG_20261110_132847.jpg', type: 'JPEG IMAGE', image: 'assets/thumb-campus-photo.png', meta: 'JPEG · 4.8 MB · 4032 × 3024' },
  audio: { title: 'AUD_20261110_125903.wav', type: 'WAV AUDIO', image: 'assets/thumb-lab-video.png', meta: 'WAV · 48 kHz · 38 MB · 01:46', media: 'audio' },
  camera1: { title: 'Camera1.mp4', type: 'MP4 VIDEO', image: 'assets/thumb-lab-video.png', meta: 'MP4 · H.264 · 842 MB · 02:18', media: 'video' },
  camera2: { title: 'Camera2.mp4', type: 'MP4 VIDEO', image: 'assets/thumb-campus-photo.png', meta: 'MP4 · H.264 · 824 MB · 02:15', media: 'video' },
  imu: { title: 'imu.csv', type: 'CSV DATA', meta: 'CSV · 200 Hz · 126,402 行', data: 'timestamp,accel_x,accel_y,accel_z\n2026-11-10T14:32:08.013Z,0.02,-0.01,9.81\n2026-11-10T14:32:08.018Z,0.03,-0.02,9.80' },
  tof: { title: 'tof.csv', type: 'CSV DATA', meta: 'CSV · 30 Hz · 18,960 行', data: 'timestamp,distance_mm\n2026-11-10T14:32:08.033Z,426\n2026-11-10T14:32:08.066Z,429\n2026-11-10T14:32:08.099Z,427' },
  timestamps: { title: 'timestamps.csv', type: 'CSV DATA', meta: 'CSV · 同步时间戳 · 640 KB', data: 'stream,timestamp\nCamera1,2026-11-10T14:32:08.000Z\nCamera2,2026-11-10T14:32:08.001Z\nIMU,2026-11-10T14:32:08.013Z' },
  metadata: { title: 'metadata.json', type: 'JSON DATA', meta: 'JSON · 设备及采集参数 · 18 KB', data: '{\n  "device": "reGoggles-A1B2",\n  "modules": ["Camera1", "Camera2", "IMU"],\n  "captureStartedAt": "2026-11-10T14:32:08Z"\n}' }
};
const openDrawerFile = (kind, fromFolder = false) => {
  const file = drawerFiles[kind];
  if (!file) return;
  const list = document.querySelector('[data-drawer-file-list-view]');
  const preview = document.querySelector('[data-drawer-file-detail]');
  const title = document.querySelector('[data-drawer-file-title]');
  const type = document.querySelector('[data-drawer-file-type]');
  const image = document.querySelector('[data-drawer-file-image]');
  const meta = document.querySelector('[data-drawer-file-meta]');
  const visual = document.querySelector('[data-drawer-file-visual]');
  const audioWave = document.querySelector('[data-drawer-audio-wave]');
  const controls = document.querySelector('[data-drawer-media-controls]');
  const folderSummary = document.querySelector('[data-drawer-folder-summary]');
  const folderFiles = document.querySelector('[data-drawer-folder-files]');
  const dataPreview = document.querySelector('[data-drawer-data-preview]');
  const dataPreviewKind = document.querySelector('[data-drawer-data-preview-kind]');
  const dataPreviewContent = document.querySelector('[data-drawer-data-preview-content]');
  const download = document.querySelector('[data-download-drawer-file]');
  const back = preview.querySelector('[data-close-drawer-file]');
  const head = preview.querySelector('.drawer-file-detail-head');
  if (back && head) head.prepend(back);
  stopDrawerMedia();
  drawerFileOpenedFromFolder = fromFolder;
  drawerMediaKind = file.media || null;
  drawerMediaSeconds = 0;
  title.textContent = file.title;
  type.textContent = file.type;
  meta.textContent = file.meta;
  type.hidden = !file.type;
  image.src = file.image || '';
  image.alt = `${file.title} 预览`;
  folderSummary.hidden = !file.folder;
  folderFiles.hidden = !file.folder;
  visual.hidden = Boolean(file.folder || file.data);
  dataPreview.hidden = !file.data;
  if (file.data) {
    dataPreviewKind.textContent = file.type;
    dataPreviewContent.textContent = file.data;
  }
  image.hidden = !file.image || file.media === 'audio';
  audioWave.hidden = file.media !== 'audio';
  controls.hidden = !drawerMediaKind;
  visual.classList.toggle('is-audio', file.media === 'audio');
  visual.classList.toggle('is-video', file.media === 'video');
  const selectedFolderFiles = document.querySelectorAll('[data-folder-file-select]:checked').length;
  download.textContent = file.folder ? (selectedFolderFiles ? `导出所选（${selectedFolderFiles}）` : '导出整个文件夹') : '下载到电脑';
  download.classList.toggle('drawer-download-icon', !file.folder);
  download.classList.toggle('drawer-download-overlay', !file.folder && !file.media);
  if (!file.folder) {
    download.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/></svg>';
    download.setAttribute('aria-label', '下载到电脑');
    download.title = '下载到电脑';
    if (file.media) controls.append(download);
    else if (file.data) dataPreview.append(download);
    else visual.append(download);
  } else {
    download.removeAttribute('aria-label');
    download.removeAttribute('title');
    preview.insertBefore(download, document.querySelector('[data-drawer-download-feedback]'));
  }
  updateDrawerMedia();
  list.hidden = true;
  preview.hidden = false;
  preview.scrollIntoView({ behavior: 'auto', block: 'start' });
};
document.querySelectorAll('[data-drawer-file]').forEach(button => button.addEventListener('click', () => openDrawerFile(button.dataset.drawerFile)));
document.querySelectorAll('[data-drawer-folder-file]').forEach((button) => {
  const row = document.createElement('div');
  row.className = 'drawer-folder-file-row';
  button.parentNode.insertBefore(row, button);
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.dataset.folderFileSelect = button.dataset.drawerFolderFile;
  checkbox.setAttribute('aria-label', `选择 ${button.querySelector('span')?.firstChild?.textContent?.trim() || '文件'}`);
  row.append(checkbox, button);
  checkbox.addEventListener('change', () => {
    const count = document.querySelectorAll('[data-folder-file-select]:checked').length;
    const download = document.querySelector('[data-download-drawer-file]');
    if (download) download.textContent = count ? `导出所选（${count}）` : '导出整个文件夹';
    row.classList.toggle('is-selected', checkbox.checked);
  });
});
document.querySelectorAll('[data-drawer-folder-file]').forEach(button => button.addEventListener('click', () => openDrawerFile(button.dataset.drawerFolderFile, true)));
document.querySelector('[data-close-drawer-file]')?.addEventListener('click', () => {
  stopDrawerMedia();
  if (drawerFileOpenedFromFolder) {
    openDrawerFile('folder');
    return;
  }
  document.querySelector('[data-drawer-file-detail]').hidden = true;
  document.querySelector('[data-drawer-file-list-view]').hidden = false;
});
document.querySelector('[data-drawer-media-toggle]')?.addEventListener('click', () => {
  if (!drawerMediaKind) return;
  const toggle = document.querySelector('[data-drawer-media-toggle]');
  const icon = document.querySelector('[data-drawer-media-icon]');
  if (drawerMediaTimer) {
    stopDrawerMedia();
    return;
  }
  if (drawerMediaSeconds >= drawerMediaDurations[drawerMediaKind]) drawerMediaSeconds = 0;
  toggle.classList.add('is-playing');
  icon.textContent = 'Ⅱ';
  drawerMediaTimer = window.setInterval(() => {
    drawerMediaSeconds = Math.min(drawerMediaSeconds + 1, drawerMediaDurations[drawerMediaKind]);
    updateDrawerMedia();
    if (drawerMediaSeconds >= drawerMediaDurations[drawerMediaKind]) stopDrawerMedia();
  }, 260);
});
document.querySelector('[data-download-drawer-file]')?.addEventListener('click', () => {
  const feedback = document.querySelector('[data-drawer-download-feedback]');
  const folderOpen = !document.querySelector('[data-drawer-folder-files]')?.hidden;
  const count = document.querySelectorAll('[data-folder-file-select]:checked').length;
  feedback.textContent = folderOpen ? (count ? `已开始导出所选 ${count} 个文件` : '已开始导出整个文件夹') : '已开始下载到电脑';
  setTimeout(() => { feedback.textContent = ''; }, 2200);
});

let activeLogLevel = 'ALL';
const filterDeviceLogs = () => {
  const query = (document.querySelector('[data-log-search]')?.value || '').trim().toLowerCase();
  let visibleCount = 0;
  document.querySelectorAll('[data-log-window] p[data-level]').forEach(row => {
    const visible = (activeLogLevel === 'ALL' || row.dataset.level === activeLogLevel) && (!query || row.textContent.toLowerCase().includes(query));
    row.hidden = !visible;
    if (visible) visibleCount += 1;
  });
  const empty = document.querySelector('[data-log-empty]');
  if (empty) empty.hidden = visibleCount !== 0;
};
document.querySelectorAll('[data-log-level]').forEach(button => button.addEventListener('click', () => {
  activeLogLevel = button.dataset.logLevel;
  document.querySelectorAll('[data-log-level]').forEach(item => item.classList.toggle('is-active', item === button));
  filterDeviceLogs();
}));
document.querySelector('[data-log-search]')?.addEventListener('input', filterDeviceLogs);
document.querySelector('[data-log-download]')?.addEventListener('click', () => {
  const toast = document.querySelector('[data-log-toast]');
  if (toast) toast.textContent = '已生成 reGoggles-A1B2 日志文件';
  setTimeout(() => { if (toast) toast.textContent = ''; }, 1800);
});

document.querySelector('#email-form').addEventListener('submit', event => {
  event.preventDefault();
  const input = document.querySelector('#email');
  const error = document.querySelector('#email-error');
  if (!input.value || !input.validity.valid) {
    error.textContent = '请输入有效的邮箱地址';
    input.focus();
    return;
  }
  error.textContent = '';
  authState.email = input.value.trim().toLowerCase();
  authState.registered = authState.email === REGISTERED_EMAIL;
  authState.purpose = 'login';
  resetCodeButton();
  document.querySelector('#verification-code').value = '';
  document.querySelector('#verify-submit').disabled = true;
  showAuthView('verify');
});

document.querySelector('#verification-code').addEventListener('input', event => {
  event.target.value = event.target.value.replace(/\D/g, '').slice(0, 6);
  document.querySelector('#verify-submit').disabled = event.target.value.length !== 6;
});

document.querySelector('#verify-form').addEventListener('submit', event => {
  event.preventDefault();
  const code = document.querySelector('#verification-code').value;
  const error = document.querySelector('#code-error');
  if (code !== DEMO_CODE) {
    error.textContent = '验证码错误，请输入 246810';
    return;
  }
  error.textContent = '';
  clearInterval(codeTimer);
  if (authState.registered && authState.purpose === 'login') { isLoggedIn = true; showScreen('console'); }
  else showAuthView('set-password');
});

document.querySelector('#password-form').addEventListener('submit', event => {
  event.preventDefault();
  const password = document.querySelector('#login-password').value;
  const agreed = document.querySelector('#login-agree').checked;
  const error = document.querySelector('#password-error');
  if (!agreed) {
    error.textContent = '请先同意用户协议和隐私政策';
    return;
  }
  if (!authState.registered || password !== DEMO_PASSWORD) {
    error.textContent = '邮箱或密码不正确';
    return;
  }
  error.textContent = '';
  isLoggedIn = true;
  showScreen('console');
});

document.querySelector('#set-password-form').addEventListener('submit', event => {
  event.preventDefault();
  const password = document.querySelector('#new-password').value;
  const confirmation = document.querySelector('#confirm-password').value;
  const error = document.querySelector('#set-password-error');
  if (!/^(?=.*[A-Za-z])(?=.*\d).{8,16}$/.test(password)) {
    error.textContent = '请输入 8–16 位且同时包含字母和数字的密码';
    return;
  }
  if (password !== confirmation) {
    error.textContent = '两次输入的密码不一致';
    return;
  }
  error.textContent = '';
  isLoggedIn = true;
  showScreen('console');
});

function updateLivePreviewFormat() {
  const dual = livePreviewMode === 'dual';
  const activeCamCfg = (appCameraSettings && appCameraSettings.camera1) ? appCameraSettings.camera1 : appCameraSettings;
  const resolution = dual ? '双路 360p' : (activeCamCfg.resolution || '1920×1080');
  const frameRate = dual ? '30 fps' : (activeCamCfg.frameRate || '30 fps');
  document.querySelector('#preview-resolution').textContent = `${resolution} · ${frameRate.replace(' ', '')}`;
  document.querySelector('#preview-bitrate').textContent = dual ? '2.6 Mbps' : '3.0 Mbps';
  document.querySelector('#preview-codec').textContent = activeCamCfg.videoCodec || 'H.264';
}

function setLivePreviewMode(mode) {
  livePreviewMode = mode;
  document.querySelectorAll('[data-preview-mode]').forEach(button => button.classList.toggle('is-active', button.dataset.previewMode === mode));
  document.querySelector('#video-viewport').classList.toggle('is-dual', mode === 'dual');
  document.querySelector('.feed-camera1').hidden = mode === 'camera2';
  document.querySelector('.feed-camera2').hidden = mode === 'camera1';
  document.querySelector('#dual-warning').hidden = mode !== 'dual';
  updateLivePreviewFormat();
}

document.addEventListener('click', event => {
  const language = event.target.closest('[data-language]');
  if (language) {
    document.querySelectorAll('[data-language] i').forEach(icon => icon.textContent = '');
    language.querySelector('i').textContent = '✓';
    document.querySelector('#profile-language-value').textContent = language.dataset.language;
    localStorage.setItem('regoggles-language', language.dataset.language);
    return;
  }
  const previewState = event.target.closest('[data-connect-preview]');
  if (previewState) {
    showScreen('console');
    showConnectStep(previewState.dataset.connectPreview, false);
    return;
  }
  const previewMode = event.target.closest('[data-preview-mode]');
  if (previewMode) {
    if (previewMode.tagName === 'BUTTON') setLivePreviewMode(previewMode.dataset.previewMode);
    return;
  }
  const previewAction = event.target.closest('[data-preview-action]');
  if (previewAction) {
    const action = previewAction.dataset.previewAction;
    const toast = document.querySelector('#preview-toast');
    if (!wifiConnected) {
      toast.textContent = '请先连接眼镜 Wi‑Fi';
      setTimeout(() => toast.textContent = '', 1600);
      return;
    }
    if (action === 'photo') {
      toast.textContent = '照片已保存到设备文件';
      const feedback = document.querySelector('#photo-feedback');
      previewAction.classList.add('is-captured');
      feedback.classList.remove('is-visible');
      void feedback.offsetWidth;
      feedback.classList.add('is-visible');
      setTimeout(() => previewAction.classList.remove('is-captured'), 700);
      setTimeout(() => toast.textContent = '', 1600);
    }
    if (action === 'fullscreen') {
      previewAction.classList.toggle('is-active');
      toast.textContent = previewAction.classList.contains('is-active') ? '已进入全屏预览' : '已退出全屏预览';
      setTimeout(() => toast.textContent = '', 1600);
    }
    if (action === 'record') {
      const recording = previewAction.classList.toggle('is-recording');
      const badge = document.querySelector('#recording-badge');
      const label = previewAction.querySelector('span');
      clearInterval(previewRecordTimer);
      badge.hidden = !recording;
      label.textContent = recording ? '停止录制' : '开始录制';
      if (recording) {
        previewRecordSeconds = 0;
        document.querySelector('#preview-record-time').textContent = '00:00';
        previewRecordTimer = setInterval(() => {
          previewRecordSeconds += 1;
          document.querySelector('#preview-record-time').textContent = `${String(Math.floor(previewRecordSeconds / 60)).padStart(2, '0')}:${String(previewRecordSeconds % 60).padStart(2, '0')}`;
        }, 1000);
      } else {
        toast.textContent = '录制已停止，文件已保存';
        setTimeout(() => toast.textContent = '', 1600);
      }
    }
    return;
  }
  const provider = event.target.closest('[data-provider]');
  if (provider) {
    authState.email = `${provider.dataset.provider.toLowerCase()}@oauth.example`;
    authState.registered = false;
    authState.purpose = 'signup';
    showAuthView('set-password');
    return;
  }
  const wifiGo = event.target.closest('[data-wifi-go]');
  if (wifiGo) {
    const next = wifiGo.dataset.wifiGo;
    if (next === 'sta-connecting' && !document.querySelector('#sta-password').value) {
      document.querySelector('#sta-password').focus();
      return;
    }
    if (next === 'connected') document.querySelector('#wifi-success-detail').innerHTML = 'AP 直连 · 192.168.4.1<br>无互联网，但可以预览、导出和本地升级。';
    showWifiStep(next);
    return;
  }
  const wifiBack = event.target.closest('[data-wifi-back]');
  if (wifiBack) {
    showWifiStep(wifiBack.dataset.wifiBack);
    return;
  }
  const wifiPreference = event.target.closest('[data-wifi-preference]');
  if (wifiPreference) {
    const mode = wifiPreference.dataset.wifiPreference;
    document.querySelectorAll('[data-wifi-preference]').forEach(button => button.classList.toggle('is-active', button === wifiPreference));
    const toast = document.querySelector('#settings-toast');
    toast.textContent = `已保存 ${mode === 'ap' ? 'AP 直连' : 'STA 局域网'}偏好`;
    setTimeout(() => toast.textContent = '', 1600);
    if (wifiConnected) showMessage('切换 Wi‑Fi 模式？', '切换偏好将断开当前 Wi‑Fi 连接。确认后可在“管理连接”中按新模式重新连接。');
    return;
  }
  const network = event.target.closest('[data-ssid]');
  if (network) {
    document.querySelector('#sta-ssid').value = network.dataset.ssid;
    showWifiStep('sta-password');
    return;
  }
  const copyButton = event.target.closest('[data-copy]');
  if (copyButton) {
    copyButton.setAttribute('aria-label', '已复制');
    copyButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
    copyButton.classList.add('is-copied');
    setTimeout(() => {
      copyButton.setAttribute('aria-label', copyButton.dataset.copy === 'reGoggles-A1B2' ? '复制网络名称' : '复制动态密码');
      copyButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
      copyButton.classList.remove('is-copied');
    }, 1200);
    return;
  }
  const passwordToggle = event.target.closest('[data-toggle-password]');
  if (passwordToggle) {
    const input = document.querySelector(`#${passwordToggle.dataset.togglePassword}`);
    input.type = input.type === 'password' ? 'text' : 'password';
    passwordToggle.setAttribute('aria-label', input.type === 'password' ? '显示密码' : '隐藏密码');
    return;
  }
  const device = event.target.closest('[data-device]');
  if (device) {
    selectedDevice = device.dataset.device;
    document.querySelector('#connected-name').textContent = `reGoggles-${device.dataset.device}`;
    document.querySelector('#connecting-name').textContent = `reGoggles-${device.dataset.device}`;
    showConnectStep('connecting');
    return;
  }
  const switchDevice = event.target.closest('[data-switch-device]');
  if (switchDevice) {
    const id = switchDevice.dataset.switchDevice;
    document.querySelector('#active-device-name').textContent = `reGoggles-${id}`;
    filesScreen.querySelector('.storage-summary').hidden = id !== 'A1B2';
    document.querySelector('#export-task').hidden = id !== 'A1B2';
    document.querySelector('#active-device-status').textContent = switchDevice.dataset.deviceStatus;
    document.querySelector('#device-serial').textContent = `RG26-${id}`;
    document.querySelector('#device-connection').textContent = switchDevice.dataset.deviceStatus.startsWith('Wi-Fi') ? 'Wi-Fi' : 'BLE';
    document.querySelectorAll('[data-switch-device]').forEach(item => {
      const current = item === switchDevice;
      item.classList.toggle('is-current', current);
      item.querySelector('b').textContent = current ? '当前' : '切换';
    });
    applyFileFilters();
    closeSheets();
    const toast = document.querySelector('#device-toast');
    toast.textContent = `已切换至 reGoggles-${id}`;
    setTimeout(() => toast.textContent = '', 1800);
    return;
  }
  const reconnectDevice = event.target.closest('[data-reconnect-device]');
  if (reconnectDevice) {
    reconnectDevice.querySelector('b').textContent = '重连中…';
    setTimeout(() => reconnectDevice.querySelector('b').textContent = '重连', 1800);
    return;
  }
  const filter = event.target.closest('[data-file-filter]');
  if (filter) {
    document.querySelectorAll('[data-file-filter]').forEach(button => button.classList.toggle('is-active', button === filter));
    applyFileFilters();
    return;
  }
  const exportFilter = event.target.closest('[data-export-filter]');
  if (exportFilter) {
    document.querySelectorAll('[data-export-filter]').forEach(button => button.classList.toggle('is-active', button === exportFilter));
    applyFileFilters();
    return;
  }
  const childPreview = event.target.closest('[data-child-preview]');
  if (childPreview) {
    const type = childPreview.dataset.childPreview;
    if (!wifiConnected) {
      showFileWifiPrompt('预览设备文件');
      return;
    }
    if (type === 'video') showMessage('视频流式预览', '支持播放、暂停和进度拖拽。视频将直接从眼镜读取，不会下载到手机。');
    if (type === 'csv') showMessage('传感器数据预览', '显示列名、前 20 行采样数据、采样率和总行数。');
    if (type === 'json') showMessage('采集元信息', '设备型号 RG-01 · 固件 v1.0.0 · 双目 + IMU + TOF · 包含 6 个文件。');
    return;
  }
  const fileRow = event.target.closest('.file-row');
  if (fileRow) {
    if (document.querySelector('.files-screen').classList.contains('is-selecting')) {
      fileRow.classList.toggle('is-selected');
      updateFileSelection();
      return;
    }
    const kind = fileRow.dataset.filePreview;
    const isDeviceFile = fileRow.dataset.exportState !== 'exported';
    if (isDeviceFile && !wifiConnected) {
      showFileWifiPrompt('浏览设备文件');
      return;
    }
    const names = { folder: 'Capture_20261110_143208', video: 'VID_20261110_135512.mp4', image: 'IMG_20261110_132847.jpg', audio: 'AUD_20261110_125903.wav' };
    const labels = { folder: 'MULTIMODAL FOLDER', video: 'MP4 VIDEO', image: 'JPEG IMAGE', audio: 'WAV AUDIO' };
    document.querySelector('#file-preview-title').textContent = names[kind];
    document.querySelector('#file-preview-type').textContent = labels[kind];
    document.querySelectorAll('[data-preview-kind]').forEach(panel => { panel.hidden = panel.dataset.previewKind !== kind; });
    document.querySelector('#folder-children').hidden = kind !== 'folder';
    folderChildren.querySelectorAll('input:checked').forEach(input => { input.checked = false; });
    updatePreviewExport();
    filePreviewSheet.hidden = false;
    scrim.hidden = false;
    return;
  }
  const capture = event.target.closest('[data-capture]');
  if (capture) {
    const toast = document.querySelector('#device-toast');
    const label = capture.querySelector('i');
    capture.classList.remove('is-triggered');
    void capture.offsetWidth;
    capture.classList.add('is-triggered');
    label.textContent = '已拍照';
    toast.textContent = '拍照成功，缩略图已保存到文件';
    setTimeout(() => {
      capture.classList.remove('is-triggered');
      label.textContent = '拍照';
    }, 800);
    setTimeout(() => toast.textContent = '', 1800);
    return;
  }
  const captureToggle = event.target.closest('[data-toggle-capture]');
  if (captureToggle) {
    const type = captureToggle.dataset.toggleCapture;
    const label = captureToggle.querySelector('i');
    const toast = document.querySelector('#device-toast');
    const running = captureToggle.classList.toggle('is-running');
    clearInterval(captureTimers.get(captureToggle));
    if (!running) {
      label.textContent = type;
      toast.textContent = `${type}已停止并保存`;
    } else if (type === '扬声器') {
      label.textContent = '停止播放';
      toast.textContent = '扬声器开始播放';
    } else {
      let seconds = 0;
      label.textContent = '00:00';
      captureTimers.set(captureToggle, setInterval(() => {
        seconds += 1;
        label.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
      }, 1000));
      toast.textContent = '';
    }
    setTimeout(() => toast.textContent = '', 1800);
    return;
  }
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  if (action === 'skip-login') showScreen('console');
  if (action === 'open-connect') showConnectStep('prep');
  if (action === 'show-connection-help') showConnectStep('prep');
  if (action === 'start-scan' || action === 'rescan' || action === 'grant-permission') showConnectStep('scanning');
  if (action === 'retry-connect') {
    document.querySelector('#connecting-name').textContent = `reGoggles-${selectedDevice}`;
    showConnectStep('connecting');
  }
  if (action === 'close-sheet' || action === 'close-message') closeSheets();
  if (action === 'audio-toggle') {
    const button = event.target.closest('[data-action="audio-toggle"]');
    const controls = button.closest('.audio-controls');
    const playing = button.classList.toggle('is-playing');
    button.setAttribute('aria-label', playing ? '暂停音频' : '播放音频');
    button.innerHTML = playing ? '<svg viewBox="0 0 24 24"><path d="M8 7h3v10H8zM13 7h3v10h-3z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M9 7l8 5-8 5z"/></svg>';
    controls.querySelector('.audio-progress i').style.width = playing ? '32%' : '0';
    controls.querySelector('time').textContent = playing ? '00:34 / 01:46' : '00:00 / 01:46';
  }
  if (action === 'enter-console') {
    wifiConnected = false;
    wifiReturnScreen = 'connected';
    showWifiStep('mode');
  }
  if (action === 'show-help') showMessage('连接帮助', '开启眼镜后，点击“添加设备”。App 会扫描附近的 reGoggles，并在底部面板显示结果。');
  if (action === 'show-profile') {
    syncBottomNav('show-profile');
    renderProfileState();
    showScreen('profile');
  }
  if (action === 'profile-login') showScreen('login');
  if (action === 'open-profile-detail') {
    const target = event.target.closest('[data-profile-target]').dataset.profileTarget;
    const titles = { personal: '个人资料', language: '语言', notifications: '消息通知', password: '修改密码', delete: '注销账号', help: '帮助与反馈', about: '关于 reGoggles' };
    document.querySelectorAll('[data-profile-view]').forEach(view => view.hidden = view.dataset.profileView !== target);
    document.querySelector('#profile-detail-title').textContent = titles[target];
    document.querySelector('#profile-detail-save').hidden = !['personal', 'language'].includes(target);
    showScreen('profile-detail');
  }
  if (action === 'close-profile-detail') showScreen('profile');
  if (action === 'save-profile-detail') {
    const name = document.querySelector('#profile-name').value.trim() || 'Alex Johnson';
    document.querySelector('.profile-identity h2').textContent = name;
    showScreen('profile');
  }
  if (action === 'profile-permissions') showMessage('权限管理', '可在系统设置中管理蓝牙、局域网、相册、麦克风和通知权限。');
  if (action === 'profile-follow') showMessage('关注我们', '访问 Seeed Studio 官方社区，了解 reGoggles 的最新动态与教程。');
  if (action === 'profile-policies') showMessage('协议与政策', '查看《用户协议》和《隐私政策》。');
  if (action === 'profile-logout') { isLoggedIn = false; showScreen('login'); }
  if (action === 'clear-cache') {
    document.querySelectorAll('#cache-size,#about-cache-size').forEach(node => node.textContent = '0 MB');
    const toast = document.querySelector('.profile-screen.is-active .settings-toast') || document.querySelector('#profile-toast');
    toast.textContent = '缓存已清除'; setTimeout(() => toast.textContent = '', 1500);
  }
  if (action === 'mark-all-read') {
    document.querySelectorAll('.notification-list button').forEach(item => item.style.opacity = '.55');
    document.querySelectorAll('.profile-screen [data-profile-target="notifications"] :is(em, i)').forEach(indicator => indicator.hidden = true);
    event.target.textContent = '已全部读取';
  }
  if (action === 'send-profile-code') { event.target.textContent = '60s'; event.target.disabled = true; }
  if (action === 'update-profile-password') showMessage('密码已更新', '下次登录时请使用新密码。');
  if (action === 'confirm-delete-account') showMessage('注销确认', '原型不会真实删除账号。正式 App 中需再次输入验证码确认。');
  if (action === 'submit-feedback') showMessage('反馈已提交', '感谢你的建议，我们会尽快处理。');
  if (action === 'check-app-update') showMessage('已是最新版本', '当前 App 版本为 v1.0.0。');
  if (action === 'show-device-settings') {
    cameraSettingsFromPreview = false;
    showDeviceSettingsPanel();
    showScreen('device-settings');
  }
  if (action === 'close-device-settings') {
    if (cameraSettingsFromPreview) {
      cameraSettingsFromPreview = false;
      showScreen('live-preview');
    } else if (document.querySelector('[data-settings-menu]').hidden) showDeviceSettingsPanel();
    else showScreen('connected');
  }
  if (action === 'rename-device') {
    renameSheet.hidden = false;
    scrim.hidden = false;
    document.querySelector('#rename-device-input').value = document.querySelector('#settings-name-value').textContent;
  }
  if (action === 'save-device-name') {
    const value = document.querySelector('#rename-device-input').value.trim();
    if (value) {
      document.querySelector('#settings-device-name').textContent = value;
      document.querySelector('#settings-name-value').textContent = value;
      document.querySelector('#active-device-name').textContent = value;
    }
    closeSheets();
    const toast = document.querySelector('#settings-toast');
    toast.textContent = '设备名称已更新';
    setTimeout(() => toast.textContent = '', 1600);
  }
  if (action === 'manage-wifi') {
    wifiReturnScreen = 'device-settings';
    showWifiStep('mode');
  }
  if (action === 'show-ota') showScreen('ota');
  if (action === 'close-ota') showScreen('device-settings');
  if (action === 'confirm-message') {
    const fn = messageConfirmHandler;
    messageConfirmHandler = null;
    closeSheets();
    if (fn) fn();
  }
  if (action === 'factory-reset') {
    showMessage(
      '恢复出厂设置？',
      '将清除设备中的网络配置、配对信息和采集配置。设备会重启并进入等待配网状态，此操作无法撤销。',
      {
        confirmLabel: '确认恢复',
        danger: true,
        onConfirm: () => {
          const toast = document.querySelector('#device-toast');
          if (toast) {
            toast.textContent = '已下发恢复出厂设置指令';
            setTimeout(() => { toast.textContent = ''; }, 2000);
          }
        },
      },
    );
  }
  if (action === 'unpair-device') {
    showMessage(
      '解绑设备？',
      '设备会从当前 App 中移除，并同步清除本地绑定信息。',
      {
        confirmLabel: '确认解绑',
        danger: true,
        onConfirm: () => {
          const toast = document.querySelector('#device-toast');
          if (toast) {
            toast.textContent = '已解绑当前设备';
            setTimeout(() => { toast.textContent = ''; }, 2000);
          }
        },
      },
    );
  }
  if (action === 'local-firmware') showMessage('选择本地固件包', 'AP 直连模式支持在无互联网环境下选择经过签名校验的本地固件包。');
  if (action === 'start-ota') {
    if (!wifiConnected) {
      wifiReturnScreen = 'ota';
      showWifiStep('mode');
    } else {
      const progress = document.querySelector('#ota-progress');
      const button = document.querySelector('[data-action="start-ota"]');
      progress.hidden = false;
      button.disabled = true;
      button.textContent = '更新进行中';
      let percent = 0;
      let phase = 0;
      clearInterval(otaTimer);
      otaTimer = setInterval(() => {
        percent += 5;
        if (percent > 100) {
          phase += 1;
          percent = 0;
          document.querySelectorAll('.ota-progress>div span').forEach((item, index) => item.classList.toggle('is-active', index === phase));
          if (phase === 1) {
            document.querySelector('#ota-stage-title').textContent = '传输到设备';
            document.querySelector('#ota-stage-detail').textContent = '正在通过 Wi‑Fi 发送固件包…';
          } else if (phase === 2) {
            document.querySelector('#ota-stage-title').textContent = '设备安装并重启';
            document.querySelector('#ota-stage-detail').textContent = '等待设备完成安装并通过蓝牙重新上线…';
          } else {
            clearInterval(otaTimer);
            document.querySelector('#ota-stage-title').textContent = '更新完成';
            document.querySelector('#ota-stage-detail').textContent = '设备已重新连接，当前固件版本 v1.1.0。';
            document.querySelector('#ota-stage-percent').textContent = '100%';
            document.querySelector('#ota-progress-bar').style.width = '100%';
            button.textContent = '更新成功';
            return;
          }
        }
        document.querySelector('#ota-stage-percent').textContent = `${percent}%`;
        document.querySelector('#ota-progress-bar').style.width = `${percent}%`;
      }, 180);
    }
  }
  if (action === 'show-wifi') {
    wifiReturnScreen = event.target.closest('.files-screen') ? 'files' : 'live-preview';
    showWifiStep('mode');
  }
  if (action === 'connect-file-wifi') {
    wifiReturnScreen = 'files';
    showWifiStep('mode');
  }
  if (action === 'open-live-preview') {
    showScreen('live-preview');
    document.querySelector('#wifi-required').hidden = wifiConnected;
  }
  if (action === 'close-live-preview') showScreen('connected');
  if (action === 'show-capture-parameters') {
    cameraSettingsFromPreview = Boolean(event.target.closest('.live-preview-screen.studio-live'));
    showScreen('device-settings');
    showDeviceSettingsPanel('camera');
  }
  if (action === 'open-device-menu') {
    deviceSwitchSheet.hidden = false;
    connectSheet.hidden = true;
    messageSheet.hidden = true;
    filePreviewSheet.hidden = true;
    wifiSheet.hidden = true;
    scrim.hidden = false;
  }
  if (action === 'add-another-device') showConnectStep('prep');
  if (action === 'show-files') {
    showScreen('files');
  }
  if (action === 'show-console') showScreen('connected');
  if (action === 'export-selected' || action === 'export-preview') {
    if (action === 'export-selected' && document.querySelector('[data-export-filter].is-active')?.dataset.exportFilter === 'exported') return;
    const isFolderExport = action === 'export-preview' && !folderChildren.hidden;
    const children = isFolderExport ? selectedChildren() : [];
    if (!wifiConnected) {
      showFileWifiPrompt('导出设备文件');
    }
    else showMessage('已加入导出任务', children.length
      ? `已选文件：${children.join('、')}`
      : isFolderExport
        ? '未选择子文件，将导出整个文件夹。任务会在后台继续，并支持断点续传。'
        : '视频和图片保存到系统相册；CSV 与 JSON 保存到 App 文件。任务会在后台继续，并支持断点续传。');
  }
  if (action === 'toggle-export') {
    exportPaused = !exportPaused;
    const button = document.querySelector('[data-action="toggle-export"]');
    button.innerHTML = exportPaused ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7Z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg>';
    button.setAttribute('aria-label', exportPaused ? '继续导出' : '暂停导出');
    document.querySelector('#export-task-title').textContent = exportPaused ? '导出已暂停 · 可断点续传' : '正在导出 Capture_143208';
    document.querySelector('#export-task-detail').textContent = exportPaused ? '已保存进度 68% · Wi‑Fi 恢复后可继续' : '68% · 12.4 MB/s · 剩余 24 秒';
  }
  if (action === 'cancel-selection') document.querySelector('#select-files').click();
  if (action === 'share-preview') showMessage('系统分享', '文件导出完成后，将调用系统分享面板。');
  if (action === 'delete-selected' || action === 'delete-preview') {
    const deletingLocalFile = action === 'delete-selected' && document.querySelector('[data-export-filter].is-active')?.dataset.exportFilter === 'exported';
    showMessage('确认删除', deletingLocalFile
      ? '删除后将从手机本地移除此文件，不影响眼镜内的原始文件。此原型不执行真实删除。'
      : '删除会移除眼镜内的原始文件，且无法恢复。此原型不执行真实删除。');
  }
  if (action === 'wifi-done') {
    wifiConnected = true;
    closeSheets();
    document.querySelectorAll('[data-action="show-wifi"]').forEach(previewButton => {
      if (previewButton.closest('.preview-entry')) previewButton.textContent = '已连接';
      previewButton.classList.add('is-connected');
    });
    document.querySelector('#wifi-required').hidden = true;
    document.querySelector('#current-network-name').textContent = 'reGoggles-A1B2 · AP 直连';
    document.querySelector('#ota-wifi-check').classList.add('is-ready');
    document.querySelector('#ota-wifi-check').querySelector('i').textContent = '✓';
    document.querySelector('#ota-wifi-check').querySelector('em').textContent = 'AP 直连 · 86 Mbps';
    document.querySelector('[data-action="start-ota"]').textContent = '开始更新';
    showScreen(wifiReturnScreen);
  }
});

document.querySelector('#send-code').addEventListener('click', startCodeCountdown);
document.querySelector('#edit-email').addEventListener('click', () => {
  resetCodeButton();
  showAuthView('entry');
  document.querySelector('#email').focus();
});
document.querySelector('#use-password').addEventListener('click', () => showAuthView('password'));
document.querySelector('#use-code').addEventListener('click', () => showAuthView('verify'));
document.querySelector('#forgot-password').addEventListener('click', () => {
  authState.purpose = 'reset';
  resetCodeButton();
  document.querySelector('#verification-code').value = '';
  document.querySelector('#verify-submit').disabled = true;
  showAuthView('verify');
});
document.querySelector('#auth-back').addEventListener('click', () => showAuthView('entry'));
document.querySelector('#select-files').addEventListener('click', event => {
  const screen = document.querySelector('.files-screen');
  const selecting = screen.classList.toggle('is-selecting');
  event.currentTarget.textContent = selecting ? '完成' : '选择';
  document.querySelector('#selection-toolbar').hidden = !selecting;
  if (!selecting) {
    document.querySelectorAll('.file-row.is-selected').forEach(row => row.classList.remove('is-selected'));
    applyFileFilters();
  }
});

document.querySelectorAll('.capture-dropdown input:not(:disabled)').forEach(input => {
  input.closest('label').addEventListener('pointerdown', () => {
    const scroll = document.querySelector('.settings-scroll');
    input.dataset.scrollTop = scroll.scrollTop;
  });
  input.addEventListener('change', () => {
    const selected = ['Camera 1'];
    if (document.querySelector('#capture-imu').checked) selected.push('IMU');
    if (document.querySelector('#capture-camera2').checked) selected.push('Camera 2');
    document.querySelector('#capture-selection-summary').textContent = selected.join('、');
    const scroll = document.querySelector('.settings-scroll');
    const scrollTop = Number(input.dataset.scrollTop || scroll.scrollTop);
    requestAnimationFrame(() => { scroll.scrollTop = scrollTop; });
    const toast = document.querySelector('#settings-toast');
    toast.textContent = '采集种类已同步到设备';
    setTimeout(() => toast.textContent = '', 1600);
  });
});

document.querySelectorAll('a[href="#"]').forEach(link => link.addEventListener('click', event => event.preventDefault()));

scrim.addEventListener('click', closeSheets);

// The prototype starts signed out. Apply the account state on initial load as
// well as when the user enters the profile tab, including after a refresh.
const savedLanguage = localStorage.getItem('regoggles-language') || '简体中文';
document.querySelector('#profile-language-value').textContent = savedLanguage;
document.querySelectorAll('[data-language]').forEach(button => {
  button.querySelector('i').textContent = button.dataset.language === savedLanguage ? '✓' : '';
});
renderProfileState();

const appCameraForm = document.querySelector('[data-app-camera-form]');
if (appCameraForm) {
  const cameraKeys = ['resolution', 'videoCodec', 'frameRate'];
  const defaultCameraSettings = {
    camera1: { resolution: '1920×1080', videoCodec: 'H.264', frameRate: '30 fps' },
    camera2: { resolution: '1280×720', videoCodec: 'H.264', frameRate: '30 fps' },
  };
  const validRes = ['1280×720', '1920×1080', '3840×2160'];
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('regoggles-app-camera-settings')) || {}; } catch {}
  const normalizeCam = (def, raw) => {
    const merged = { ...def, ...(raw || {}) };
    if (!validRes.includes(merged.resolution)) merged.resolution = def.resolution;
    return merged;
  };
  appCameraSettings = {
    camera1: normalizeCam(defaultCameraSettings.camera1, saved.camera1),
    camera2: normalizeCam(defaultCameraSettings.camera2, saved.camera2),
  };
  let currentCam = 'camera1';
  const loadCamToForm = (cam) => {
    currentCam = cam;
    cameraKeys.forEach(key => {
      const el = appCameraForm.elements[key];
      if (el && appCameraSettings[cam][key]) {
        el.value = appCameraSettings[cam][key];
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    appCameraForm.querySelectorAll('[data-cam-tab]').forEach(tab => {
      const on = tab.dataset.camTab === cam;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', String(on));
    });
  };
  appCameraForm.querySelectorAll('[data-cam-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
      cameraKeys.forEach(key => {
        if (appCameraForm.elements[key]) appCameraSettings[currentCam][key] = appCameraForm.elements[key].value;
      });
      loadCamToForm(tab.dataset.camTab);
      const fb = document.querySelector('[data-app-camera-feedback]');
      if (fb) fb.textContent = '';
    });
  });
  loadCamToForm('camera1');
  updateLivePreviewFormat();
  appCameraForm.addEventListener('submit', event => {
    event.preventDefault();
    cameraKeys.forEach(key => {
      if (appCameraForm.elements[key]) appCameraSettings[currentCam][key] = appCameraForm.elements[key].value;
    });
    localStorage.setItem('regoggles-app-camera-settings', JSON.stringify(appCameraSettings));
    updateLivePreviewFormat();
    const label = currentCam === 'camera1' ? 'Camera 1' : 'Camera 2';
    document.querySelector('[data-app-camera-feedback]').textContent = `${label} 参数已保存`;
  });
}
