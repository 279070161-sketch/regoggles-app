(() => {
  const screenMeta = {
    console: {
      title: '01 设备控制台',
      desc: '核心命题：如何在第一眼同时传达「设备已就绪 + 电量/存储 + 实时预览入口 + 快捷采集」',
    },
    live: {
      title: '02 实时预览',
      desc: '核心命题：取景画面占比、双摄切换、录制状态提示（红点/计时）与单手拍摄控制',
    },
    files: {
      title: '03 文件管理',
      desc: '核心命题：长文件名（Capture_20261110_143208）的可读性、存储位置区分与缩略图浏览效率',
    },
  };

  const styles = [
    {
      id: 'hw',
      cls: 's-hw',
      tag: '方向 A · 精密工业硬件',
      tagBg: '#e4e3dc',
      tagFg: '#141513',
      ref: '灵感：Teenage Engineering / Nothing OS',
      name: '机械网格与实体按键感',
      summary: '用 1px 细线框、等宽字体（tabular-nums）、实体按键压感阴影和 LED 状态灯，强化“专业光学采集硬件”的精密工具感。',
    },
    {
      id: 'obs',
      cls: 's-obs',
      tag: '方向 B · 极简玻璃暗黑仪表',
      tagBg: '#16232b',
      tagFg: '#5eead4',
      ref: '灵感：Linear / VisionOS / 专业相机 HUD',
      name: '曜石黑毛玻璃与光学遥测',
      summary: '深邃暗色底衬托眼镜实体光影与实时画面，用极细内发光边框和毛玻璃浮层减少视觉干扰，适合长时间现场采集。',
    },
    {
      id: 'ed',
      cls: 's-ed',
      tag: '方向 C · 现代编辑杂志风',
      tagBg: '#f2f0ea',
      tagFg: '#181816',
      ref: '灵感：Apple / Braun / 生活方式消费电子',
      name: '大留白、大圆角与画册叙事',
      summary: '去边框、降参数密度，用大画幅斜角产品图与超大标题建立高级消费品亲和力，像日常随身影像伴侣而非工程仪器。',
    },
    {
      id: 'ben',
      cls: 's-ben',
      tag: '方向 D · 高密度 Bento 拼图',
      tagBg: '#d8fa35',
      tagFg: '#09090b',
      ref: '灵感：Vercel / 现代 Bento Dashboard',
      name: '模块化信息块与强对比反色',
      summary: '将电量、存储、双摄状态、快捷采集拆成独立 Bento 方块，纯白 + 炭黑 + 荧光绿高对比碰撞，一屏扫视效率最高。',
    },
  ];

  const state = {
    screen: 'console',
    camera: 'CAM 1 · 广角',
    recording: false,
    audio: false,
    filter: 'all',
    toast: '',
  };

  const sampleFiles = [
    { name: 'Capture_20261110_143208', type: 'folder', label: '文件夹', meta: '6 个文件 · 1.28 GB', thumb: 'assets/thumb-lab-video.png' },
    { name: 'VID_20261110_135512.mp4', type: 'video', label: '视频', meta: '02:18 · 842 MB · 本机', thumb: 'assets/thumb-lab-video.png' },
    { name: 'IMG_20261110_132847.jpg', type: 'image', label: '图片', meta: '4.8 MB · JPEG', thumb: 'assets/thumb-campus-photo.png' },
    { name: 'AUD_20261110_125903.wav', type: 'audio', label: '音频', meta: '01:46 · 38 MB', thumb: '' },
  ];

  const gridEl = document.getElementById('styles-grid');
  const descEl = document.getElementById('active-screen-desc');

  function filteredFiles() {
    if (state.filter === 'all') return sampleFiles;
    return sampleFiles.filter(f => f.type === state.filter);
  }

  /* ---------------- RENDERERS PER STYLE ---------------- */

  function renderHW(screen) {
    if (screen === 'console') {
      return `
        <div class="hw-header">
          <div>
            <div class="hw-model">RG-01 // FW 2.4.0</div>
            <h3 class="hw-title">reGoggles 控制台</h3>
          </div>
          <span class="hw-led-badge"><i class="hw-led ${state.recording ? 'is-rec' : ''}"></i>${state.recording ? 'REC 00:14' : 'LINKED'}</span>
        </div>
        <div class="hw-stage-box">
          <div class="hw-corner-marks"><span>[ UNIT_FRONT ]</span><span>SN: RG26-8841</span></div>
          <img src="assets/regoggles_front.png" alt="reGoggles">
        </div>
        <div class="hw-telemetry-grid">
          <div class="hw-cell"><span>BATTERY</span><strong>82%</strong></div>
          <div class="hw-cell"><span>STORAGE</span><strong>41.2 GB</strong></div>
          <div class="hw-cell"><span>LINK LAT</span><strong>18 ms</strong></div>
        </div>
        <div class="hw-section-label"><span>QUICK_TRIGGER</span><span>MODE: ${state.camera}</span></div>
        <div class="hw-key-pad">
          <button class="hw-key" data-act="photo"><small>F1</small><strong>拍照</strong></button>
          <button class="hw-key ${state.recording ? 'is-orange' : 'is-hot'}" data-act="rec"><small>F2</small><strong>${state.recording ? '停止录制' : '录像'}</strong></button>
          <button class="hw-key ${state.audio ? 'is-hot' : ''}" data-act="audio"><small>F3</small><strong>${state.audio ? '录音中' : '录音'}</strong></button>
        </div>
        <button class="hw-primary-bar" data-act="go:live">
          <span>进入实时取景器 / LIVE VIEW</span>
          <span>→</span>
        </button>
        <div class="hw-spec-list">
          <div class="hw-spec-row"><span>WIFI_DIRECT</span><strong>5.8 GHz · 128 Mbps</strong></div>
          <div class="hw-spec-row"><span>DUAL_CAM</span><strong>1080p @ 60fps</strong></div>
        </div>
      `;
    }
    if (screen === 'live') {
      return `
        <div class="hw-header">
          <div>
            <div class="hw-model">VIEWFINDER // ${state.camera}</div>
            <h3 class="hw-title">实时取景</h3>
          </div>
          <span class="hw-led-badge"><i class="hw-led ${state.recording ? 'is-rec' : ''}"></i>${state.recording ? 'REC 00:14' : 'STANDBY'}</span>
        </div>
        <div class="hw-vf-box">
          <div class="hw-vf-media">
            <img src="${state.camera.includes('1') ? 'assets/thumb-lab-video.png' : 'assets/thumb-campus-photo.png'}" alt="实时画面">
            <div class="hw-reticle"></div>
            <div class="hw-vf-hud">
              <span>ISO 200 · 1/120</span>
              <span>60 FPS · 18ms</span>
            </div>
          </div>
        </div>
        <div class="hw-seg">
          <button class="${state.camera.includes('1') ? 'is-active' : ''}" data-act="cam1">CAM 1 · 广角</button>
          <button class="${state.camera.includes('2') ? 'is-active' : ''}" data-act="cam2">CAM 2 · 特写</button>
        </div>
        <div class="hw-key-pad">
          <button class="hw-key" data-act="photo"><small>SNAP</small><strong>抓拍</strong></button>
          <button class="hw-key ${state.recording ? 'is-orange' : 'is-hot'}" data-act="rec"><small>REC</small><strong>${state.recording ? '停止' : '录制'}</strong></button>
          <button class="hw-key ${state.audio ? 'is-hot' : ''}" data-act="audio"><small>MIC</small><strong>${state.audio ? '已开启' : '静音'}</strong></button>
        </div>
      `;
    }
    return `
      <div class="hw-header">
        <div>
          <div class="hw-model">ARCHIVE // 23.4 / 64 GB</div>
          <h3 class="hw-title">采集文件库</h3>
        </div>
        <span class="hw-led-badge">SYNCED</span>
      </div>
      <div class="hw-seg" style="margin-top:12px;">
        <button class="${state.filter === 'all' ? 'is-active' : ''}" data-act="filter:all">ALL (${sampleFiles.length})</button>
        <button class="${state.filter === 'video' ? 'is-active' : ''}" data-act="filter:video">VIDEO ONLY</button>
      </div>
      ${filteredFiles().map(f => `
        <div class="hw-file-row">
          <div class="hw-file-thumb">${f.thumb ? `<img src="${f.thumb}" alt="">` : 'WAV'}</div>
          <div>
            <div class="hw-file-name">${f.name}</div>
            <div class="hw-file-meta">${f.label} · ${f.meta}</div>
          </div>
          <span style="font-family:var(--font-mono);font-size:12px;">↗</span>
        </div>
      `).join('')}
    `;
  }

  function renderOBS(screen) {
    if (screen === 'console') {
      return `
        <div class="obs-head">
          <h2>reGoggles</h2>
          <span class="obs-pill"><i class="hw-led ${state.recording ? 'is-rec' : ''}"></i>${state.recording ? '录制中 00:14' : '已连接 · 82%'}</span>
        </div>
        <div class="obs-hero-card">
          <img src="assets/regoggles-oblique.png" alt="reGoggles">
          <div class="obs-metrics-row">
            <div class="obs-metric"><span>延迟</span><strong>18 ms</strong></div>
            <div class="obs-metric"><span>可用存储</span><strong>41.2 GB</strong></div>
            <div class="obs-metric"><span>光学模块</span><strong>双摄就绪</strong></div>
          </div>
        </div>
        <button class="obs-cta-glass" data-act="go:live">
          <span>开启实时预览</span>
          <span>1080p 60fps →</span>
        </button>
        <div class="obs-dock">
          <button class="obs-dock-btn" data-act="photo"><span>📷</span><span>拍照</span></button>
          <button class="obs-dock-btn ${state.recording ? 'is-rec' : ''}" data-act="rec"><span>⏺</span><span>${state.recording ? '停止录像' : '录像'}</span></button>
          <button class="obs-dock-btn ${state.audio ? 'is-active' : ''}" data-act="audio"><span>🎙</span><span>${state.audio ? '录音中' : '录音'}</span></button>
        </div>
        <div class="obs-list-card">
          <div class="obs-list-row"><span>设备型号</span><strong>reGoggles Studio RG-01</strong></div>
          <div class="obs-list-row"><span>固件版本</span><strong>v2.4.0 (最新)</strong></div>
        </div>
      `;
    }
    if (screen === 'live') {
      return `
        <div class="obs-live-wrap">
          <img src="${state.camera.includes('1') ? 'assets/thumb-lab-video.png' : 'assets/thumb-campus-photo.png'}" alt="实时预览">
          <div class="obs-live-top">
            <span class="obs-blur-pill">${state.recording ? '🔴 00:14' : '● LIVE · 18ms'}</span>
            <button class="obs-blur-pill" data-act="${state.camera.includes('1') ? 'cam2' : 'cam1'}">${state.camera} ⇄</button>
          </div>
          <div class="obs-live-bottom">
            <button class="obs-blur-pill" data-act="photo">拍照</button>
            <button class="obs-shutter ${state.recording ? 'is-rec' : ''}" data-act="rec" aria-label="录制"><i></i></button>
            <button class="obs-blur-pill" data-act="audio">${state.audio ? '麦: 开' : '麦: 关'}</button>
          </div>
        </div>
      `;
    }
    return `
      <div class="obs-head">
        <h2>媒体库</h2>
        <span class="obs-pill">23.4 / 64 GB</span>
      </div>
      <div class="obs-dock" style="grid-template-columns:1fr 1fr;">
        <button class="obs-dock-btn ${state.filter === 'all' ? 'is-active' : ''}" data-act="filter:all">全部文件</button>
        <button class="obs-dock-btn ${state.filter === 'video' ? 'is-active' : ''}" data-act="filter:video">仅看视频</button>
      </div>
      ${filteredFiles().map(f => `
        <div class="obs-file-item">
          ${f.thumb ? `<img src="${f.thumb}" alt="">` : `<div class="obs-audio-box">WAV</div>`}
          <div style="min-width:0;flex:1;">
            <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${f.name}</div>
            <div style="font-size:11px;color:var(--obs-muted);margin-top:3px;">${f.label} · ${f.meta}</div>
          </div>
        </div>
      `).join('')}
    `;
  }

  function renderED(screen) {
    if (screen === 'console') {
      return `
        <div class="ed-header">
          <div class="ed-kicker">SENSECRAFT STUDIO</div>
          <h2>你的 reGoggles<br>已准备就绪</h2>
        </div>
        <div class="ed-hero">
          <img src="assets/regoggles-oblique.png" alt="reGoggles">
          <div class="ed-hero-foot">
            <div>
              <strong>RG-01 烟灰透明版</strong>
              <span>剩余 41.2 GB · 约可录制 3.5 小时</span>
            </div>
            <span class="ed-dot-pill">电量 82%</span>
          </div>
        </div>
        <button class="ed-cta" data-act="go:live">
          <span>开始实时取景</span>
          <span>↗</span>
        </button>
        <div class="ed-actions-row">
          <button class="ed-pill-btn" data-act="photo">拍一张</button>
          <button class="ed-pill-btn ${state.recording ? 'is-rec' : ''}" data-act="rec">${state.recording ? '停止录像' : '录一段'}</button>
          <button class="ed-pill-btn ${state.audio ? 'is-active' : ''}" data-act="audio">${state.audio ? '录音中' : '纯录音'}</button>
        </div>
        <div class="ed-story-note">
          <span style="color:var(--ed-muted)">固件状态</span>
          <strong>v2.4.0 · 运行平稳</strong>
        </div>
      `;
    }
    if (screen === 'live') {
      return `
        <div class="ed-header">
          <div class="ed-kicker">LIVE VIEWFINDER</div>
          <h2>第一视角</h2>
        </div>
        <div class="ed-live-card">
          <img src="${state.camera.includes('1') ? 'assets/thumb-lab-video.png' : 'assets/thumb-campus-photo.png'}" alt="预览">
          <div class="ed-live-caption">
            <div>
              <strong style="display:block;font-size:14px;">${state.camera}</strong>
              <span style="font-size:12px;opacity:.65;">${state.recording ? '正在录制 · 00:14' : '1080p · 低延迟连接'}</span>
            </div>
            <button class="ed-dot-pill" style="color:#181816;" data-act="${state.camera.includes('1') ? 'cam2' : 'cam1'}">切换镜头</button>
          </div>
        </div>
        <div class="ed-actions-row">
          <button class="ed-pill-btn" data-act="photo">拍照</button>
          <button class="ed-pill-btn ${state.recording ? 'is-rec' : ''}" data-act="rec">${state.recording ? '停止' : '开始录像'}</button>
          <button class="ed-pill-btn ${state.audio ? 'is-active' : ''}" data-act="audio">${state.audio ? '麦已开' : '静音'}</button>
        </div>
      `;
    }
    return `
      <div class="ed-header">
        <div class="ed-kicker">GALLERY</div>
        <h2>今日采集</h2>
      </div>
      <div class="ed-actions-row" style="padding-bottom:6px;margin-top:8px;">
        <button class="ed-pill-btn ${state.filter === 'all' ? 'is-active' : ''}" data-act="filter:all">全部</button>
        <button class="ed-pill-btn ${state.filter === 'video' ? 'is-active' : ''}" data-act="filter:video">视频</button>
      </div>
      <div class="ed-gallery-grid">
        ${filteredFiles().map((f, idx) => `
          <div class="ed-gallery-card ${idx === 0 ? 'is-wide' : ''}">
            ${f.thumb ? `<img src="${f.thumb}" alt="">` : `<div style="height:120px;display:flex;align-items:center;justify-content:center;background:#e7e4db;font-weight:700;">WAV 音频</div>`}
            <div class="ed-gallery-body">
              <strong>${f.name}</strong>
              <span>${f.meta}</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderBEN(screen) {
    if (screen === 'console') {
      return `
        <div class="ben-top">
          <h2>reGoggles</h2>
          <span style="font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;background:#09090b;color:#d8fa35;">● 在线</span>
        </div>
        <div class="ben-grid">
          <div class="ben-card ben-span2 ben-product-tile">
            <div>
              <span class="ben-label">DEVICE</span>
              <strong style="font-size:15px;">RG-01 Studio</strong>
              <div style="font-size:11px;opacity:.65;margin-top:4px;">v2.4.0 · 18ms</div>
            </div>
            <img src="assets/regoggles_front.png" alt="reGoggles">
          </div>
          <div class="ben-card">
            <span class="ben-label">电池电量</span>
            <div class="ben-big-num">82%</div>
          </div>
          <div class="ben-card ben-dark">
            <span class="ben-label">已用空间</span>
            <div class="ben-big-num" style="font-size:20px;">23.4G</div>
            <div class="ben-bar"><i style="width:37%;"></i></div>
          </div>
          <button class="ben-card ben-span2 ben-lime" style="display:flex;justify-content:space-between;align-items:center;padding:15px 16px;" data-act="go:live">
            <strong style="font-size:15px;">打开实时预览取景</strong>
            <strong style="font-size:16px;">→</strong>
          </button>
          <button class="ben-card ben-action-tile" data-act="photo">
            <span class="ben-label">CAPTURE</span>
            <strong>拍照</strong>
          </button>
          <button class="ben-card ben-action-tile ${state.recording ? 'ben-dark' : ''}" data-act="rec">
            <span class="ben-label">${state.recording ? 'REC 00:14' : 'VIDEO'}</span>
            <strong>${state.recording ? '停止录像' : '开始录像'}</strong>
          </button>
          <button class="ben-card ben-span2" style="display:flex;justify-content:space-between;align-items:center;" data-act="audio">
            <strong>独立录音</strong>
            <span style="font-size:12px;font-weight:700;">${state.audio ? '● 录音中' : '待机'}</span>
          </button>
        </div>
      `;
    }
    if (screen === 'live') {
      return `
        <div class="ben-top">
          <h2>实时取景</h2>
          <span style="font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;background:${state.recording ? '#ef4444' : '#f4f4f5'};color:${state.recording ? '#fff' : '#09090b'};">${state.recording ? 'REC 00:14' : '18ms'}</span>
        </div>
        <div class="ben-grid">
          <div class="ben-card ben-span2" style="padding:0;overflow:hidden;height:330px;background:#000;">
            <img src="${state.camera.includes('1') ? 'assets/thumb-lab-video.png' : 'assets/thumb-campus-photo.png'}" style="width:100%;height:100%;object-fit:cover;" alt="预览">
          </div>
          <button class="ben-card ${state.camera.includes('1') ? 'ben-dark' : ''}" data-act="cam1"><strong>镜头 1</strong><span class="ben-label" style="margin:2px 0 0;">广角主摄</span></button>
          <button class="ben-card ${state.camera.includes('2') ? 'ben-dark' : ''}" data-act="cam2"><strong>镜头 2</strong><span class="ben-label" style="margin:2px 0 0;">近景特写</span></button>
          <button class="ben-card ben-lime" data-act="photo"><strong>拍照</strong></button>
          <button class="ben-card ${state.recording ? 'ben-dark' : ''}" data-act="rec"><strong>${state.recording ? '停止录像' : '开始录像'}</strong></button>
        </div>
      `;
    }
    return `
      <div class="ben-top">
        <h2>文件库</h2>
        <span style="font-size:11px;font-weight:700;">37% 已用</span>
      </div>
      <div class="ben-grid">
        <button class="ben-card ${state.filter === 'all' ? 'ben-lime' : ''}" data-act="filter:all"><strong>全部 (${sampleFiles.length})</strong></button>
        <button class="ben-card ${state.filter === 'video' ? 'ben-lime' : ''}" data-act="filter:video"><strong>仅视频</strong></button>
        ${filteredFiles().map(f => `
          <div class="ben-card ben-span2" style="display:flex;align-items:center;gap:10px;padding:10px;">
            ${f.thumb ? `<img src="${f.thumb}" style="width:48px;height:48px;border-radius:10px;object-fit:cover;flex-shrink:0;" alt="">` : `<div style="width:48px;height:48px;border-radius:10px;background:#09090b;color:#d8fa35;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;flex-shrink:0;">WAV</div>`}
            <div style="min-width:0;flex:1;">
              <strong style="display:block;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${f.name}</strong>
              <span style="font-size:11px;opacity:.65;">${f.label} · ${f.meta}</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  const renderBody = {
    hw: renderHW,
    obs: renderOBS,
    ed: renderED,
    ben: renderBEN,
  };

  function render() {
    descEl.textContent = screenMeta[state.screen].desc;
    document.querySelectorAll('.sw-btn').forEach(btn => {
      const active = btn.dataset.screen === state.screen;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    gridEl.innerHTML = styles.map(s => `
      <article class="style-column">
        <div class="style-meta">
          <div class="style-meta-top">
            <span class="style-tag" style="background:${s.tagBg};color:${s.tagFg};">${s.tag}</span>
            <span class="style-ref">${s.ref}</span>
          </div>
          <h2>${s.name}</h2>
          <p>${s.summary}</p>
        </div>
        <div class="phone-frame">
          <div class="phone-viewport ${s.cls}">
            <div class="phone-status">
              <span>9:41</span>
              <span>5G · 82%</span>
            </div>
            <div class="phone-scroll">
              ${renderBody[s.id](state.screen)}
            </div>
            <nav class="mini-tabbar" aria-label="底部导航">
              <button class="${state.screen === 'console' ? 'is-active' : ''}" data-act="go:console">控制台</button>
              <button class="${state.screen === 'live' ? 'is-active' : ''}" data-act="go:live">实时预览</button>
              <button class="${state.screen === 'files' ? 'is-active' : ''}" data-act="go:files">文件</button>
            </nav>
          </div>
        </div>
      </article>
    `).join('');
  }

  document.addEventListener('click', e => {
    const sw = e.target.closest('.sw-btn');
    if (sw) {
      state.screen = sw.dataset.screen;
      render();
      return;
    }
    const actBtn = e.target.closest('[data-act]');
    if (!actBtn) return;
    const act = actBtn.dataset.act;
    if (act.startsWith('go:')) {
      state.screen = act.slice(3);
    } else if (act === 'rec') {
      state.recording = !state.recording;
    } else if (act === 'audio') {
      state.audio = !state.audio;
    } else if (act === 'cam1') {
      state.camera = 'CAM 1 · 广角';
    } else if (act === 'cam2') {
      state.camera = 'CAM 2 · 特写';
    } else if (act.startsWith('filter:')) {
      state.filter = act.slice(7);
    }
    render();
  });

  render();
})();

