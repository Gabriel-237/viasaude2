/* Funções utilitárias genéricas (DOM, clonagem, fetch com timeout, formatação). */

function cloneObj(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function fetchWithTimeout(url, options = {}, timeoutMs = 5500) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(id));
}

function $(selector) {
  return document.querySelector(selector);
}

function formatNumber(value) {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }).format(Math.round(value));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function shortNumber(value) {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1).replace('.', ',')} mi`;
  if (value >= 1000) return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1).replace('.', ',')} mil`;
  return formatNumber(value);
}
