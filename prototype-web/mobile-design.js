(() => {
  const themes = [
    { id: 'day', name: '日光工具', note: '清晰的信息分组，青柠绿强调关键操作。' },
    { id: 'night', name: '夜间仪表', note: '深色底、青色读数，突出实时状态和采集控制。' },
    { id: 'field', name: '户外档案', note: '暖白与森林绿，以图像和采集记录为主。' },
  ];
  const screens = [
    { id: 'login', title: '登录入口', reason: '品牌第一印象与账号入口' },
    { id: 'device', title: '设备控制台', reason: '连接状态、设备读数与采集操作' },
    { id: 'live', title: '实时预览', reason: '画面优先级与拍摄控制' },
    { id: 'files', title: '文件管理', reason: '图像、文件和导出状态的浏览效率' },
  ];
  const state = {
    screen: 'device',
    camera: 'camera1',
    recording: false,
    audio: false,
    filter: 'all',
    location: 'device',
    exportPaused: false,
    toast: '',
  };
  const asset = {
    glasses: 'assets/regoggles_front.png',
    lab: 'assets/thumb-lab-video.png',
    campus: 'assets/thumb-campus-photo.png',
  };
  const files = [
    { id: 'folder', title: 'Capture_20261110_143208', type: '文件夹', time: '14:32', size: '1.28 GB', image: asset.lab, badge: '6 个文件' },
    { id: 'video', title: 'VID_20261110_135512.mp4', type: '视频', time: '13:55', size: '842 MB', image: asset.lab, badge: '02:18', local: true },
    { id: 'image', title: 'IMG_20261110_132847.jpg', type: '图片', time: '13:28', size: '4.8 MB', image: asset.campus, badge: 'JPEG' },
    { id: 'audio', title: 'AUD_20261110_125903.wav', type: '音频', time: '12:59', size: '38 MB', badge: '01:46' },
  ];
  const paths = {
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    back: '<path d="m14 6-6 6 6 6"/>',
    camera: '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="14" r="3"/>',
    film: '<rect x="3" y="6" width="12" height="12" rx="2"/><path d="m15 10 6-3v10l-6-3"/>',
    mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M6 11v1a6 6 0 0 0 12 0v-1m-6 7v4m-3 0h6"/>',
    goggles: '<path d="M2 8h8v7H3a1 1 0 0 1-1-1zm12 0h8v6a1 1 0 0 1-1 1h-7zm-4 2h4M2 8l2-3m18 3-2-3"/>',
    folder: '<path d="M3 6h7l2 2h9v11H3z"/>',
    person: '<circle cx="12" cy="8" r="3.5"/><path d="M4 20c0-4 3-6 8-6s8 2 8 6"/>',
    wifi: '<path d="M3 9a14 14 0 0 1 18 0M6 13a9 9 0 0 1 12 0m-9 4a4.5 4.5 0 0 1 6 0"/><circle cx="12" cy="20" r=".6" fill="currentColor"/>',
    battery: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4M6 10h9v4H6z" fill="currentColor"/>',
    signal: '<path d="M4 20v-3m5 3v-6m5 6V9m5 11V5"/>',
    expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
    pause: '<path d="M9 5v14M15 5v14"/>',
    play: '<path d="m9 5 10 7-10 7z"/>',
    wave: '<path d="M3 11v2m4-5v8m5-13v18m5-14v10m4-7v4"/>',
  };

  const icon = (name, className = '') =>
    `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
  const button = (label, action, css = '', attrs = '') =>
    `<button type="button" class="${css}" data-action="${action}" ${attrs}>${label}</button>`;
  const pressed = value => `aria-pressed="${value}"`;
  const go = (label, screen, css = '') => button(label, 'screen:' + screen, css);

  function statusBar() {
    return `<div class="status-bar" aria-hidden="true"><strong>9:41</strong><span>${icon('signal')}${icon('wifi')}${icon('battery')}</span></div>`;
  }

  function tabBar(active) {
    return `<nav class="phone-nav" aria-label="示例应用导航">
      ${[['device', 'goggles', '控制台'], ['files', 'folder', '文件']].map(([id, glyph, label]) =>
        button(icon(glyph) + label, 'screen:' + id, 'phone-tab', active === id ? 'aria-current="page"' : '')).join('')}
      <a class="phone-tab" href="index.html?board=app-profile" target="_blank" rel="noopener" aria-label="在交互原型中打开我的">${icon('person')}我的</a>
    </nav>`;
  }

  function login() {
    return `<div class="phone-content login-screen">
      <div class="app-mast"><span class="app-mark">re</span>${go('暂不登录', 'device', 'text-action')}</div>
      <div class="login-visual">
        <span class="visual-caption"><i class="status-dot"></i> reGoggles · RG-01</span>
        <img src="${asset.glasses}" alt="reGoggles 智能眼镜">
      </div>
      <div class="login-copy">
        <h2>reGoggles</h2>
        <p>登录 SenseCraft 账号，管理设备与采集内容。</p>
      </div>
      <form class="login-form">
        <label>邮箱地址<input type="email" autocomplete="email" placeholder="name@example.com" required></label>
        <button type="submit" class="phone-primary">继续 ${icon('arrow')}</button>
      </form>
      <div class="provider-divider">或使用</div>
      <div class="provider-row" aria-label="第三方登录">
        ${[['Apple', 'google'], ['Google', 'apple'], ['GitHub', 'github']].map(([name, id]) =>
          go(`<img src="assets/${id}.svg" alt="">${name}`, 'device', 'provider')).join('')}
      </div>
      <p class="legal">继续即同意《用户协议》和《隐私政策》</p>
    </div>`;
  }

  function consoleHead() {
    return `<header class="console-head">
      <div class="screen-overline">reGoggles</div>
      <h2>设备控制台</h2>
      <span class="online-pill"><i class="status-dot"></i>已连接</span>
    </header>`;
  }

  function metrics(values, css) {
    return `<div class="${css}">${values.map(([label, value, unit]) =>
      `<div><strong>${value}${unit ? '<small>' + unit + '</small>' : ''}</strong><span>${label}</span></div>`).join('')}</div>`;
  }

  function device() {
    return `<div class="phone-content device-screen">
      ${consoleHead()}
      <div class="device-hero">
        <div class="device-id"><strong>reGoggles-A1B2</strong><span>RG26-A1B2</span></div>
        <span class="hero-battery">${icon('battery')} 86%</span>
        <img src="${asset.glasses}" alt="reGoggles 智能眼镜">
        <div class="hero-spec"><span><i class="status-dot"></i>运行正常</span><span>Camera 1 · Camera 2 · IMU</span></div>
      </div>
      ${metrics([['设备温度', '41', '°C'], ['存储占用', '67', '%'], ['连接模式', 'BLE', '']], 'device-metrics')}
      <section class="capture-section">
        <div class="section-head"><h3>采集控制</h3><span>Camera 1 · IMU</span></div>
        <div class="capture-buttons">
          ${button(icon('camera') + '拍照', 'photo', 'capture-button')}
          ${button(icon('film') + (state.recording ? '停止录像' : '录像'), 'record', 'capture-button', pressed(state.recording))}
          ${button(icon('mic') + (state.audio ? '停止录音' : '录音'), 'audio', 'capture-button', pressed(state.audio))}
        </div>
      </section>
      ${go(`<span class="strip-media"><img src="${asset.lab}" alt=""></span><span><strong>实时预览</strong><small>720p · 30 fps</small></span>${icon('arrow', 'strip-arrow')}`, 'live', 'preview-strip')}
      <dl class="device-meta"><div><dt>型号</dt><dd>RG-01</dd></div><div><dt>固件</dt><dd>v1.0.0</dd></div></dl>
    </div>${tabBar('device')}`;
  }

  function live() {
    const dual = state.camera === 'dual';
    const camera2 = state.camera === 'camera2';
    return `<div class="phone-content live-screen">
      <div class="live-head">
        ${button(icon('back'), 'screen:device', 'icon-button', 'aria-label="返回控制台"')}
        <div><h2>实时预览</h2><span>reGoggles-A1B2</span></div>
        <span class="online-pill"><i class="status-dot"></i>Wi-Fi</span>
      </div>
      <div class="camera-tabs" role="group" aria-label="选择摄像头">
        ${[['camera1', 'Camera 1'], ['camera2', 'Camera 2'], ['dual', '双目']].map(([id, label]) =>
          button(label, 'camera:' + id, '', pressed(state.camera === id))).join('')}
      </div>
      <div class="video-stage${dual ? ' dual' : ''}">
        <img src="${camera2 ? asset.campus : asset.lab}" alt="${camera2 ? '园区' : '实验室'}摄像头画面">
        ${dual ? `<img src="${asset.campus}" alt="第二路摄像头画面">` : ''}
        <span class="feed-marker"><i class="status-dot"></i>${state.recording ? 'REC' : 'LIVE'}</span>
        <span class="feed-mode">${dual ? 'CAM 1 / 2' : camera2 ? 'CAM 2' : 'CAM 1'}</span>
        <span class="focus-marker" aria-hidden="true"></span>
        <span class="feed-quality">${dual ? '2 × 360p' : '720p'} · 30 FPS</span>
      </div>
      ${metrics([['视频编码', 'H.264', ''], ['当前码率', dual ? '2.6' : '3.0', ' Mbps'], ['端到端延迟', '38', ' ms']], 'stream-metrics')}
      <div class="shoot-controls" aria-label="画面操作">
        ${button(`<span>${icon('camera')}</span>拍照`, 'photo', 'shoot-button')}
        ${button(`<span class="record-dot"><i></i></span>${state.recording ? '停止录制' : '开始录制'}`, 'record', 'shoot-button record-button', pressed(state.recording))}
        ${button(`<span>${icon('expand')}</span>全屏`, 'fullscreen', 'shoot-button')}
      </div>
    </div>`;
  }

  function fileScreen() {
    const shown = files.filter(file => (state.location === 'device' || file.local) &&
      (state.filter === 'all' || file.id === state.filter));
    return `<div class="phone-content files-screen">
      <header class="console-head"><div class="screen-overline">reGoggles-A1B2</div><h2>文件管理</h2></header>
      <div class="storage-card">
        <div><span>设备存储</span><strong>42.8 <small>/ 64 GB</small></strong></div><b>67%</b>
        <div class="storage-track"><span></span></div>
      </div>
      <div class="export-card">
        <div class="export-icon">${icon('arrow')}</div>
        <div><strong>${state.exportPaused ? '导出已暂停' : '正在导出 Capture_143208'}</strong><small>68% · ${state.exportPaused ? '可继续' : '剩余 24 秒'}</small></div>
        ${button(icon(state.exportPaused ? 'play' : 'pause'), 'export', 'icon-button', `aria-label="${state.exportPaused ? '继续' : '暂停'}导出"`)}
      </div>
      <div class="file-locations" role="group" aria-label="文件位置">
        ${button('眼镜内', 'location:device', '', pressed(state.location === 'device'))}
        ${button('手机内', 'location:phone', '', pressed(state.location === 'phone'))}
      </div>
      <div class="file-filters" role="group" aria-label="文件类型">
        ${[['all', '全部'], ['video', '视频'], ['image', '图片'], ['audio', '音频'], ['folder', '文件夹']].map(([id, label]) =>
          button(label, 'filter:' + id, '', pressed(state.filter === id))).join('')}
      </div>
      <div class="file-date">2026 年 11 月 10 日</div>
      <div class="file-list">
        ${shown.map(file => {
          const media = file.image ? `<img src="${file.image}" alt="">` : icon('wave');
          return button(`<span class="file-thumb">${media}<small>${file.badge}</small></span>
            <span class="file-copy"><strong title="${file.title}">${file.title}</strong><small>${file.type} · ${file.time}</small></span>
            <span class="file-size">${file.size}</span>`, 'file:' + file.id, 'file-item', `aria-label="${file.title}，${file.type}，${file.size}"`);
        }).join('') || '<p class="file-empty">没有符合条件的文件</p>'}
      </div>
    </div>${tabBar('files')}`;
  }

  const content = { login, device, live, files: fileScreen };
  const root = document.querySelector('#comparison');
  const controls = document.querySelector('#screen-controls');
  const dialog = document.querySelector('#preview-dialog');
  let toastTimer;

  function render(focus) {
    const offsets = new Map([...root.querySelectorAll('.comparison-group')].map(group =>
      [group.dataset.screen, group.querySelector('.comparison-grid').scrollLeft]));
    const shown = state.screen === 'all' ? screens : screens.filter(screen => screen.id === state.screen);
    controls.innerHTML = screens.concat({ id: 'all', title: '全部页面' }).map(screen =>
      button(screen.title, 'screen:' + screen.id, 'screen-control', pressed(state.screen === screen.id))).join('');
    root.innerHTML = shown.map(screen => `
      <section class="comparison-group" data-screen="${screen.id}" aria-label="${screen.title}风格对照">
        <header class="group-intro"><h2>${screen.title}</h2><p>${screen.reason}</p></header>
        <div class="comparison-grid">${themes.map(theme => `
          <article class="direction" data-direction="${theme.id}" aria-label="${theme.name} · ${screen.title}">
            <header class="theme-head"><span class="theme-swatch" aria-hidden="true"></span>
              <div><h3>${theme.name}</h3><p>${theme.note}</p></div>
            </header>
            <div class="phone theme-${theme.id}">
              ${statusBar()}
              ${content[screen.id]()}
              ${state.toast && ['device', 'live'].includes(screen.id) ? `<div class="phone-toast">${state.toast}</div>` : ''}
              <div class="home-bar" aria-hidden="true"></div>
            </div>
          </article>`).join('')}</div>
      </section>`).join('');
    for (const group of root.querySelectorAll('.comparison-group')) {
      if (offsets.has(group.dataset.screen)) {
        group.querySelector('.comparison-grid').scrollLeft = offsets.get(group.dataset.screen);
      }
    }
    if (focus?.direction) {
      const region = [...root.querySelectorAll('.direction')].find(node =>
        node.dataset.direction === focus.direction && node.closest('section').getAttribute('aria-label') === focus.group);
      region?.querySelector(`[data-action="${focus.action}"]`)?.focus({ preventScroll: true });
    } else if (focus?.action) {
      controls.querySelector(`[data-action="${focus.action}"]`)?.focus({ preventScroll: true });
    }
  }

  function notify(message) {
    state.toast = message;
    document.querySelector('#announcement').textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      state.toast = '';
      root.querySelectorAll('.phone-toast').forEach(toast => toast.remove());
    }, 1800);
  }

  function openPreview(title, images, description = '') {
    document.querySelector('#dialog-title').textContent = title;
    document.querySelector('#dialog-media').innerHTML = images.length
      ? images.map(image => `<img src="${image}" alt="${title}">`).join('')
      : `<p>${description}</p>`;
    dialog.showModal();
  }

  document.addEventListener('click', event => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const [action, value] = target.dataset.action.split(':');
    const direction = target.closest('.direction');
    const focus = event.detail === 0 ? {
      action: target.dataset.action,
      direction: direction?.dataset.direction,
      group: direction?.closest('section').getAttribute('aria-label'),
    } : null;

    switch (action) {
      case 'screen':
        state.screen = value;
        state.toast = '';
        render(focus?.direction ? { action: 'screen:' + value } : focus);
        if (direction) controls.scrollIntoView({ block: 'nearest' });
        return;
      case 'camera': state.camera = value; break;
      case 'filter': state.filter = value; break;
      case 'location': state.location = value; break;
      case 'export': state.exportPaused = !state.exportPaused; break;
      case 'photo': notify('已拍照 · 模拟'); break;
      case 'record':
        state.recording = !state.recording;
        notify(state.recording ? '正在录制 · 模拟' : '录制已停止');
        break;
      case 'audio':
        state.audio = !state.audio;
        notify(state.audio ? '正在录音 · 模拟' : '录音已停止');
        break;
      case 'file': {
        const file = files.find(item => item.id === value);
        openPreview(file.title, file.image ? [file.image] : [], `${file.type} · ${file.badge} · ${file.size}`);
        return;
      }
      case 'fullscreen':
        openPreview('实时预览', state.camera === 'dual' ? [asset.lab, asset.campus] :
          [state.camera === 'camera2' ? asset.campus : asset.lab]);
        return;
      default: return;
    }
    render(focus);
  });

  root.addEventListener('submit', event => {
    if (!event.target.matches('.login-form')) return;
    event.preventDefault();
    state.screen = 'device';
    render({ action: 'screen:device' });
  });

  render();
})();
