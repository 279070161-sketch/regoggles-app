import { element, loadIonic } from './studio-ionic.js';

export async function installIonicConsoleEmpty(screen, icon) {
  await loadIonic(new URL('./studio-ionic-console-empty.css', import.meta.url));

  const oldHeader = screen.querySelector('.app-header');
  const oldEmpty = screen.querySelector('.empty-console');
  const bottomNav = screen.querySelector('.bottom-nav');

  const scroll = element('div', { class: 'studio-empty-scroll' });

  // Upper cool-gray hardware canvas
  const hero = element('section', { class: 'studio-empty-hero', 'aria-label': '未连接设备概览' });
  const topbar = element('header', { class: 'studio-empty-topbar' });

  const identity = element('div', { class: 'studio-empty-identity' });
  const title = element('h2');
  title.textContent = 'reGoggles';
  const pill = element('span', { class: 'studio-empty-status-pill' });
  pill.innerHTML = '<i aria-hidden="true"></i>未连接';
  identity.append(title, pill);

  const loginChip = element('button', {
    type: 'button',
    class: 'studio-empty-login-chip',
    'data-action': 'profile-login',
  });
  loginChip.append(icon('user'), document.createTextNode('登录账号'));
  const syncLoginChip = () => {
    loginChip.hidden = Boolean(typeof isLoggedIn !== 'undefined' && isLoggedIn);
  };
  syncLoginChip();
  new MutationObserver(syncLoginChip).observe(screen, { attributes: true, attributeFilter: ['class'] });

  topbar.append(identity, loginChip);

  const stage = element('div', { class: 'studio-empty-stage' });
  const ring = element('span', { class: 'studio-empty-ring', 'aria-hidden': 'true' });
  const img = element('img', {
    src: 'assets/regoggles-oblique.png',
    alt: 'reGoggles 智能眼镜',
  });
  stage.append(ring, img);

  const copy = element('div', { class: 'studio-empty-copy' });
  const heading = oldEmpty.querySelector('h3');
  if (heading) heading.textContent = '添加你的 reGoggles';
  const desc = oldEmpty.querySelector('p');
  if (desc) desc.textContent = '通过蓝牙配对设备，开启实时预览、采集控制与文件管理。';
  copy.append(heading, desc);

  hero.append(topbar, stage, copy);

  // Lower white action zone
  const actions = element('section', { class: 'studio-empty-actions', 'aria-label': '设备连接引导' });
  const addButton = oldEmpty.querySelector('[data-action="open-connect"]');
  if (addButton) {
    addButton.replaceChildren(icon('bluetooth'), document.createTextNode('添加设备'));
  }

  const checklist = element('div', { class: 'studio-empty-checklist' });
  const checkTitle = element('h4', { class: 'studio-empty-checklist-title' });
  checkTitle.textContent = '配对前准备';
  const steps = [
    '长按眼镜电源键 3 秒开机，确认指示灯亮起',
    '开启手机蓝牙，并将眼镜放在手机附近',
    '无需登录也可先本地配对与采集，随时再同步账号',
  ];
  checklist.append(checkTitle);
  steps.forEach((text, i) => {
    const row = element('div', { class: 'studio-empty-step' });
    const num = element('b');
    num.textContent = String(i + 1);
    const span = element('span');
    span.textContent = text;
    row.append(num, span);
    checklist.append(row);
  });

  const helpButton = oldEmpty.querySelector('[data-action="show-connection-help"]');
  if (helpButton) {
    helpButton.replaceChildren(icon('question'), document.createTextNode('查看连接帮助'));
  }

  actions.append(addButton, checklist, helpButton);
  scroll.append(hero, actions);

  oldHeader?.remove();
  oldEmpty?.replaceWith(scroll);
  if (bottomNav) scroll.after(bottomNav);

  screen.classList.add('studio-ionic', 'studio-console-empty');
}

