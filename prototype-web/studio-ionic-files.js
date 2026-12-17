import { element, replaceElement, replaceSegment, loadIonic } from './studio-ionic.js';

function installFileList(screen) {
  const list = replaceElement(screen.querySelector('#file-list'), 'ion-list', {
    id: 'file-list', class: 'studio-ionic-list ionic-file-list', lines: 'none',
  });
  list.querySelector('.files-empty-graphic')?.replaceWith(element('img', {
    class: 'files-empty-graphic', src: 'assets/empty-folder-3d.png', alt: '',
  }));
  for (const previous of list.querySelectorAll('.file-row')) {
    const row = replaceElement(previous, 'ion-item', {
      class: previous.className, button: '', detail: 'false', lines: 'none',
      'data-file-type': previous.dataset.fileType,
      'data-file-preview': previous.dataset.filePreview,
      'data-export-state': previous.dataset.exportState,
    });
    const [check, thumb, text, meta] = row.children;
    check.slot = thumb.slot = 'start';
    meta.slot = 'end';
    text.classList.add('ionic-file-text');
    for (const tag of text.querySelectorAll('.studio-tag')) {
      replaceElement(tag, 'ion-badge', { class: 'ionic-file-badge' });
    }
  }
}

function installFilePreview(icon) {
  const sheet = document.querySelector('#file-preview-sheet');
  if (!sheet) return;

  const closeBtn = sheet.querySelector('[data-action="close-sheet"]');
  if (closeBtn) closeBtn.setAttribute('aria-label', '关闭预览');

  // Upgrade folder summary icon to crisp Phosphor folder-simple-fill inside a white badge
  const folderKind = sheet.querySelector('[data-preview-kind="folder"]');
  if (folderKind && icon && !folderKind.querySelector('.studio-folder-badge')) {
    const badge = element('span', { class: 'studio-folder-badge', 'aria-hidden': 'true' });
    badge.append(icon('folder-simple-fill'));
    const info = element('div', { class: 'studio-folder-info' });
    info.append(folderKind.querySelector('strong'), folderKind.querySelector('small'));
    folderKind.replaceChildren(badge, info);
  }

  // Upgrade video play button icon to Phosphor play-fill
  const playBadge = sheet.querySelector('.media-play');
  if (playBadge && icon) {
    playBadge.replaceChildren(icon('play-fill'));
  }

  // Upgrade audio play/pause button icon to Phosphor play-fill / pause-fill
  const audioPlay = sheet.querySelector('[data-action="audio-toggle"]');
  if (audioPlay && icon) {
    const syncAudioIcon = () => {
      const want = audioPlay.classList.contains('is-playing') ? 'pause-fill' : 'play-fill';
      if (audioPlay.dataset.studioGlyph === want && audioPlay.querySelector('.studio-icon')) return;
      audioPlay.dataset.studioGlyph = want;
      audioPlay.replaceChildren(icon(want));
    };
    syncAudioIcon();
    new MutationObserver(syncAudioIcon).observe(audioPlay, { attributes: true, attributeFilter: ['class'], childList: true });
  }

  // Upgrade child row icons & carets inside #folder-children
  const container = sheet.querySelector('#folder-children');
  if (container && icon) {
    for (const btn of container.querySelectorAll('button[data-child-preview]')) {
      const type = btn.dataset.childPreview;
      const glyph = type === 'video' ? 'video-camera' : 'file-text';
      btn.querySelector(':scope > b')?.replaceChildren(icon(glyph));
      btn.querySelector(':scope > i')?.replaceChildren(icon('caret-right'));
    }
  }

  sheet.classList.add('studio-file-preview');
}

function upgradeFolderCheckboxes(icon) {
  const container = document.querySelector('#folder-children');
  if (!container || !icon) return;
  const enhance = () => {
    for (const row of container.querySelectorAll('.folder-select-row')) {
      const input = row.querySelector('input[type="checkbox"]');
      if (!input || row.querySelector('.studio-checkbox')) continue;
      const box = element('span', { class: 'studio-checkbox', 'aria-hidden': 'true' });
      box.append(icon('check'));
      box.addEventListener('click', () => input.click());
      input.after(box);
    }
  };
  enhance();
  new MutationObserver(enhance).observe(container, { childList: true, subtree: true });
}

