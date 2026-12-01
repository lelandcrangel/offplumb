// What the docs pages do: the theme switch, copying code, the menu on a phone, and where you are on the page.
import { defineCustomElement as defineHeaderNavigation } from '@pitchfork-ui/elements/components/pf-header-navigation.js';
import { defineCustomElement as defineNavItem } from '@pitchfork-ui/elements/components/pf-nav-item.js';
import { defineCustomElement as defineSwitch } from '@pitchfork-ui/elements/components/pf-switch.js';
import { setUpTheme } from './theme-switch.js';

defineHeaderNavigation();
defineNavItem();
defineSwitch();

setUpTheme();

for (const button of document.querySelectorAll<HTMLButtonElement>('.copy')) {
  button.addEventListener('click', async () => {
    const text = button.closest('figure')!.querySelector('code')!.textContent!;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
    } catch {
      getSelection()!.selectAllChildren(button.closest('figure')!.querySelector('code')!);
      button.textContent = 'Selected';
    }
    setTimeout(() => (button.textContent = 'Copy'), 2000);
  });
}

// Open on a wide page, where it's beside the text, and closed on a phone, where it's above it.
const menu = document.querySelector<HTMLDetailsElement>('#menu')!;
const isWide = matchMedia('(min-width: 60rem)');
const place = () => (menu.open = isWide.matches);
place();
isWide.addEventListener('change', place);
menu.querySelector('.parts')?.addEventListener('click', () => {
  if (!isWide.matches) menu.open = false;
});

// The part being read is marked on the line.
const links = [...document.querySelectorAll<HTMLAnchorElement>('.parts a')];
const heads = links.map((link) => document.getElementById(link.hash.slice(1))!);
const mark = () => {
  let now = -1;
  heads.forEach((head, at) => {
    if (head.getBoundingClientRect().top < 140) now = at;
  });
  if (now < 0 || scrollY < 40) now = 0;
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) now = heads.length - 1;
  links.forEach((link, at) => {
    if (at === now) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
};
let isWaiting = false;
addEventListener(
  'scroll',
  () => {
    if (isWaiting) return;
    isWaiting = true;
    requestAnimationFrame(() => {
      isWaiting = false;
      mark();
    });
  },
  { passive: true },
);
mark();
