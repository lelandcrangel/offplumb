const KEY = 'offplumb-theme';

/** The switch on every page. What's chosen is kept for the next page, and until then it's the system's theme. */
export function setUpTheme() {
  const themeSwitch = document.querySelector<HTMLElement & { checked: boolean }>('#theme')!;
  const show = (isDark: boolean) => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    themeSwitch.checked = isDark;
  };
  let isChosen = false;
  try {
    isChosen = localStorage.getItem(KEY) !== null;
  } catch {
    // Storage can be off.
  }
  // boot.js has set it already.
  show(document.documentElement.dataset.theme === 'dark');
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', ({ matches }) => {
    if (!isChosen) show(matches);
  });
  themeSwitch.addEventListener('pfChange', () => {
    isChosen = true;
    show(themeSwitch.checked);
    try {
      localStorage.setItem(KEY, themeSwitch.checked ? 'dark' : 'light');
    } catch {
      // Then it lasts until the next page.
    }
  });
}
