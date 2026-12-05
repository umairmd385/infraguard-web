(function () {
  try {
    var saved = localStorage.getItem('infraguard-theme');
    var theme = saved === 'light' || saved === 'dark' ? saved : 'dark';
    var root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
  } catch {
    /* localStorage unavailable (private mode, etc.): keep the default theme */
  }
})();
