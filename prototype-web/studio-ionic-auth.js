import { element, loadIonic } from './studio-ionic.js';

export async function installIonicAuth(screen, icon) {
  await loadIonic(new URL('./studio-ionic-auth.css', import.meta.url));

  // 1. Replace back chevron with Phosphor arrow-left
  const backBtn = screen.querySelector('#auth-back');
  if (backBtn) backBtn.replaceChildren(icon('arrow-left'));

  // 2. Restructure Entry View: Clean charcoal brand hero (matching official site) + OAuth-first white sheet
  const entry = screen.querySelector('[data-auth-view="entry"]');
  if (entry && !entry.querySelector('.studio-auth-hero')) {
    const hero = element('div', { class: 'studio-auth-hero' });

    const heroCopy = element('div', { class: 'studio-auth-copy' });
    const title = entry.querySelector('h2');
    if (title) title.textContent = 'reGoggles';
    const intro = entry.querySelector('.login-intro');
    if (intro) intro.textContent = '登录 SenseCraft 账号，管理设备与采集内容';
    heroCopy.append(title, intro);

    const brandProduct = entry.querySelector('.brand-product');
    const heroImg = brandProduct?.querySelector('img');
    if (document.body.classList.contains('studio-card-embed')) {
      if (heroImg) heroImg.src = 'assets/regoggles-oblique.png';
    } else if (heroImg) {
      heroImg.remove();
    }

    hero.append(heroCopy, brandProduct);

    if (brandProduct && !document.body.classList.contains('studio-card-embed')) {
      import('./studio-goggles-3d.js')
        .then(({ mountGoggles3D }) => {
          const controller = mountGoggles3D(brandProduct, {
            onReady: () => brandProduct.classList.add('is-3d-ready'),
          });
          // Replay commercial opening animation when returning to login entry
          new MutationObserver(() => {
            if (screen.classList.contains('is-active') && !entry.hidden) {
              controller.replay();
            }
          }).observe(screen, { attributes: true, attributeFilter: ['class'] });
        })
        .catch(err => console.warn('3D showcase unavailable:', err));
    }

    const body = element('div', { class: 'studio-auth-body' });
    const providerStack = entry.querySelector('.provider-stack');
    for (const btn of providerStack.querySelectorAll('.provider-button')) {
      const name = btn.dataset.provider;
      const logo = btn.querySelector('img');
      if (name && logo) {
        const label = element('span');
        label.textContent = `使用 ${name} 继续`;
        btn.replaceChildren(logo, label);
      }
    }

    const divider = entry.querySelector('.divider');
    const dividerSpan = divider?.querySelector('span');
    if (dividerSpan) dividerSpan.textContent = '或使用邮箱';

    const emailForm = entry.querySelector('#email-form');
    const emailInput = emailForm.querySelector('#email');
    const emailError = emailForm.querySelector('#email-error');
    const emailSubmit = emailForm.querySelector('button[type="submit"]');
    emailInput.placeholder = '输入邮箱地址';
    const inlineBox = element('div', { class: 'studio-email-inline' });
    inlineBox.append(emailInput, emailSubmit);
    emailForm.replaceChildren(inlineBox, emailError);

    const legal = entry.querySelector('.legal');
    body.append(providerStack, divider, emailForm, legal);
    entry.replaceChildren(hero, body);
  }

  // 3. Upgrade Verify View: Email chip + 6-digit Segmented OTP boxes
  const verify = screen.querySelector('[data-auth-view="verify"]');
  if (verify && !verify.querySelector('.studio-otp-wrap')) {
    const heading = verify.querySelector('.auth-heading');
    const verifyEmail = verify.querySelector('#verify-email');
    const editEmail = verify.querySelector('#edit-email');
    const headingP = heading.querySelector('p');
    headingP.textContent = '6 位验证码已发送至以下邮箱：';

    const emailChip = element('div', { class: 'studio-auth-account-chip' });
    editEmail.textContent = '修改';
    emailChip.append(icon('user'), verifyEmail, editEmail);
    heading.append(emailChip);

    const codeInput = verify.querySelector('#verification-code');
    const codeLabel = verify.querySelector('label[for="verification-code"]');
    if (codeLabel) codeLabel.classList.add('sr-only');

    const otpWrap = element('div', { class: 'studio-otp-wrap' });
    const cells = element('div', { class: 'studio-otp-cells', 'aria-hidden': 'true' });
    const cellList = Array.from({ length: 6 }, () => {
      const cell = element('span', { class: 'studio-otp-cell' });
      cells.append(cell);
      return cell;
    });

    codeInput.before(otpWrap);
    otpWrap.append(codeInput, cells);

    const codeError = verify.querySelector('#code-error');
    const syncOtp = () => {
      const val = codeInput.value || '';
      const focused = document.activeElement === codeInput;
      otpWrap.classList.toggle('has-error', Boolean(codeError?.textContent));
      cellList.forEach((cell, idx) => {
        const ch = val[idx] || '';
        cell.textContent = ch;
        cell.classList.toggle('is-filled', Boolean(ch));
        cell.classList.toggle('is-current', focused && idx === Math.min(val.length, 5) && !ch);
      });
    };

    codeInput.addEventListener('input', syncOtp);
    codeInput.addEventListener('focus', syncOtp);
    codeInput.addEventListener('blur', syncOtp);
    new MutationObserver(syncOtp).observe(codeError, { childList: true, characterData: true, subtree: true });
    new MutationObserver(() => {
      if (!verify.hidden) {
        syncOtp();
        if (!document.body.classList.contains('studio-card-embed')) {
          setTimeout(() => codeInput.focus(), 60);
        }
      }
    }).observe(verify, { attributes: true, attributeFilter: ['hidden'] });
    syncOtp();

    const usePassword = verify.querySelector('#use-password');
    if (usePassword) usePassword.textContent = '改用密码登录';
  }

  // 4. Upgrade Password View: Clean header + Account chip + aligned Forgot link
  const passwordView = screen.querySelector('[data-auth-view="password"]');
  if (passwordView && !passwordView.querySelector('.studio-auth-account-chip')) {
    const oldBrand = passwordView.querySelector('.auth-brand-small');
    const heading = element('header', { class: 'auth-heading' });
    const h2 = element('h2');
    h2.textContent = '密码登录';
    const sub = element('p');
    sub.textContent = '使用 SenseCraft 账号密码登录';
    const chip = element('div', { class: 'studio-auth-account-chip' });
    const emailDisplay = element('span');
    chip.append(icon('user'), emailDisplay);
    heading.append(h2, sub, chip);
    if (oldBrand) oldBrand.replaceWith(heading);

    const pwEmailInput = passwordView.querySelector('#password-email');
    const pwEmailLabel = passwordView.querySelector('label[for="password-email"]');
    if (pwEmailInput) pwEmailInput.hidden = true;
    if (pwEmailLabel) pwEmailLabel.hidden = true;

    const syncPasswordEmail = () => {
      if (!passwordView.hidden && pwEmailInput) {
        emailDisplay.textContent = pwEmailInput.value || 'demo@regoggles.example';
      }
    };
    new MutationObserver(syncPasswordEmail).observe(passwordView, { attributes: true, attributeFilter: ['hidden'] });
    syncPasswordEmail();

    // Put Password label and Forgot Password on the same row
    const pwLabel = passwordView.querySelector('label[for="login-password"]');
    const forgotBtn = passwordView.querySelector('#forgot-password');
    if (pwLabel && forgotBtn) {
      const row = element('div', { class: 'studio-field-row' });
      pwLabel.before(row);
      row.append(pwLabel, forgotBtn);
    }

    const useCode = passwordView.querySelector('#use-code');
    if (useCode) useCode.textContent = '改用验证码登录';

    // Upgrade agreement checkbox to unified Studio rounded-square checkbox
    const agreeLabel = passwordView.querySelector('.agreement-check');
    const agreeInput = agreeLabel?.querySelector('input[type="checkbox"]');
    if (agreeInput && !agreeLabel.querySelector('.studio-checkbox')) {
      const box = element('span', { class: 'studio-checkbox', 'aria-hidden': 'true' });
      box.append(icon('check'));
      agreeInput.after(box);
    }
  }

  // 5. Upgrade Set-Password View: Live interactive password rule checklist
  const setPwView = screen.querySelector('[data-auth-view="set-password"]');
  if (setPwView && !setPwView.querySelector('.studio-pw-rules')) {
    const newPw = setPwView.querySelector('#new-password');
    const oldRule = setPwView.querySelector('.password-rule');
    const rules = element('div', { class: 'studio-pw-rules', 'aria-live': 'polite' });

    const makeRule = text => {
      const item = element('span', { class: 'studio-pw-rule' });
      const badge = element('i');
      badge.append(icon('check'));
      item.append(badge, document.createTextNode(text));
      return item;
    };
    const ruleLength = makeRule('8–16 个字符');
    const ruleMix = makeRule('包含字母和数字');
    rules.append(ruleLength, ruleMix);
    if (oldRule) oldRule.replaceWith(rules);

    const syncRules = () => {
      const val = newPw.value || '';
      ruleLength.classList.toggle('is-met', val.length >= 8 && val.length <= 16);
      ruleMix.classList.toggle('is-met', /[A-Za-z]/.test(val) && /\d/.test(val));
    };
    newPw.addEventListener('input', syncRules);
    syncRules();

    const submitBtn = setPwView.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.textContent = '完成并登录';
  }

  // 6. Replace all password visibility toggles ("◉") with Phosphor eye / eye-slash
  for (const toggle of screen.querySelectorAll('[data-toggle-password]')) {
    const syncEye = () => {
      const input = document.querySelector(`#${toggle.dataset.togglePassword}`);
      const visible = input && input.type === 'text';
      toggle.replaceChildren(icon(visible ? 'eye-slash' : 'eye'));
    };
    syncEye();
    new MutationObserver(syncEye).observe(toggle, { attributes: true, attributeFilter: ['aria-label'] });
  }

  screen.classList.add('studio-ionic', 'studio-auth');
}
