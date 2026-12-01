// Runs before the page is drawn, so it starts in the theme that was chosen, or the one the visitor's system asks for.
let chosen: string | null = null;
try {
  chosen = localStorage.getItem('offplumb-theme');
} catch {
  // Storage can be off.
}
const isDark = chosen ? chosen === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
