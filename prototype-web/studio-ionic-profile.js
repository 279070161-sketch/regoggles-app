import { element, replaceElement, loadIonic } from './studio-ionic.js';

const profileIcons = {
  language: 'translate',
  notifications: 'bell',
  password: 'lock-key',
  delete: 'user-minus',
  help: 'question',
  about: 'info',
  'profile-permissions': 'shield-check',
  'profile-follow': 'users-three',
  'clear-cache': 'trash',
  'profile-policies': 'file-text',
};

export async function installIonicProfile(icon) {
  await loadIonic(new URL('./studio-ionic-profile.css', import.meta.url));
  const screen = document.querySelector('.profile-screen');
  screen.querySelector('.profile-top').remove();

  const guest = screen.querySelector('#profile-guest');
  const avatar = guest.querySelector(':scope > span');
  avatar.className = 'studio-profile-avatar';
  avatar.replaceChildren(icon('user'));
  const intro = element('div', { class: 'studio-profile-intro' });
  const signInHint = guest.querySelector('p');
  signInHint.textContent = '登录 SenseCraft，同步设备与偏好。';
  intro.append(guest.querySelector('h2'), signInHint);
  avatar.after(intro);
  replaceElement(guest.querySelector('button'), 'ion-button', {
    'data-action': 'profile-login', class: 'studio-profile-signin', expand: 'block',
  });

  const identity = screen.querySelector('.profile-identity');
  const identityItem = element('ion-item', {
    button: '', lines: 'none', detail: 'false',
    'data-action': 'open-profile-detail', 'data-profile-target': 'personal',
  });
  const accountAvatar = element('span', { class: 'studio-profile-avatar', slot: 'start' });
  accountAvatar.append(icon('user'));
  const accountDetails = element('div', { class: 'studio-profile-intro' });
  accountDetails.append(identity.querySelector('h2'), identity.querySelector('p'));
  const accountCaret = icon('caret-right');
  accountCaret.slot = 'end';
  identityItem.append(accountAvatar, accountDetails, accountCaret);
  identity.replaceChildren(identityItem);

  for (const group of screen.querySelectorAll('.profile-group')) {
    const title = group.querySelector('h3');
    if (group.querySelector('[data-action="profile-follow"]')) title.textContent = '帮助与社区';
    const list = replaceElement(group.querySelector(':scope > div'), 'ion-list', {
      class: 'studio-ionic-list', lines: 'none', 'aria-label': title.textContent,
    });
    for (const button of list.querySelectorAll('button')) {
      const { action, profileTarget } = button.dataset;
      const attributes = { button: '', lines: 'none', detail: 'false', 'data-action': action };
      if (profileTarget) attributes['data-profile-target'] = profileTarget;
      const row = replaceElement(button, 'ion-item', attributes);
      row.className = button.className;
      row.hidden = button.hidden;
      row.querySelector('b')?.remove();
      const symbol = icon(profileIcons[profileTarget || action]);
      symbol.slot = 'start';
      row.prepend(symbol);
      const value = row.querySelector('em');
      if (value) value.slot = 'end';
      const caret = icon('caret-right');
      caret.slot = 'end';
      row.append(caret);
    }
  }

  const previousSignOut = screen.querySelector('.profile-logout');
  const signOut = replaceElement(previousSignOut, 'ion-button', {
    fill: 'clear', expand: 'block', class: previousSignOut.className, 'data-action': 'profile-logout',
  });
  signOut.hidden = previousSignOut.hidden;
  const signOutIcon = icon('sign-out');
  signOutIcon.slot = 'start';
  signOut.prepend(signOutIcon);

  const details = document.querySelector('.profile-detail-screen');
  details.classList.add('studio-profile-detail');
  details.querySelector('[data-action="close-profile-detail"]').replaceChildren(icon('arrow-left'));

  // 1. Personal profile: Phosphor user & camera icons + real third-party brand logos
  const personal = details.querySelector('[data-profile-view="personal"]');
  if (personal) {
    personal.querySelector('.profile-photo > span')?.replaceChildren(icon('user'));
    personal.querySelector('.profile-photo > i')?.replaceChildren(icon('camera'));
    const labels = [...personal.querySelectorAll(':scope > label')];
    if (labels.length && !personal.querySelector('.studio-profile-card')) {
      const card = element('div', { class: 'studio-profile-card' });
      labels[0].before(card);
      card.append(...labels);
    }
    const linked = personal.querySelector('.linked-accounts');
    if (linked && !linked.querySelector('.studio-linked-list')) {
      const list = element('div', { class: 'studio-linked-list' });
      const providers = [
        { name: 'Apple', logo: 'assets/google.svg', alt: 'Apple' },
        { name: 'Google', logo: 'assets/apple.svg', alt: 'Google' },
        { name: 'GitHub', logo: 'assets/github.svg', alt: 'GitHub' },
      ];
      [...linked.querySelectorAll(':scope > span')].forEach((row, idx) => {
        const provider = providers[idx];
        const status = row.querySelector('em');
        const isConnected = status && status.textContent.trim() !== '未连接';
        row.className = isConnected ? 'studio-linked-row is-connected' : 'studio-linked-row';
        const badge = element('span', { class: 'studio-linked-icon', 'aria-hidden': 'true' });
        if (provider) {
          badge.append(element('img', { src: provider.logo, alt: provider.alt }));
        }
        const nameEl = element('strong');
        nameEl.textContent = provider ? provider.name : '';
        row.replaceChildren(badge, nameEl);
        if (status) row.append(status);
        list.append(row);
      });
      linked.append(list);
    }
  }

  // 2. Language: standard circular Radio indicators synced with selection
  const languageView = details.querySelector('[data-profile-view="language"]');
  if (languageView) {
    const syncLanguageRadios = () => {
      for (const btn of languageView.querySelectorAll('[data-language]')) {
        const mark = btn.querySelector('i');
        const selected = Boolean(mark && mark.textContent.trim());
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-checked', String(selected));
      }
    };
    syncLanguageRadios();
    languageView.addEventListener('click', () => queueMicrotask(syncLanguageRadios));
  }

  // 3. Notifications: crisp Phosphor icons inside semantic badges
  const noticeView = details.querySelector('[data-profile-view="notifications"]');
  if (noticeView) {
    const noticeGlyphs = ['upload-simple', 'hard-drive', 'check'];
    [...noticeView.querySelectorAll('.notification-list > button')].forEach((btn, idx) => {
      const badge = btn.querySelector(':scope > i');
      if (badge && noticeGlyphs[idx]) badge.replaceChildren(icon(noticeGlyphs[idx]));
    });
  }

  // 4. Password: group form inputs inside a white Studio card
  const passwordView = details.querySelector('[data-profile-view="password"]');
  if (passwordView && !passwordView.querySelector('.studio-profile-card')) {
    const stack = passwordView.querySelector('.form-stack');
    const labels = [...(stack?.querySelectorAll(':scope > label') || [])];
    if (stack && labels.length) {
      const card = element('div', { class: 'studio-profile-card' });
      labels[0].before(card);
      card.append(...labels);
    }
  }

  // 5. Delete account: Phosphor user-minus icon inside a clean confirmation card
  const deleteView = details.querySelector('[data-profile-view="delete"]');
  if (deleteView && !deleteView.querySelector('.studio-delete-card')) {
    const badge = deleteView.querySelector(':scope > span');
    badge?.replaceChildren(icon('user-minus'));
    const card = element('div', { class: 'studio-delete-card' });
    const title = deleteView.querySelector('h2');
    const desc = deleteView.querySelector('p');
    if (badge) badge.before(card);
    if (badge) card.append(badge);
    if (title) card.append(title);
    if (desc) card.append(desc);
  }

  // 6. Help & Feedback: Phosphor carets and clean section structure
  const helpView = details.querySelector('[data-profile-view="help"]');
  if (helpView) {
    const links = helpView.querySelector('.help-links');
    if (links && !links.querySelector('.studio-help-list')) {
      const list = element('div', { class: 'studio-help-list' });
      for (const btn of links.querySelectorAll(':scope > button')) {
        btn.querySelector('b')?.replaceChildren(icon('caret-right'));
        list.append(btn);
      }
      links.append(list);
    }
  }

  // 7. About reGoggles: replace broken regoggles_front.png with regoggles-oblique.png + Phosphor carets
  const aboutView = details.querySelector('[data-profile-view="about"]');
  if (aboutView) {
    const heroImg = aboutView.querySelector('.about-logo img');
    if (heroImg) heroImg.setAttribute('src', 'assets/regoggles-oblique.png');
    for (const btn of aboutView.querySelectorAll('.about-list > button')) {
      btn.querySelector('b')?.replaceChildren(icon('caret-right'));
    }
  }

  screen.querySelector('.bottom-nav').before(element('div', { class: 'settings-toast', role: 'status' }));
  screen.classList.add('studio-ionic', 'studio-profile');
}
