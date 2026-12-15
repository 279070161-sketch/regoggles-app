import { initializeIonicFiles as initializeIonic } from './vendor/ionic-files/ionic-files.js';

export function element(tag, attributes = {}) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}

export function replaceElement(source, tag, attributes) {
  const replacement = element(tag, attributes);
  replacement.append(...source.childNodes);
  source.replaceWith(replacement);
  return replacement;
}

export function replaceSegment(group, attribute, className, onChange) {
  const segment = element('ion-segment', {
    class: `studio-ionic-segment ${className}`,
    'aria-label': group.getAttribute('aria-label'),
    value: group.querySelector('.is-active').getAttribute(attribute),
  });
  for (const previous of group.querySelectorAll('button')) {
    const value = previous.getAttribute(attribute);
    const button = element('ion-segment-button', { value, [attribute]: value, class: previous.className });
    const label = element('span', { class: 'studio-ionic-segment-label' });
    label.append(...previous.childNodes);
    button.append(label);
    segment.append(button);
  }
  segment.addEventListener('ionChange', ({ detail }) => {
    for (const button of segment.children) {
      button.classList.toggle('is-active', button.value === detail.value);
    }
    onChange(detail.value);
  });
  group.replaceWith(segment);
  return segment;
}

function loadStyle(url) {
  const style = element('link', { rel: 'stylesheet', href: url });
  return new Promise((resolve, reject) => {
    style.addEventListener('load', resolve, { once: true });
    style.addEventListener('error', reject, { once: true });
    document.head.append(style);
  });
}

const baseStyle = loadStyle(new URL('./studio-ionic.css', import.meta.url));
let initialized = false;

export async function loadIonic(pageStyle) {
  await Promise.all([baseStyle, loadStyle(pageStyle)]);
  if (!initialized) {
    initializeIonic();
    initialized = true;
  }
}
