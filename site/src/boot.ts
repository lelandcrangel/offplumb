// Runs before the page is drawn, so it starts in the theme the visitor's system asks for.
document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
