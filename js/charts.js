/**
 * ApexStore - Interactive Chart Engine with Theme Synchronization
 */

let revenueChartInstance = null;
let categoryChartInstance = null;
let sellerChartInstance = null;

const REPORT_SLICE_COLORS = ['#1e40af', '#f97316', '#facc15'];

const CHART_DATA = {
  monthly: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    revenue: [24000, 29000, 27500, 36000, 42000, 39500, 47000, 52000, 48000, 56000, 61000, 68000],
    expenses: [12000, 14500, 13000, 17500, 19000, 18500, 21000, 23500, 22000, 24000, 27000, 29500]
  },
  weekly: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    revenue: [4200, 5800, 6100, 7900, 9200, 11400, 8500],
    expenses: [1900, 2400, 2700, 3200, 3800, 4500, 3600]
  },
  yearly: {
    labels: ['2022', '2023', '2024', '2025', '2026'],
    revenue: [280000, 390000, 510000, 640000, 780000],
    expenses: [140000, 185000, 230000, 290000, 340000]
  }
};

function getChartColors() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    gridColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)',
    textColor: isDark ? '#94a3b8' : '#64748b',
    tooltipBg: isDark ? '#1e293b' : '#0f172a',
    tooltipText: '#ffffff',
    primary: isDark ? '#60a5fa' : '#1e40af',
    secondary: isDark ? '#64748b' : '#94a3b8'
  };
}

function initRevenueChart() {
  const ctx = document.getElementById('revenueChart');
  if (!ctx) return;
  if (revenueChartInstance) {
    try { revenueChartInstance.destroy(); } catch (e) {}
    revenueChartInstance = null;
  }

  const colors = getChartColors();
  const data = CHART_DATA.monthly;

  revenueChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.labels,
      datasets: [
        {
          label: 'Revenue',
          data: data.revenue,
          borderColor: colors.primary,
          pointBackgroundColor: colors.primary,
          borderWidth: 2,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 4
        },
        {
          label: 'Expenses',
          data: data.expenses,
          borderColor: colors.secondary,
          pointBackgroundColor: colors.secondary,
          borderWidth: 1.5,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          align: 'end',
          labels: {
            color: colors.textColor,
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 6,
            boxHeight: 6,
            font: { family: "'Plus Jakarta Sans', sans-serif", size: 12, weight: '600' }
          }
        },
        tooltip: {
          backgroundColor: colors.tooltipBg,
          titleColor: colors.tooltipText,
          bodyColor: colors.tooltipText,
          padding: 12,
          cornerRadius: 8,
          displayColors: true,
          callbacks: {
            label: function(context) {
              return ` ${context.dataset.label}: $${context.parsed.y.toLocaleString()}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false, drawBorder: false },
          ticks: { color: colors.textColor, font: { family: "'Plus Jakarta Sans', sans-serif" } }
        },
        y: {
          grid: { color: colors.gridColor, drawBorder: false },
          ticks: {
            color: colors.textColor,
            font: { family: "'Plus Jakarta Sans', sans-serif" },
            callback: function(value) {
              return '$' + (value >= 1000 ? (value / 1000) + 'k' : value);
            }
          }
        }
      }
    }
  });
  setupTimeframeButtons();
}

function buildSliceChart(canvasId, previous, type, labels, values) {
  const ctx = document.getElementById(canvasId);
  if (previous) {
    try { previous.destroy(); } catch (e) {}
  }
  if (!ctx) return null;

  const colors = getChartColors();
  return new Chart(ctx, {
    type,
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: REPORT_SLICE_COLORS,
        borderWidth: 0,
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: type === 'doughnut' ? '78%' : 0,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: colors.tooltipBg,
          titleColor: colors.tooltipText,
          bodyColor: colors.tooltipText,
          padding: 10,
          cornerRadius: 6,
          callbacks: {
            label: (context) => ` ${context.label}: ${context.parsed}%`
          }
        }
      }
    }
  });
}

function initCategoryChart() {
  categoryChartInstance = buildSliceChart('categoryChart', categoryChartInstance, 'doughnut', ['Electronics', 'Fashion', 'Home & Living'], [62, 28, 10]);
}

function initSellerChart() {
  sellerChartInstance = buildSliceChart('sellerChart', sellerChartInstance, 'pie', ['New customers', 'Returning', 'VIP members'], [54, 33, 13]);
}

// Update charts on theme change
window.addEventListener('apexThemeChanged', () => {
  const colors = getChartColors();
  if (revenueChartInstance) {
    revenueChartInstance.options.scales.x.ticks.color = colors.textColor;
    revenueChartInstance.options.scales.y.ticks.color = colors.textColor;
    revenueChartInstance.options.scales.y.grid.color = colors.gridColor;
    revenueChartInstance.options.plugins.legend.labels.color = colors.textColor;
    revenueChartInstance.options.plugins.tooltip.backgroundColor = colors.tooltipBg;
    revenueChartInstance.data.datasets[0].borderColor = colors.primary;
    revenueChartInstance.data.datasets[1].borderColor = colors.secondary;
    revenueChartInstance.data.datasets[0].pointBackgroundColor = colors.primary;
    revenueChartInstance.data.datasets[1].pointBackgroundColor = colors.secondary;
    revenueChartInstance.update();
  }

  [categoryChartInstance, sellerChartInstance].forEach(chart => {
    if (!chart) return;
    chart.options.plugins.tooltip.backgroundColor = colors.tooltipBg;
    chart.update();
  });
});

// Time pill filter switcher
function setupTimeframeButtons() {
  const buttons = document.querySelectorAll('.time-pill-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const period = btn.getAttribute('data-period');
      if (revenueChartInstance && CHART_DATA[period]) {
        revenueChartInstance.data.labels = CHART_DATA[period].labels;
        revenueChartInstance.data.datasets[0].data = CHART_DATA[period].revenue;
        revenueChartInstance.data.datasets[1].data = CHART_DATA[period].expenses;
        revenueChartInstance.update();
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (typeof Chart !== 'undefined') {
    initRevenueChart();
    initCategoryChart();
    initSellerChart();
  }
});
