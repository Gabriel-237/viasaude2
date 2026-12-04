/* Gráficos desenhados em Canvas. */

function getCanvasColors() {
  const styles = getComputedStyle(document.documentElement);
  return {
    grid: styles.getPropertyValue('--chart-grid').trim() || '#edf1f4',
    axis: styles.getPropertyValue('--chart-axis').trim() || '#8c9aa7'
  };
}

function drawBarChart() {
  const canvas = $('#bar-chart');
  const context = prepareCanvas(canvas);
  if (!context) return;
  const { grid, axis } = getCanvasColors();
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const padding = { top: 12, right: 10, bottom: 32, left: 52 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const labels = Object.entries(DISEASES);
  const stateA = $('#state-a-select')?.value || 'BR';
  const stateB = $('#state-b-select')?.value || 'SP';
  const max = Math.max(1, ...labels.flatMap(([key]) => [getMetrics(stateA, key).cases, getMetrics(stateB, key).cases]));
  const step = max / 4;

  context.font = '10px DM Sans, sans-serif';
  context.textBaseline = 'middle';
  for (let tick = 0; tick <= 4; tick += 1) {
    const value = step * tick;
    const y = padding.top + plotHeight - (tick / 4) * plotHeight;
    context.strokeStyle = grid;
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(padding.left, y);
    context.lineTo(width - padding.right, y);
    context.stroke();
    context.fillStyle = axis;
    context.textAlign = 'right';
    context.fillText(shortNumber(value), padding.left - 7, y);
  }

  const groupWidth = plotWidth / labels.length;
  const barWidth = Math.min(20, groupWidth * 0.28);
  labels.forEach(([key, disease], index) => {
    const center = padding.left + groupWidth * (index + 0.5);
    [[stateA, '#3185b8', -barWidth - 1.5], [stateB, '#37b5ae', 1.5]].forEach(([uf, color, offset]) => {
      const value = getMetrics(uf, key).cases;
      const barHeight = Math.max(2, (value / max) * plotHeight);
      context.fillStyle = color;
      roundedRect(context, center + offset, padding.top + plotHeight - barHeight, barWidth, barHeight, 4);
    });
    context.fillStyle = axis;
    context.textAlign = 'center';
    context.textBaseline = 'top';
    context.fillText(disease.shortLabel, center, height - padding.bottom + 10);
  });
}

function drawLineChart() {
  const canvas = $('#line-chart');
  const context = prepareCanvas(canvas);
  if (!context) return;
  const { grid, axis } = getCanvasColors();
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const padding = { top: 14, right: 12, bottom: 30, left: 50 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const disease = $('#disease-select')?.value || 'covid';
  const stateA = $('#state-a-select')?.value || 'BR';
  const stateB = $('#state-b-select')?.value || 'SP';
  const a = getMetrics(stateA, disease).monthly;
  const b = getMetrics(stateB, disease).monthly;
  const max = Math.max(1, ...a, ...b);

  context.font = '9.5px DM Sans, sans-serif';
  for (let tick = 0; tick <= 4; tick += 1) {
    const y = padding.top + plotHeight - (tick / 4) * plotHeight;
    context.strokeStyle = grid;
    context.beginPath();
    context.moveTo(padding.left, y);
    context.lineTo(width - padding.right, y);
    context.stroke();
    context.fillStyle = axis;
    context.textAlign = 'right';
    context.textBaseline = 'middle';
    context.fillText(shortNumber(max * tick / 4), padding.left - 6, y);
  }

  MONTHS.forEach((month, index) => {
    const x = padding.left + (index / (MONTHS.length - 1)) * plotWidth;
    context.fillStyle = axis;
    context.textAlign = 'center';
    context.textBaseline = 'top';
    context.fillText(month, x, height - padding.bottom + 10);
  });

  drawSeries(context, a, max, padding, plotWidth, plotHeight, '#3185b8');
  drawSeries(context, b, max, padding, plotWidth, plotHeight, '#37b5ae');
}

function drawSeries(context, values, max, padding, plotWidth, plotHeight, color) {
  const points = values.map((value, index) => ({
    x: padding.left + (index / (values.length - 1)) * plotWidth,
    y: padding.top + plotHeight - (value / max) * plotHeight
  }));
  context.beginPath();
  points.forEach((point, index) => index ? context.lineTo(point.x, point.y) : context.moveTo(point.x, point.y));
  context.strokeStyle = color;
  context.lineWidth = 2.4;
  context.lineJoin = 'round';
  context.stroke();

  points.forEach((point) => {
    context.beginPath();
    context.arc(point.x, point.y, 2.8, 0, Math.PI * 2);
    context.fillStyle = '#fff';
    context.fill();
    context.strokeStyle = color;
    context.lineWidth = 1.8;
    context.stroke();
  });
}

function prepareCanvas(canvas) {
  if (!canvas) return null;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return null;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const context = canvas.getContext('2d');
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  return context;
}

function roundedRect(context, x, y, width, height, radius) {
  const safeRadius = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  if (context.roundRect) {
    context.roundRect(x, y, width, height, safeRadius);
  } else {
    context.rect(x, y, width, height);
  }
  context.fill();
}
