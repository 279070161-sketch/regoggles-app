import { element, replaceSegment, loadIonic } from './studio-ionic.js';

export async function installIonicPreview(screen, icon) {
  await loadIonic(new URL('./studio-ionic-preview.css', import.meta.url));

  const scroll = element('div', { class: 'studio-live-scroll' });
  const head = screen.querySelector('.live-preview-head');
  const modeTabs = screen.querySelector('.preview-mode-tabs');
  const viewport = screen.querySelector('.video-viewport');
  const dualWarning = screen.querySelector('.dual-warning');
  const info = screen.querySelector('.preview-information');
  const controlBar = screen.querySelector('.preview-control-bar');

  const orientBar = element('div', {
    class: 'studio-preview-orient',
    role: 'radiogroup',
    'aria-label': '画面方向',
  });
  const orientModes = [
    ['normal', '正常'],
    ['mirror', '镜像'],
    ['flip', '翻转'],
    ['rotate180', '180° 翻转'],
  ];
  viewport.dataset.orientation = 'normal';
  orientModes.forEach(([key, label]) => {
    const btn = element('button', {
      type: 'button',
      role: 'radio',
      'data-orient': key,
      'aria-checked': String(key === 'normal'),
      class: key === 'normal' ? 'is-active' : '',
    });
    btn.textContent = label;
    btn.addEventListener('click', () => {
      viewport.dataset.orientation = key;
      for (const b of orientBar.children) {
        const on = b.dataset.orient === key;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-checked', String(on));
      }
    });
    orientBar.append(btn);
  });

  scroll.append(modeTabs, viewport, orientBar, dualWarning, info, controlBar);
  head.after(scroll);

  replaceSegment(modeTabs, 'data-preview-mode', 'ionic-preview-modes', setLivePreviewMode);

  const wifiOverlay = screen.querySelector('#wifi-required');
  if (wifiOverlay) {
    const title = wifiOverlay.querySelector('strong');
    const desc = wifiOverlay.querySelector('p');
    if (title) title.textContent = '需要连接 Wi‑Fi';
    if (desc) desc.textContent = '实时预览需通过 2.4 GHz Wi‑Fi 传输画面。';
    const wifiBtn = wifiOverlay.querySelector('[data-action="show-wifi"]');
    if (wifiBtn) wifiBtn.classList.add('studio-wifi-cta');

    const syncWifiOffline = () => {
      screen.classList.toggle('is-wifi-offline', !wifiOverlay.hidden);
    };
    syncWifiOffline();
    new MutationObserver(syncWifiOffline).observe(wifiOverlay, { attributes: true, attributeFilter: ['hidden'] });
  }

  const recordButton = controlBar.querySelector('[data-preview-action="record"]');
  if (recordButton) {
    const syncRecordIcon = () => {
      const recording = recordButton.classList.contains('is-recording');
      const glyph = icon(recording ? 'stop-fill' : 'video-camera');
      const existing = recordButton.querySelector(':scope > i, :scope > svg');
      if (existing) existing.replaceWith(glyph);
      else recordButton.prepend(glyph);
    };
    syncRecordIcon();
    new MutationObserver(syncRecordIcon).observe(recordButton, { attributes: true, attributeFilter: ['class'] });
  }

  const fullscreenButton = controlBar.querySelector('[data-preview-action="fullscreen"]');
  const syncFullscreen = () => {
    screen.classList.toggle('is-fullscreen', fullscreenButton.classList.contains('is-active'));
  };
  new MutationObserver(syncFullscreen).observe(fullscreenButton, { attributes: true, attributeFilter: ['class'] });
  syncFullscreen();

  screen.classList.add('studio-ionic', 'studio-live');
}