function buildChildVideoCard(icon) {
  const card = element('div', { class: 'studio-child-video-card' });
  const img = element('img', { src: 'assets/thumb-lab-video.png', alt: 'Camera1.mp4 视频帧预览' });
  const pill = element('span', { class: 'studio-stream-pill' });
  pill.textContent = '直读流式';
  const play = element('span', { class: 'studio-child-play', 'aria-hidden': 'true' });
  play.append(icon('play-fill'));
  const meta = element('div', { class: 'studio-child-video-meta' });
  const title = element('strong');
  title.textContent = 'Camera1.mp4';
  const detail = element('small');
  detail.textContent = '02:18 · 842 MB · H.264 720p@30fps';
  meta.append(title, detail);
  card.append(img, pill, play, meta);
  return card;
}

function upgradeFilePrompts(icon) {
  const wifiPrompt = document.querySelector('#file-wifi-prompt');
  if (wifiPrompt && !wifiPrompt.classList.contains('studio-file-wifi-prompt')) {
    if (icon && !wifiPrompt.querySelector('.studio-sheet-badge')) {
      const badge = element('span', { class: 'studio-sheet-badge', 'aria-hidden': 'true' });
      badge.append(icon('wifi-high'));
      wifiPrompt.querySelector('h3')?.before(badge);
    }
    wifiPrompt.classList.add('studio-file-wifi-prompt');
  }

  const msgSheet = document.querySelector('#message-sheet');
  const msgTitle = document.querySelector('#message-title');
  const msgBody = document.querySelector('#message-body');
  if (msgSheet && msgTitle && msgBody && icon) {
    const syncMessageExtras = () => {
      const title = msgTitle.textContent.trim();
      let glyph = null;
      let showVideoCard = false;
      if (!msgSheet.hidden) {
        if (title.includes('导出') || title.toLowerCase().includes('export')) glyph = 'upload-simple';
        else if (title === '视频流式预览' || title === 'Video stream preview') { glyph = 'video-camera'; showVideoCard = true; }
        else if (title === '传感器数据预览' || title === 'Sensor data preview') glyph = 'file-text';
        else if (title === '采集元信息' || title === 'Capture metadata') glyph = 'info';
      }

      let badge = msgSheet.querySelector('.studio-sheet-badge');
      if (glyph) {
        if (!badge) {
          badge = element('span', { class: 'studio-sheet-badge', 'aria-hidden': 'true' });
          msgTitle.before(badge);
        }
        if (badge.dataset.glyph !== glyph) {
          badge.dataset.glyph = glyph;
          badge.replaceChildren(icon(glyph));
        }
        badge.hidden = false;
      } else if (badge) {
        badge.hidden = true;
      }

      let previewBox = msgSheet.querySelector('.studio-child-preview-box');
      if (showVideoCard) {
        if (!previewBox) {
          previewBox = element('div', { class: 'studio-child-preview-box' });
          previewBox.append(buildChildVideoCard(icon));
          msgBody.after(previewBox);
        }
        previewBox.hidden = false;
      } else if (previewBox) {
        previewBox.hidden = true;
      }
    };
    syncMessageExtras();
    new MutationObserver(syncMessageExtras).observe(msgSheet, { attributes: true, attributeFilter: ['hidden'] });
    new MutationObserver(syncMessageExtras).observe(msgTitle, { childList: true, characterData: true, subtree: true });
  }
}

export async function installIonicFiles(screen, icon) {
  await loadIonic(new URL('./studio-ionic-files.css', import.meta.url));
  replaceSegment(screen.querySelector('.studio-segmented'), 'data-export-filter', 'ionic-file-location', applyFileFilters);
  replaceSegment(screen.querySelector('.file-filters'), 'data-file-filter', 'ionic-file-types', applyFileFilters);
  installFileList(screen);

  const storage = replaceElement(screen.querySelector('.storage-summary'), 'ion-card', { class: 'storage-summary' });
  storage.querySelector(':scope > i').replaceWith(element('ion-progress-bar', { value: '0.67', 'aria-label': '设备存储占用' }));
  screen.querySelector('#export-progress-bar').parentElement.replaceWith(
    element('ion-progress-bar', { value: '0.68', 'aria-label': '导出进度' }),
  );
  installFilePreview(icon);
  upgradeFolderCheckboxes(icon);
  upgradeFilePrompts(icon);
  screen.classList.add('studio-ionic', 'ionic-files');
  applyFileFilters();
}
