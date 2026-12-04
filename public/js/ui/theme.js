/* Tema claro/escuro. */

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem('vigia_saude_theme', theme); } catch {}
  const isDark = theme === 'dark';
  const icon = $('#theme-icon');
  const label = $('#theme-label');
  if (icon) icon.textContent = isDark ? '☀' : '☾';
  if (label) label.textContent = isDark ? 'Claro' : 'Escuro';
  drawBarChart();
  drawLineChart();
}

function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem('vigia_saude_theme'); } catch {}
  const preferredDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (preferredDark ? 'dark' : 'light'));

  const btn = $('#theme-toggle-btn');
  if (btn) {
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }
}
