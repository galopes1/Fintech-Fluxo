/* ==========================================================================
   FLUXO — Finanças em Movimento
   Interatividade, Estado Financeiro, Gráfico SVG Animado, Tetos & Relatórios
   Compatível 100% com abertura direta via arquivo local (file://)
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_KEY = 'fluxo_fintech_state_v1';
  var REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Icon SVGs (uniform 1.75px stroke — zero emojis)
  var ICONS = {
    moradia: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    transporte: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>',
    lazer: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/></svg>',
    compras: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    alimentacao: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
    saude: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M12 10v4"/><path d="M10 12h4"/></svg>',
    receita: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    outros: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" x2="7.01" y1="7" y2="7"/></svg>'
  };

  var MONTH_LABELS = {
    '2026-09': { short: 'Set/26', full: 'Setembro de 2026', start: '2026-09-01', end: '2026-09-30' },
    '2026-10': { short: 'Out/26', full: 'Outubro de 2026', start: '2026-10-01', end: '2026-10-31' },
    '2026-11': { short: 'Nov/26', full: 'Novembro de 2026', start: '2026-11-01', end: '2026-11-30' }
  };

  var VIEW_META = {
    dashboard: {
      title: 'Visão geral',
      subtitle: 'Entradas, saídas e metas em tempo real'
    },
    limites: {
      title: 'Teto de gastos',
      subtitle: 'Tetos mensais por categoria com alerta em 75%'
    },
    contas: {
      title: 'Contas fixas',
      subtitle: 'Lembretes automáticos 7 e 3 dias antes'
    },
    extrato: {
      title: 'Extrato e PDF',
      subtitle: 'Filtre períodos e exporte relatórios em PDF ou CSV'
    }
  };

  // Initial State — Harmonized with Fluxo Wireframes (Out/26: Entradas R$4.000, Saídas R$3.000, Saldo R$1.000, Teto R$4.000)
  function getDefaultState() {
    return {
      activeMonth: '2026-10',
      activeView: 'dashboard',
      activeCategoryFilter: 'all',
      searchQuery: '',
      highlightedCategory: null,
      privacyMode: false,
      theme: 'light',
      categories: [
        { id: 'moradia', name: 'Moradia', color: '#008F52', limit: 1500, alertEnabled: true, icon: 'moradia' },
        { id: 'transporte', name: 'Transporte', color: '#1D4ED8', limit: 1000, alertEnabled: true, icon: 'transporte' },
        { id: 'lazer', name: 'Lazer', color: '#D97706', limit: 450, alertEnabled: true, icon: 'lazer' },
        { id: 'compras', name: 'Compras', color: '#6D28D9', limit: 400, alertEnabled: true, icon: 'compras' },
        { id: 'alimentacao', name: 'Alimentação', color: '#0D9488', limit: 400, alertEnabled: true, icon: 'alimentacao' },
        { id: 'saude', name: 'Saúde', color: '#E11D48', limit: 250, alertEnabled: true, icon: 'saude' }
      ],
      transactions: [
        // --- OUTUBRO 2026 (Exact Wireframe Match) ---
        { id: 'tx-101', type: 'expense', amount: 120.00, category: 'transporte', description: 'Combustível — Posto Shell', date: '2026-10-11', time: '16:00', method: 'Cartão', receipt: 'nota-combustivel.pdf' },
        { id: 'tx-102', type: 'income', amount: 160.00, category: 'receita', description: 'Freelancer no fim de semana', date: '2026-10-10', time: '18:30', method: 'Dinheiro', receipt: null },
        { id: 'tx-103', type: 'expense', amount: 50.00, category: 'lazer', description: 'iFood — Jantar de sexta', date: '2026-10-09', time: '20:00', method: 'Pix', receipt: null },
        { id: 'tx-104', type: 'expense', amount: 30.00, category: 'transporte', description: 'Uber — Trajeto faculdade', date: '2026-10-07', time: '16:00', method: 'Cartão', receipt: null },
        { id: 'tx-105', type: 'expense', amount: 180.00, category: 'compras', description: 'Teclado mecânico e acessórios', date: '2026-10-06', time: '14:20', method: 'Cartão', receipt: 'nf-acessorios.pdf' },
        { id: 'tx-106', type: 'expense', amount: 750.00, category: 'transporte', description: 'Seguro e manutenção do carro', date: '2026-10-06', time: '10:15', method: 'Pix', receipt: 'comprovante-seguro.pdf' },
        { id: 'tx-107', type: 'expense', amount: 310.00, category: 'lazer', description: 'Cinema, ingressos e streaming', date: '2026-10-05', time: '21:10', method: 'Cartão', receipt: null },
        { id: 'tx-108', type: 'expense', amount: 1560.00, category: 'moradia', description: 'Aluguel e condomínio mensal', date: '2026-10-05', time: '09:00', method: 'Boleto', receipt: 'boleto-aluguel-out.pdf' },
        { id: 'tx-109', type: 'income', amount: 3840.00, category: 'receita', description: 'Salário mensal — Depósito', date: '2026-10-05', time: '08:00', method: 'Pix', receipt: null },

        // --- SETEMBRO 2026 ---
        { id: 'tx-091', type: 'income', amount: 4200.00, category: 'receita', description: 'Salário + Bônus trimestral', date: '2026-09-05', time: '08:15', method: 'Pix', receipt: null },
        { id: 'tx-092', type: 'expense', amount: 1480.00, category: 'moradia', description: 'Aluguel e condomínio', date: '2026-09-05', time: '09:30', method: 'Boleto', receipt: 'aluguel-set.pdf' },
        { id: 'tx-093', type: 'expense', amount: 460.00, category: 'transporte', description: 'Combustível e estacionamento', date: '2026-09-12', time: '17:40', method: 'Cartão', receipt: null },
        { id: 'tx-094', type: 'expense', amount: 340.00, category: 'alimentacao', description: 'Supermercado mensal', date: '2026-09-14', time: '19:10', method: 'Cartão', receipt: null },
        { id: 'tx-095', type: 'expense', amount: 280.00, category: 'lazer', description: 'Restaurante e passeio', date: '2026-09-19', time: '21:00', method: 'Pix', receipt: null },
        { id: 'tx-096', type: 'expense', amount: 220.00, category: 'saude', description: 'Consulta e farmácia', date: '2026-09-22', time: '11:30', method: 'Cartão', receipt: null },
        { id: 'tx-097', type: 'expense', amount: 190.00, category: 'compras', description: 'Livros técnicos FIAP', date: '2026-09-26', time: '15:00', method: 'Pix', receipt: null },

        // --- NOVEMBRO 2026 ---
        { id: 'tx-111', type: 'income', amount: 4500.00, category: 'receita', description: 'Salário + Projeto Front-end', date: '2026-11-05', time: '08:00', method: 'Pix', receipt: null },
        { id: 'tx-112', type: 'expense', amount: 1500.00, category: 'moradia', description: 'Aluguel e energia elétrica', date: '2026-11-05', time: '09:10', method: 'Boleto', receipt: null },
        { id: 'tx-113', type: 'expense', amount: 380.00, category: 'alimentacao', description: 'Mercado e hortifruti', date: '2026-11-08', time: '18:20', method: 'Cartão', receipt: null },
        { id: 'tx-114', type: 'expense', amount: 320.00, category: 'transporte', description: 'Abastecimento e pedágio', date: '2026-11-10', time: '14:00', method: 'Cartão', receipt: null },
        { id: 'tx-115', type: 'expense', amount: 210.00, category: 'saude', description: 'Academia e suplementos', date: '2026-11-11', time: '07:45', method: 'Pix', receipt: null }
      ],
      bills: [
        { id: 'bill-1', title: 'Internet Fibra 500Mb', amount: 119.90, day: 15, frequency: 'Mensal', category: 'moradia', paid: false, daysLeft: 3 },
        { id: 'bill-2', title: 'Mensalidade Faculdade FIAP', amount: 890.00, day: 19, frequency: 'Mensal', category: 'compras', paid: false, daysLeft: 7 },
        { id: 'bill-3', title: 'Seguro Auto Parcela 4/12', amount: 245.00, day: 25, frequency: 'Mensal', category: 'transporte', paid: false, daysLeft: 13 },
        { id: 'bill-4', title: 'Aluguel Residencial', amount: 1560.00, day: 5, frequency: 'Mensal', category: 'moradia', paid: true, daysLeft: 0 }
      ]
    };
  }

  function loadState() {
    var fallback = getDefaultState();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return Object.assign(fallback, parsed);
    } catch (e) {
      return fallback;
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        activeMonth: state.activeMonth,
        theme: state.theme,
        privacyMode: state.privacyMode,
        categories: state.categories,
        transactions: state.transactions,
        bills: state.bills
      }));
    } catch (e) {
      // Safe no-op under strict file:// policies
    }
  }

  var state = loadState();
  var lastAddedTxId = null;

  // ========================================================================
  // Formatters & Helpers
  // ========================================================================
  function formatBRL(value) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(Number(value) || 0);
  }

  function formatDateBR(isoDate) {
    if (!isoDate) return '';
    var parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    return parts[2] + '/' + parts[1] + '/' + parts[0];
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCategoryObj(catId) {
    if (catId === 'receita') {
      return { id: 'receita', name: 'Receita', color: '#00824B', icon: 'receita', limit: 0, alertEnabled: false };
    }
    for (var i = 0; i < state.categories.length; i++) {
      if (state.categories[i].id === catId) return state.categories[i];
    }
    return { id: catId, name: catId, color: '#475569', icon: 'outros', limit: 500, alertEnabled: true };
  }

  function getMonthTransactions(monthKey) {
    return state.transactions
      .filter(function (tx) { return tx.date && tx.date.indexOf(monthKey) === 0; })
      .sort(function (a, b) {
        var da = (a.date || '') + ' ' + (a.time || '00:00');
        var db = (b.date || '') + ' ' + (b.time || '00:00');
        return db.localeCompare(da);
      });
  }

  // Smooth animated counter for monetary figures
  function animateCurrency(el, targetValue) {
    if (!el) return;
    var prev = parseFloat(el.dataset.rawValue);
    el.dataset.rawValue = String(targetValue);

    if (REDUCED_MOTION || isNaN(prev) || Math.abs(prev - targetValue) < 0.01) {
      el.textContent = formatBRL(targetValue);
      return;
    }

    var duration = 420;
    var startTime = performance.now();
    function tick(now) {
      var progress = Math.min(1, (now - startTime) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = prev + (targetValue - prev) * eased;
      el.textContent = formatBRL(current);
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = formatBRL(targetValue);
      }
    }
    requestAnimationFrame(tick);
  }

  // ========================================================================
  // Toast System
  // ========================================================================
  function showToast(title, detail, tone) {
    var stack = document.getElementById('toastStack');
    if (!stack) return;

    var iconColor = '#10C778';
    var iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
    if (tone === 'warning') {
      iconColor = '#FBBF24';
      iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
    } else if (tone === 'danger') {
      iconColor = '#F87171';
      iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>';
    }

    var item = document.createElement('div');
    item.className = 'toast-item';
    item.innerHTML =
      '<span style="color:' + iconColor + '; margin-top: 1px; flex-shrink: 0;" aria-hidden="true">' + iconSvg + '</span>' +
      '<div class="min-w-0 flex-1">' +
        '<p class="font-semibold text-white leading-snug">' + escapeHtml(title) + '</p>' +
        (detail ? '<p class="text-xs text-slate-300 mt-0.5">' + escapeHtml(detail) + '</p>' : '') +
      '</div>';

    stack.appendChild(item);

    setTimeout(function () {
      item.classList.add('is-leaving');
      setTimeout(function () {
        if (item.parentNode) item.parentNode.removeChild(item);
      }, 200);
    }, 3800);
  }

  // ========================================================================
  // Core Computation for Active Month
  // ========================================================================
  function computeMetrics() {
    var txs = getMonthTransactions(state.activeMonth);
    var income = 0;
    var expense = 0;
    var incomeCount = 0;
    var expenseCount = 0;
    var cardInvoice = 0;
    var byCategory = {};

    txs.forEach(function (tx) {
      if (tx.type === 'income') {
        income += tx.amount;
        incomeCount++;
      } else {
        expense += tx.amount;
        expenseCount++;
        byCategory[tx.category] = (byCategory[tx.category] || 0) + tx.amount;
        if (tx.method === 'Cartão') {
          cardInvoice += tx.amount;
        }
      }
    });

    var totalBudget = state.categories.reduce(function (sum, c) {
      return sum + (Number(c.limit) || 0);
    }, 0);

    var alertCategories = state.categories.filter(function (c) {
      if (!c.alertEnabled || !c.limit) return false;
      var spent = byCategory[c.id] || 0;
      return (spent / c.limit) >= 0.75;
    });

    return {
      txs: txs,
      income: income,
      expense: expense,
      balance: income - expense,
      incomeCount: incomeCount,
      expenseCount: expenseCount,
      cardInvoice: cardInvoice,
      totalBudget: totalBudget,
      byCategory: byCategory,
      alertCategories: alertCategories
    };
  }

  // ========================================================================
  // Render: Dashboard KPIs + Cashflow Runway + Alert Banner
  // ========================================================================
  function renderCommandStrip(metrics) {
    var monthInfo = MONTH_LABELS[state.activeMonth] || { short: state.activeMonth, full: state.activeMonth };

    animateCurrency(document.getElementById('kpiBalance'), metrics.balance);
    animateCurrency(document.getElementById('kpiIncome'), metrics.income);
    animateCurrency(document.getElementById('kpiExpense'), metrics.expense);
    animateCurrency(document.getElementById('kpiBudgetCap'), metrics.totalBudget);
    animateCurrency(document.getElementById('cardInvoiceAmount'), metrics.cardInvoice);

    document.getElementById('kpiPeriodBadge').textContent = monthInfo.short;
    document.getElementById('kpiIncomeCount').textContent =
      metrics.incomeCount + (metrics.incomeCount === 1 ? ' lançamento no mês' : ' lançamentos no mês');
    document.getElementById('kpiExpenseCount').textContent =
      metrics.expenseCount + (metrics.expenseCount === 1 ? ' despesa categorizada' : ' despesas categorizadas');

    // Balance delta badge
    var deltaEl = document.getElementById('kpiBalanceDelta');
    var savePct = metrics.income > 0 ? Math.round((metrics.balance / metrics.income) * 100) : 0;
    if (metrics.balance >= 0) {
      deltaEl.className = 'pill pill-success font-mono-data';
      deltaEl.textContent = '+' + savePct + '% livre';
    } else {
      deltaEl.className = 'pill pill-danger font-mono-data';
      deltaEl.textContent = 'Saldo negativo';
    }

    // Runway Progress Bar
    var pct = metrics.totalBudget > 0 ? Math.round((metrics.expense / metrics.totalBudget) * 100) : 0;
    var clampedPct = Math.min(100, Math.max(0, pct));
    var runwayFill = document.getElementById('runwayFill');
    var runwayPill = document.getElementById('runwayPercentPill');
    var runwayProgressBar = document.getElementById('runwayProgressBar');

    document.getElementById('runwaySpentLabel').textContent = formatBRL(metrics.expense);
    document.getElementById('runwayLimitLabel').textContent = formatBRL(metrics.totalBudget);
    runwayProgressBar.setAttribute('aria-valuenow', String(pct));
    runwayFill.style.width = clampedPct + '%';

    var remaining = metrics.totalBudget - metrics.expense;
    var remTextEl = document.getElementById('runwayRemainingText');

    if (pct >= 100) {
      runwayFill.style.backgroundColor = 'var(--danger)';
      runwayPill.className = 'pill pill-danger font-mono-data';
      runwayPill.textContent = pct + '% · Ultrapassado';
      remTextEl.textContent = 'Excedeu em ' + formatBRL(Math.abs(remaining)) + ' o teto mensal';
    } else if (pct >= 75) {
      runwayFill.style.backgroundColor = 'var(--amber)';
      runwayPill.className = 'pill pill-warning font-mono-data';
      runwayPill.textContent = pct + '% · Atenção';
      remTextEl.textContent = 'Restam ' + formatBRL(remaining) + ' dentro do teto';
    } else {
      runwayFill.style.backgroundColor = 'var(--brand)';
      runwayPill.className = 'pill pill-success font-mono-data';
      runwayPill.textContent = pct + '% · Saudável';
      remTextEl.textContent = 'Restam ' + formatBRL(remaining) + ' dentro do teto';
    }

    // Smart Alert Banner (US02)
    var banner = document.getElementById('dashboardAlertBanner');
    var bannerTitle = document.getElementById('alertBannerTitle');
    var bannerDesc = document.getElementById('alertBannerDesc');

    if (pct >= 75 || metrics.alertCategories.length > 0) {
      banner.classList.remove('hidden');
      if (pct >= 100) {
        banner.style.backgroundColor = 'var(--danger-soft)';
        banner.style.borderColor = 'rgba(220, 38, 38, 0.35)';
        bannerTitle.style.color = 'var(--danger-text)';
        bannerDesc.style.color = 'var(--danger-text)';
        bannerTitle.textContent = 'Teto mensal ultrapassado (' + pct + '% utilizado)';
      } else {
        banner.style.backgroundColor = 'var(--amber-soft)';
        banner.style.borderColor = 'rgba(217, 119, 6, 0.32)';
        bannerTitle.style.color = 'var(--amber-text)';
        bannerDesc.style.color = 'var(--amber-text)';
        if (metrics.alertCategories.length > 0) {
          var names = metrics.alertCategories.slice(0, 3).map(function (c) { return c.name; }).join(', ');
          bannerTitle.textContent = 'Alerta de teto ativo: ' + names + ' atingiram 75% ou mais do limite';
        } else {
          bannerTitle.textContent = 'Atenção ao orçamento mensal: ' + pct + '% do teto global utilizado';
        }
      }
      bannerDesc.textContent = 'Você continua livre para registrar novas despesas — a sinalização ajuda a priorizar os próximos gastos.';
    } else {
      banner.classList.add('hidden');
    }

    // Sidebar badges
    var alertBadge = document.getElementById('sidebarAlertBadge');
    if (alertBadge) {
      alertBadge.textContent = String(metrics.alertCategories.length);
      alertBadge.style.display = metrics.alertCategories.length > 0 ? 'inline-block' : 'none';
    }

    var pendingBillsCount = state.bills.filter(function (b) { return !b.paid; }).length;
    var billsBadge = document.getElementById('sidebarBillsBadge');
    if (billsBadge) {
      billsBadge.textContent = String(pendingBillsCount);
      billsBadge.style.display = pendingBillsCount > 0 ? 'inline-block' : 'none';
    }
  }

  // ========================================================================
  // Render: Interactive SVG Donut Chart (US03 — Signature Move)
  // ========================================================================
  function renderDonutChart(metrics) {
    var monthInfo = MONTH_LABELS[state.activeMonth] || { short: state.activeMonth };
    document.getElementById('chartTitle').textContent = 'Gastos do mês — ' + monthInfo.short;

    var group = document.getElementById('donutSegmentsGroup');
    var legend = document.getElementById('donutLegendList');
    var svg = document.getElementById('expenseDonutSvg');

    var entries = state.categories
      .map(function (cat) {
        var val = metrics.byCategory[cat.id] || 0;
        var pct = metrics.expense > 0 ? (val / metrics.expense) * 100 : 0;
        return { cat: cat, value: val, pct: pct };
      })
      .filter(function (item) { return item.value > 0; })
      .sort(function (a, b) { return b.value - a.value; });

    // Update Center Readout
    function setCenterDefault() {
      document.getElementById('donutCenterLabel').textContent = 'Total gasto';
      document.getElementById('donutCenterValue').textContent = formatBRL(metrics.expense);
      document.getElementById('donutCenterPercent').textContent =
        entries.length + (entries.length === 1 ? ' categoria' : ' categorias');
    }

    function setCenterCategory(item) {
      document.getElementById('donutCenterLabel').textContent = item.cat.name;
      document.getElementById('donutCenterValue').textContent = formatBRL(item.value);
      document.getElementById('donutCenterPercent').textContent = Math.round(item.pct) + '% do mês';
    }

    setCenterDefault();

    if (entries.length === 0) {
      group.innerHTML = '';
      legend.innerHTML =
        '<div class="py-6 text-center text-sm text-ink-muted">' +
          'Nenhuma despesa registrada em ' + escapeHtml(monthInfo.short) + '.' +
        '</div>';
      return;
    }

    var radius = 82;
    var circumference = 2 * Math.PI * radius;
    var gap = entries.length > 1 ? 4 : 0;
    var cumulativeOffset = 0;

    group.innerHTML = '';
    legend.innerHTML = '';
    svg.classList.remove('has-focus');

    entries.forEach(function (item) {
      var segLength = Math.max(2, (item.pct / 100) * circumference - gap);
      var dashArray = segLength + ' ' + (circumference - segLength);
      var dashOffset = -cumulativeOffset;
      cumulativeOffset += (item.pct / 100) * circumference;

      // SVG Circle Segment
      var circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', '110');
      circle.setAttribute('cy', '110');
      circle.setAttribute('r', String(radius));
      circle.setAttribute('stroke', item.cat.color);
      circle.setAttribute('stroke-linecap', 'butt');
      circle.setAttribute('class', 'donut-segment');
      circle.setAttribute('data-cat-id', item.cat.id);
      circle.setAttribute('tabindex', '0');
      circle.setAttribute('role', 'button');
      circle.setAttribute('aria-label', item.cat.name + ': ' + Math.round(item.pct) + '%, ' + formatBRL(item.value));

      // Animate sweep from 0 on render
      if (REDUCED_MOTION) {
        circle.style.strokeDasharray = dashArray;
        circle.style.strokeDashoffset = String(dashOffset);
      } else {
        circle.style.strokeDasharray = '0 ' + circumference;
        circle.style.strokeDashoffset = String(dashOffset);
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            circle.style.strokeDasharray = dashArray;
          });
        });
      }

      if (state.activeCategoryFilter === item.cat.id) {
        circle.classList.add('is-active');
        svg.classList.add('has-focus');
        setCenterCategory(item);
      }

      // Legend Row
      var row = document.createElement('button');
      row.type = 'button';
      row.className = 'legend-row' + (state.activeCategoryFilter === item.cat.id ? ' is-active' : '');
      row.setAttribute('data-cat-id', item.cat.id);
      row.innerHTML =
        '<span class="flex items-center gap-2.5 min-w-0">' +
          '<span class="legend-dot" style="background-color:' + item.cat.color + '"></span>' +
          '<span class="text-sm font-semibold text-ink truncate">' + escapeHtml(item.cat.name) + '</span>' +
        '</span>' +
        '<span class="flex items-center gap-3 shrink-0">' +
          '<span class="text-xs font-mono-data font-semibold text-ink-muted">' + Math.round(item.pct) + '%</span>' +
          '<span class="text-sm font-bold text-ink tabular sensitive-value">' + formatBRL(item.value) + '</span>' +
        '</span>';

      function focusItem() {
        svg.classList.add('has-focus');
        group.querySelectorAll('.donut-segment').forEach(function (s) {
          s.classList.toggle('is-active', s.getAttribute('data-cat-id') === item.cat.id);
        });
        legend.querySelectorAll('.legend-row').forEach(function (r) {
          r.classList.toggle('is-active', r.getAttribute('data-cat-id') === item.cat.id);
        });
        setCenterCategory(item);
      }

      function clearFocus() {
        if (state.activeCategoryFilter !== 'all' && state.activeCategoryFilter !== 'income') {
          var activeEntry = entries.find(function (e) { return e.cat.id === state.activeCategoryFilter; });
          if (activeEntry) {
            svg.classList.add('has-focus');
            group.querySelectorAll('.donut-segment').forEach(function (s) {
              s.classList.toggle('is-active', s.getAttribute('data-cat-id') === activeEntry.cat.id);
            });
            legend.querySelectorAll('.legend-row').forEach(function (r) {
              r.classList.toggle('is-active', r.getAttribute('data-cat-id') === activeEntry.cat.id);
            });
            setCenterCategory(activeEntry);
            return;
          }
        }
        svg.classList.remove('has-focus');
        group.querySelectorAll('.donut-segment').forEach(function (s) { s.classList.remove('is-active'); });
        legend.querySelectorAll('.legend-row').forEach(function (r) { r.classList.remove('is-active'); });
        setCenterDefault();
      }

      function toggleFilter() {
        state.activeCategoryFilter = (state.activeCategoryFilter === item.cat.id) ? 'all' : item.cat.id;
        renderAll();
      }

      circle.addEventListener('mouseenter', focusItem);
      circle.addEventListener('mouseleave', clearFocus);
      circle.addEventListener('focus', focusItem);
      circle.addEventListener('blur', clearFocus);
      circle.addEventListener('click', toggleFilter);
      circle.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          toggleFilter();
        }
      });

      row.addEventListener('mouseenter', focusItem);
      row.addEventListener('mouseleave', clearFocus);
      row.addEventListener('click', toggleFilter);

      group.appendChild(circle);
      legend.appendChild(row);
    });
  }

  // ========================================================================
  // Render: Category Filters + Recent Transactions List
  // ========================================================================
  function renderTransactions(metrics) {
    var filterBar = document.getElementById('categoryFilterBar');
    var listEl = document.getElementById('recentTransactionsList');
    var statusEl = document.getElementById('txFilterStatus');
    var monthInfo = MONTH_LABELS[state.activeMonth] || { short: state.activeMonth };

    // Build filter chips
    var chips = [
      { id: 'all', label: 'Todas' },
      { id: 'income', label: 'Entradas' }
    ].concat(state.categories.map(function (c) {
      return { id: c.id, label: c.name, color: c.color };
    }));

    filterBar.innerHTML = chips.map(function (ch) {
      var active = state.activeCategoryFilter === ch.id;
      var dot = ch.color
        ? '<span class="w-2 h-2 rounded-full shrink-0" style="background-color:' + ch.color + '"></span>'
        : '';
      return '<button type="button" class="filter-chip" data-filter-cat="' + escapeHtml(ch.id) + '" aria-pressed="' + active + '">' +
        dot + '<span>' + escapeHtml(ch.label) + '</span></button>';
    }).join('');

    filterBar.querySelectorAll('[data-filter-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.activeCategoryFilter = btn.getAttribute('data-filter-cat');
        renderAll();
      });
    });

    // Apply filters
    var query = (state.searchQuery || '').trim().toLowerCase();
    var filtered = metrics.txs.filter(function (tx) {
      if (state.activeCategoryFilter === 'income' && tx.type !== 'income') return false;
      if (state.activeCategoryFilter !== 'all' && state.activeCategoryFilter !== 'income' && tx.category !== state.activeCategoryFilter) {
        return false;
      }
      if (query) {
        var cat = getCategoryObj(tx.category);
        var hay = (tx.description + ' ' + cat.name + ' ' + tx.method + ' ' + formatDateBR(tx.date)).toLowerCase();
        if (hay.indexOf(query) === -1) return false;
      }
      return true;
    });

    if (state.activeCategoryFilter !== 'all' || query) {
      statusEl.textContent = filtered.length + ' movimentações encontradas em ' + monthInfo.short;
    } else {
      statusEl.textContent = 'Mostrando ' + filtered.length + ' movimentações de ' + monthInfo.short;
    }

    if (filtered.length === 0) {
      listEl.innerHTML =
        '<div class="px-6 py-10 text-center space-y-3">' +
          '<p class="text-sm font-semibold text-ink">Nenhuma transação corresponde ao filtro atual</p>' +
          '<p class="text-xs text-ink-muted">Limpe a busca ou registre um novo lançamento para atualizar este período.</p>' +
          '<div class="flex items-center justify-center gap-2 pt-1">' +
            '<button type="button" id="clearFiltersBtn" class="btn-secondary min-h-[40px] text-xs">Limpar filtros</button>' +
            '<button type="button" class="btn-primary min-h-[40px] text-xs" data-open-drawer>Nova transação</button>' +
          '</div>' +
        '</div>';

      var clearBtn = document.getElementById('clearFiltersBtn');
      if (clearBtn) {
        clearBtn.addEventListener('click', function () {
          state.activeCategoryFilter = 'all';
          state.searchQuery = '';
          document.getElementById('txSearchInput').value = '';
          renderAll();
        });
      }
      bindDrawerTriggers(listEl);
      return;
    }

    listEl.innerHTML = filtered.map(function (tx) {
      var cat = getCategoryObj(tx.category);
      var isIncome = tx.type === 'income';
      var iconSvg = ICONS[cat.icon] || ICONS.outros;
      var amountPrefix = isIncome ? '+ ' : '- ';
      var amountClass = isIncome ? 'text-[var(--brand-soft-text)]' : 'text-ink';
      var isNewClass = tx.id === lastAddedTxId ? ' is-new' : '';

      return (
        '<div class="tx-row' + isNewClass + '">' +
          '<div class="flex items-center gap-3.5 min-w-0 flex-1">' +
            '<span class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style="background-color:' + cat.color + '18; color:' + cat.color + '" aria-hidden="true">' +
              iconSvg +
            '</span>' +
            '<div class="min-w-0 flex-1">' +
              '<div class="flex items-center gap-2">' +
                '<p class="text-sm font-semibold text-ink truncate">' + escapeHtml(tx.description) + '</p>' +
                (tx.receipt ? '<span class="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-[var(--surface-subtle)] border border-hairline text-ink-muted shrink-0" title="Comprovante anexado: ' + escapeHtml(tx.receipt) + '">Comprovante</span>' : '') +
              '</div>' +
              '<p class="text-xs text-ink-muted mt-0.5 flex items-center flex-wrap gap-x-2 gap-y-0.5">' +
                '<span class="font-medium" style="color:' + cat.color + '">' + escapeHtml(cat.name) + '</span>' +
                '<span aria-hidden="true">•</span>' +
                '<span>' + escapeHtml(tx.method) + '</span>' +
                '<span aria-hidden="true">•</span>' +
                '<span class="font-mono-data">' + formatDateBR(tx.date) + (tx.time ? ' às ' + tx.time : '') + '</span>' +
              '</p>' +
            '</div>' +
          '</div>' +
          '<div class="flex items-center gap-2.5 shrink-0">' +
            '<span class="text-sm sm:text-base font-bold tabular sensitive-value ' + amountClass + '">' +
              amountPrefix + formatBRL(tx.amount) +
            '</span>' +
            '<button type="button" class="btn-icon w-9 h-9 border-transparent bg-transparent text-ink-muted hover:text-[var(--danger)]" data-delete-tx="' + escapeHtml(tx.id) + '" aria-label="Excluir transação ' + escapeHtml(tx.description) + '" title="Excluir">' +
              '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>' +
            '</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    listEl.querySelectorAll('[data-delete-tx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-delete-tx');
        state.transactions = state.transactions.filter(function (t) { return t.id !== id; });
        saveState();
        renderAll();
        showToast('Transação removida', 'O saldo e os gráficos foram recalculados.', 'info');
      });
    });
  }

  // ========================================================================
  // Render: Dashboard Budget Preview & Full Teto de Gastos View (US02)
  // ========================================================================
  function getBudgetStatus(pct) {
    if (pct >= 100) {
      return { color: 'var(--danger)', pillClass: 'pill-danger', label: pct + '% · Ultrapassado' };
    }
    if (pct >= 75) {
      return { color: 'var(--amber)', pillClass: 'pill-warning', label: pct + '% · Atenção' };
    }
    return { color: 'var(--brand)', pillClass: 'pill-success', label: pct + '% do limite' };
  }

  function renderBudgets(metrics) {
    // 1. Compact preview on Dashboard (top 4 categories by usage %)
    var previewEl = document.getElementById('dashboardBudgetPreview');
    var ranked = state.categories
      .map(function (c) {
        var spent = metrics.byCategory[c.id] || 0;
        var pct = c.limit > 0 ? Math.round((spent / c.limit) * 100) : 0;
        return { cat: c, spent: spent, pct: pct };
      })
      .sort(function (a, b) { return b.pct - a.pct; })
      .slice(0, 4);

    previewEl.innerHTML = ranked.map(function (item) {
      var status = getBudgetStatus(item.pct);
      var width = Math.min(100, item.pct);
      return (
        '<div class="space-y-1.5">' +
          '<div class="flex items-center justify-between gap-2 text-xs sm:text-sm">' +
            '<span class="font-semibold text-ink flex items-center gap-2">' +
              '<span class="w-2.5 h-2.5 rounded-full" style="background-color:' + item.cat.color + '"></span>' +
              escapeHtml(item.cat.name) +
            '</span>' +
            '<span class="font-mono-data text-xs font-semibold text-ink-secondary sensitive-value">' +
              formatBRL(item.spent) + ' / ' + formatBRL(item.cat.limit) +
            '</span>' +
          '</div>' +
          '<div class="budget-track">' +
            '<div class="budget-fill" style="width:' + width + '%; background-color:' + status.color + '"></div>' +
          '</div>' +
          '<div class="flex items-center justify-between text-xs">' +
            '<span class="font-medium" style="color:' + (item.pct >= 100 ? 'var(--danger-text)' : item.pct >= 75 ? 'var(--amber-text)' : 'var(--ink-muted)') + '">' +
              status.label +
            '</span>' +
            '<span class="text-ink-muted">' + (item.cat.alertEnabled ? 'Alerta ativo' : 'Alerta pausado') + '</span>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    // 2. Full Teto de Gastos Grid (US02 — fintechtela3e4.jpg)
    var gridEl = document.getElementById('budgetCardsGrid');
    gridEl.innerHTML = state.categories.map(function (cat) {
      var spent = metrics.byCategory[cat.id] || 0;
      var pct = cat.limit > 0 ? Math.round((spent / cat.limit) * 100) : 0;
      var width = Math.min(100, pct);
      var status = getBudgetStatus(pct);
      var iconSvg = ICONS[cat.icon] || ICONS.outros;

      return (
        '<article class="surface-panel p-5 flex flex-col justify-between gap-4">' +
          '<div class="space-y-4">' +
            '<div class="flex items-start justify-between gap-3">' +
              '<div class="flex items-center gap-3">' +
                '<span class="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style="background-color:' + cat.color + '1A; color:' + cat.color + '" aria-hidden="true">' +
                  iconSvg +
                '</span>' +
                '<div>' +
                  '<h3 class="text-base font-bold text-ink">' + escapeHtml(cat.name) + '</h3>' +
                  '<p class="text-xs font-mono-data text-ink-muted sensitive-value">' +
                    formatBRL(spent) + ' / ' + formatBRL(cat.limit) +
                  '</p>' +
                '</div>' +
              '</div>' +
              '<span class="pill ' + status.pillClass + ' font-mono-data">' + pct + '%</span>' +
            '</div>' +

            '<div class="space-y-1.5">' +
              '<div class="budget-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="Consumo de ' + escapeHtml(cat.name) + '">' +
                '<div class="budget-fill" style="width:' + width + '%; background-color:' + status.color + '"></div>' +
              '</div>' +
              '<p class="text-xs font-medium" style="color:' + (pct >= 100 ? 'var(--danger-text)' : pct >= 75 ? 'var(--amber-text)' : 'var(--ink-muted)') + '">' +
                (pct >= 100 ? 'Limite ultrapassado em ' + formatBRL(spent - cat.limit) : pct >= 75 ? 'Atenção: atingiu 75% ou mais do teto' : 'Dentro da meta mensal') +
              '</p>' +
            '</div>' +

            '<div>' +
              '<label class="block text-xs font-semibold text-ink-secondary mb-1.5" for="limit-input-' + cat.id + '">Novo limite (R$)</label>' +
              '<div class="flex items-center gap-2">' +
                '<input id="limit-input-' + cat.id + '" type="number" min="50" step="50" value="' + cat.limit + '" data-limit-cat="' + cat.id + '" class="fluxo-input text-sm tabular font-semibold">' +
                '<button type="button" class="btn-secondary min-h-[44px] px-3 text-xs" data-save-limit="' + cat.id + '">Aplicar</button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="pt-3.5 border-t border-hairline flex items-center justify-between gap-3">' +
            '<span class="text-xs font-medium text-ink-secondary">Alerta de limite ativo (75%)</span>' +
            '<button type="button" role="switch" aria-checked="' + cat.alertEnabled + '" aria-label="Alternar alerta de ' + escapeHtml(cat.name) + '" class="fluxo-switch" data-toggle-alert="' + cat.id + '">' +
              '<span class="fluxo-switch-thumb"></span>' +
            '</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    // Bind limit apply buttons & Enter key
    gridEl.querySelectorAll('[data-save-limit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var catId = btn.getAttribute('data-save-limit');
        var input = document.getElementById('limit-input-' + catId);
        var val = parseFloat(input.value);
        if (isNaN(val) || val < 10) {
          input.classList.add('is-error');
          showToast('Valor inválido', 'Informe um limite de pelo menos R$ 10,00.', 'danger');
          return;
        }
        input.classList.remove('is-error');
        var cat = getCategoryObj(catId);
        cat.limit = val;
        saveState();
        renderAll();
        showToast('Teto atualizado', cat.name + ' agora tem limite mensal de ' + formatBRL(val) + '.', 'success');
      });
    });

    // Bind alert switches
    gridEl.querySelectorAll('[data-toggle-alert]').forEach(function (sw) {
      sw.addEventListener('click', function () {
        var catId = sw.getAttribute('data-toggle-alert');
        var cat = getCategoryObj(catId);
        cat.alertEnabled = !cat.alertEnabled;
        saveState();
        renderAll();
        showToast(
          cat.alertEnabled ? 'Alerta ativado' : 'Alerta pausado',
          cat.name + ': notificações de 75% ' + (cat.alertEnabled ? 'habilitadas.' : 'desativadas.'),
          'info'
        );
      });
    });
  }

  // ========================================================================
  // Render: Contas Fixas & Próximos Vencimentos (US04)
  // ========================================================================
  function renderBills() {
    var dashEl = document.getElementById('dashboardBillsList');
    var fullEl = document.getElementById('fullBillsList');
    var pendingTotalEl = document.getElementById('billsTotalPending');

    var pendingBills = state.bills.filter(function (b) { return !b.paid; });
    var pendingSum = pendingBills.reduce(function (sum, b) { return sum + b.amount; }, 0);
    if (pendingTotalEl) {
      pendingTotalEl.textContent = formatBRL(pendingSum) + ' pendente';
    }

    function billReminderBadge(bill) {
      if (bill.paid) return '<span class="pill pill-success">Paga</span>';
      if (bill.daysLeft <= 3) return '<span class="pill pill-danger">Vence em ' + bill.daysLeft + ' dias</span>';
      if (bill.daysLeft <= 7) return '<span class="pill pill-warning">Vence em ' + bill.daysLeft + ' dias</span>';
      return '<span class="pill pill-info">Dia ' + bill.day + ' · ' + escapeHtml(bill.frequency) + '</span>';
    }

    // Dashboard Preview (up to 3 pending bills)
    if (pendingBills.length === 0) {
      dashEl.innerHTML =
        '<div class="px-6 py-7 text-center text-sm text-ink-muted">' +
          'Todas as contas programadas estão pagas.' +
        '</div>';
    } else {
      dashEl.innerHTML = pendingBills.slice(0, 3).map(function (bill) {
        return (
          '<div class="px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">' +
            '<div class="min-w-0">' +
              '<div class="flex items-center gap-2 flex-wrap">' +
                '<p class="text-sm font-semibold text-ink">' + escapeHtml(bill.title) + '</p>' +
                billReminderBadge(bill) +
              '</div>' +
              '<p class="text-xs text-ink-muted mt-0.5">Todo dia ' + bill.day + ' · ' + escapeHtml(bill.frequency) + '</p>' +
            '</div>' +
            '<div class="flex items-center gap-3 shrink-0">' +
              '<span class="text-sm font-bold text-ink tabular sensitive-value">' + formatBRL(bill.amount) + '</span>' +
              '<button type="button" class="btn-secondary min-h-[38px] px-3 text-xs" data-pay-bill="' + escapeHtml(bill.id) + '">Marcar como paga</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    // Full Bills View
    if (state.bills.length === 0) {
      fullEl.innerHTML = '<div class="p-8 text-center text-sm text-ink-muted">Nenhuma conta fixa agendada ainda.</div>';
    } else {
      fullEl.innerHTML = state.bills.map(function (bill) {
        return (
          '<div class="px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">' +
            '<div class="min-w-0">' +
              '<div class="flex items-center gap-2 flex-wrap">' +
                '<p class="text-sm font-semibold text-ink ' + (bill.paid ? 'line-through opacity-60' : '') + '">' + escapeHtml(bill.title) + '</p>' +
                billReminderBadge(bill) +
              '</div>' +
              '<p class="text-xs text-ink-muted mt-0.5">Vencimento dia ' + bill.day + ' · ' + escapeHtml(bill.frequency) + ' · ' + escapeHtml(getCategoryObj(bill.category).name) + '</p>' +
            '</div>' +
            '<div class="flex items-center gap-2 shrink-0">' +
              '<span class="text-sm sm:text-base font-bold text-ink tabular sensitive-value mr-1">' + formatBRL(bill.amount) + '</span>' +
              (!bill.paid ? '<button type="button" class="btn-primary min-h-[38px] px-3 text-xs" data-pay-bill="' + escapeHtml(bill.id) + '">Pagar</button>' : '') +
              '<button type="button" class="btn-icon w-9 h-9 text-ink-muted hover:text-[var(--danger)]" data-delete-bill="' + escapeHtml(bill.id) + '" aria-label="Excluir conta ' + escapeHtml(bill.title) + '" title="Excluir">' +
                '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>' +
              '</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    // Bind bill actions
    document.querySelectorAll('[data-pay-bill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-pay-bill');
        var bill = state.bills.find(function (b) { return b.id === id; });
        if (!bill || bill.paid) return;
        bill.paid = true;

        // Also log payment as an expense in the active month
        var monthPrefix = state.activeMonth;
        var dayStr = String(bill.day).padStart(2, '0');
        var newTx = {
          id: 'tx-' + Date.now(),
          type: 'expense',
          amount: bill.amount,
          category: bill.category || 'moradia',
          description: bill.title + ' (Conta fixa)',
          date: monthPrefix + '-' + dayStr,
          time: '12:00',
          method: 'Boleto',
          receipt: null
        };
        state.transactions.unshift(newTx);
        lastAddedTxId = newTx.id;
        saveState();
        renderAll();
        showToast('Conta marcada como paga', bill.title + ' (' + formatBRL(bill.amount) + ') lançada no extrato.', 'success');
      });
    });

    document.querySelectorAll('[data-delete-bill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-delete-bill');
        state.bills = state.bills.filter(function (b) { return b.id !== id; });
        saveState();
        renderAll();
        showToast('Conta removida', 'O lembrete recorrente foi excluído.', 'info');
      });
    });
  }

  // ========================================================================
  // Render: Extrato & Relatórios (US05)
  // ========================================================================
  function getFilteredReportTransactions() {
    var start = document.getElementById('reportStart').value || '2026-01-01';
    var end = document.getElementById('reportEnd').value || '2026-12-31';
    var type = document.getElementById('reportType').value || 'all';

    return state.transactions
      .filter(function (tx) {
        if (tx.date < start || tx.date > end) return false;
        if (type !== 'all' && tx.type !== type) return false;
        return true;
      })
      .sort(function (a, b) { return b.date.localeCompare(a.date); });
  }

  function renderReport() {
    var list = getFilteredReportTransactions();
    var inc = 0;
    var exp = 0;
    list.forEach(function (tx) {
      if (tx.type === 'income') inc += tx.amount;
      else exp += tx.amount;
    });

    document.getElementById('reportTotalIncome').textContent = formatBRL(inc);
    document.getElementById('reportTotalExpense').textContent = formatBRL(exp);
    document.getElementById('reportNetBalance').textContent = formatBRL(inc - exp);

    var tbody = document.getElementById('reportTableBody');
    if (list.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="5" class="py-10 px-5 text-center text-sm text-ink-muted">' +
          'Nenhuma movimentação encontrada no período selecionado.' +
        '</td></tr>';
      return;
    }

    tbody.innerHTML = list.map(function (tx) {
      var cat = getCategoryObj(tx.category);
      var isIncome = tx.type === 'income';
      return (
        '<tr class="hover:bg-[var(--surface-hover)] transition-colors">' +
          '<td class="py-3.5 px-5 font-mono-data text-xs text-ink-secondary whitespace-nowrap">' + formatDateBR(tx.date) + '</td>' +
          '<td class="py-3.5 px-4 font-semibold text-ink">' + escapeHtml(tx.description) + '</td>' +
          '<td class="py-3.5 px-4 whitespace-nowrap">' +
            '<span class="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full" style="background-color:' + cat.color + '18; color:' + cat.color + '">' +
              escapeHtml(cat.name) +
            '</span>' +
          '</td>' +
          '<td class="py-3.5 px-4 text-xs text-ink-secondary whitespace-nowrap">' + escapeHtml(tx.method) + '</td>' +
          '<td class="py-3.5 px-5 text-right font-bold tabular sensitive-value whitespace-nowrap ' + (isIncome ? 'text-[var(--brand-soft-text)]' : 'text-ink') + '">' +
            (isIncome ? '+ ' : '- ') + formatBRL(tx.amount) +
          '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function exportCSV() {
    var list = getFilteredReportTransactions();
    var rows = [['Data', 'Tipo', 'Descricao', 'Categoria', 'Pagamento', 'Valor (R$)']];
    list.forEach(function (tx) {
      rows.push([
        formatDateBR(tx.date),
        tx.type === 'income' ? 'Entrada' : 'Saida',
        '"' + String(tx.description).replace(/"/g, '""') + '"',
        getCategoryObj(tx.category).name,
        tx.method,
        (tx.type === 'income' ? '' : '-') + tx.amount.toFixed(2).replace('.', ',')
      ]);
    });

    var csv = '\uFEFF' + rows.map(function (r) { return r.join(';'); }).join('\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'extrato-fluxo-' + state.activeMonth + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast('Extrato CSV exportado', 'Download iniciado com ' + list.length + ' movimentações.', 'success');
  }

  function exportPDF() {
    var start = document.getElementById('reportStart').value;
    var end = document.getElementById('reportEnd').value;
    var printPeriod = document.getElementById('printPeriodLabel');
    var printAt = document.getElementById('printGeneratedAt');
    if (printPeriod) {
      printPeriod.textContent = 'Período: ' + formatDateBR(start) + ' a ' + formatDateBR(end);
    }
    if (printAt) {
      printAt.textContent = 'Gerado em ' + new Date().toLocaleDateString('pt-BR');
    }
    window.print();
  }

  // ========================================================================
  // Sync Category Dropdowns (Drawer + Bills Form)
  // ========================================================================
  function syncCategorySelects() {
    var txSelect = document.getElementById('txCategory');
    var billSelect = document.getElementById('billCategory');
    var currentType = document.querySelector('[data-tx-type][aria-checked="true"]');
    var isIncome = currentType && currentType.getAttribute('data-tx-type') === 'income';

    if (txSelect) {
      var prev = txSelect.value;
      if (isIncome) {
        txSelect.innerHTML =
          '<option value="receita">Salário / Receita</option>' +
          '<option value="receita">Freelancer / Extra</option>' +
          '<option value="receita">Rendimentos</option>';
      } else {
        txSelect.innerHTML = state.categories.map(function (c) {
          return '<option value="' + escapeHtml(c.id) + '">' + escapeHtml(c.name) + '</option>';
        }).join('');
        if (prev && state.categories.some(function (c) { return c.id === prev; })) {
          txSelect.value = prev;
        }
      }
    }

    if (billSelect) {
      billSelect.innerHTML = state.categories.map(function (c) {
        return '<option value="' + escapeHtml(c.id) + '">' + escapeHtml(c.name) + '</option>';
      }).join('');
    }
  }

  // ========================================================================
  // Navigation, Theme, Privacy & Slide-Over Drawer Controls
  // ========================================================================
  function switchView(viewId) {
    state.activeView = viewId;
    document.querySelectorAll('.app-view').forEach(function (sec) {
      sec.classList.toggle('is-active', sec.id === 'view-' + viewId);
    });
    document.querySelectorAll('[data-nav]').forEach(function (btn) {
      var isCurrent = btn.getAttribute('data-nav') === viewId;
      if (btn.classList.contains('nav-item')) {
        if (isCurrent) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
      }
    });

    var meta = VIEW_META[viewId] || VIEW_META.dashboard;
    document.getElementById('pageTitle').textContent = meta.title;
    document.getElementById('pageSubtitle').textContent = meta.subtitle;

    closeMobileSidebar();
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
  }

  function applyTheme(theme) {
    state.theme = theme;
    var isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');

    var btn = document.getElementById('themeToggleBtn');
    var label = document.getElementById('themeToggleLabel');
    var stateText = document.getElementById('themeToggleState');
    var moon = document.getElementById('themeIconMoon');
    var sun = document.getElementById('themeIconSun');

    if (btn) btn.setAttribute('aria-pressed', String(isDark));
    if (label) label.textContent = isDark ? 'Modo claro' : 'Modo escuro';
    if (stateText) stateText.textContent = isDark ? 'ON' : 'OFF';
    if (moon) moon.classList.toggle('hidden', isDark);
    if (sun) sun.classList.toggle('hidden', !isDark);

    saveState();
  }

  function applyPrivacy(isPrivate) {
    state.privacyMode = isPrivate;
    document.body.classList.toggle('is-private', isPrivate);
    var btn = document.getElementById('privacyToggleBtn');
    var openIcon = document.getElementById('eyeOpenIcon');
    var closedIcon = document.getElementById('eyeClosedIcon');
    if (btn) {
      btn.setAttribute('aria-pressed', String(isPrivate));
      btn.title = isPrivate ? 'Mostrar valores' : 'Ocultar valores';
    }
    if (openIcon) openIcon.classList.toggle('hidden', isPrivate);
    if (closedIcon) closedIcon.classList.toggle('hidden', !isPrivate);
    saveState();
  }

  // Mobile Sidebar
  function openMobileSidebar() {
    document.getElementById('sidebar').classList.add('is-open');
    document.getElementById('mobileBackdrop').classList.add('is-open');
    document.getElementById('openSidebarBtn').setAttribute('aria-expanded', 'true');
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('is-open');
    document.getElementById('mobileBackdrop').classList.remove('is-open');
    document.getElementById('openSidebarBtn').setAttribute('aria-expanded', 'false');
  }

  // Slide-Over Transaction Drawer (US01)
  var drawerEl = document.getElementById('transactionDrawer');
  var drawerBackdrop = document.getElementById('drawerBackdrop');
  var selectedTxType = 'expense';
  var selectedPayMethod = 'Pix';
  var attachedFileName = null;

  function openDrawer() {
    closeMobileSidebar();
    document.getElementById('txFormError').classList.add('hidden');
    document.getElementById('txAmount').classList.remove('is-error');
    document.getElementById('txDate').classList.remove('is-error');

    // Default date to active month
    document.getElementById('txDate').value = state.activeMonth + '-12';
    syncCategorySelects();

    drawerBackdrop.classList.add('is-open');
    drawerBackdrop.setAttribute('aria-hidden', 'false');
    drawerEl.classList.remove('is-closing');
    drawerEl.classList.add('is-open');
    drawerEl.setAttribute('aria-hidden', 'false');

    setTimeout(function () {
      document.getElementById('txAmount').focus();
    }, 120);
  }

  function closeDrawer() {
    drawerEl.classList.add('is-closing');
    drawerEl.classList.remove('is-open');
    drawerEl.setAttribute('aria-hidden', 'true');
    drawerBackdrop.classList.remove('is-open');
    drawerBackdrop.setAttribute('aria-hidden', 'true');
  }

  function bindDrawerTriggers(scope) {
    (scope || document).querySelectorAll('[data-open-drawer]').forEach(function (btn) {
      btn.addEventListener('click', openDrawer);
    });
  }

  // ========================================================================
  // Master Render
  // ========================================================================
  function renderAll() {
    var metrics = computeMetrics();
    renderCommandStrip(metrics);
    renderDonutChart(metrics);
    renderTransactions(metrics);
    renderBudgets(metrics);
    renderBills();
    renderReport();
    syncCategorySelects();
    lastAddedTxId = null;
  }

  // ========================================================================
  // Event Wiring & Bootstrap
  // ========================================================================
  function init() {
    applyTheme(state.theme);
    applyPrivacy(state.privacyMode);

    // Sync active month buttons
    document.querySelectorAll('[data-month]').forEach(function (btn) {
      var m = btn.getAttribute('data-month');
      btn.setAttribute('aria-pressed', String(m === state.activeMonth));
      btn.addEventListener('click', function () {
        state.activeMonth = m;
        state.activeCategoryFilter = 'all';
        document.querySelectorAll('[data-month]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b.getAttribute('data-month') === m));
        });
        var info = MONTH_LABELS[m];
        if (info) {
          document.getElementById('reportStart').value = info.start;
          document.getElementById('reportEnd').value = info.end;
        }
        saveState();
        renderAll();
      });
    });

    // Navigation clicks
    document.querySelectorAll('[data-nav]').forEach(function (el) {
      el.addEventListener('click', function (ev) {
        ev.preventDefault();
        switchView(el.getAttribute('data-nav'));
      });
    });

    // Mobile sidebar controls
    document.getElementById('openSidebarBtn').addEventListener('click', openMobileSidebar);
    document.getElementById('closeSidebarBtn').addEventListener('click', closeMobileSidebar);
    document.getElementById('mobileBackdrop').addEventListener('click', closeMobileSidebar);

    // Theme & Privacy toggles
    document.getElementById('themeToggleBtn').addEventListener('click', function () {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });
    document.getElementById('privacyToggleBtn').addEventListener('click', function () {
      applyPrivacy(!state.privacyMode);
    });

    // Search input
    document.getElementById('txSearchInput').addEventListener('input', function (ev) {
      state.searchQuery = ev.target.value;
      renderTransactions(computeMetrics());
    });

    // Drawer open/close
    bindDrawerTriggers(document);
    document.getElementById('closeDrawerBtn').addEventListener('click', closeDrawer);
    document.getElementById('cancelDrawerBtn').addEventListener('click', closeDrawer);
    drawerBackdrop.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        closeDrawer();
        closeMobileSidebar();
      }
    });

    // Drawer: Tx Type radio buttons
    document.querySelectorAll('[data-tx-type]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedTxType = btn.getAttribute('data-tx-type');
        document.querySelectorAll('[data-tx-type]').forEach(function (b) {
          b.setAttribute('aria-checked', String(b === btn));
        });
        document.getElementById('toggleNewCatBtn').classList.toggle('hidden', selectedTxType === 'income');
        if (selectedTxType === 'income') {
          document.getElementById('newCategoryPanel').classList.add('hidden');
        }
        syncCategorySelects();
      });
    });

    // Drawer: Payment Method radio buttons
    document.querySelectorAll('[data-pay-method]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedPayMethod = btn.getAttribute('data-pay-method');
        document.querySelectorAll('[data-pay-method]').forEach(function (b) {
          b.setAttribute('aria-checked', String(b === btn));
        });
      });
    });

    // Drawer: Fluxo Alternativo A1 — Criar Nova Categoria
    document.getElementById('toggleNewCatBtn').addEventListener('click', function () {
      document.getElementById('newCategoryPanel').classList.toggle('hidden');
    });

    document.getElementById('saveNewCatBtn').addEventListener('click', function () {
      var nameInput = document.getElementById('newCatName');
      var limitInput = document.getElementById('newCatLimit');
      var colorInput = document.getElementById('newCatColor');

      var name = nameInput.value.trim();
      var limit = parseFloat(limitInput.value) || 500;
      if (!name) {
        nameInput.focus();
        showToast('Nome obrigatório', 'Informe um nome para a nova categoria.', 'danger');
        return;
      }

      var id = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-');
      if (state.categories.some(function (c) { return c.id === id; })) {
        id = id + '-' + Date.now().toString().slice(-3);
      }

      state.categories.push({
        id: id,
        name: name,
        color: colorInput.value || '#0284C7',
        limit: limit,
        alertEnabled: true,
        icon: 'outros'
      });

      saveState();
      syncCategorySelects();
      document.getElementById('txCategory').value = id;
      nameInput.value = '';
      limitInput.value = '';
      document.getElementById('newCategoryPanel').classList.add('hidden');
      renderBudgets(computeMetrics());
      showToast('Categoria criada', name + ' adicionada com teto de ' + formatBRL(limit) + '.', 'success');
    });

    // Drawer: Receipt file dropzone
    var dropzone = document.getElementById('receiptDropzone');
    var fileInput = document.getElementById('txReceiptInput');
    var fileLabel = document.getElementById('receiptFileLabel');

    function handleReceiptFile(file) {
      if (!file) return;
      attachedFileName = file.name;
      fileLabel.textContent = 'Anexado: ' + file.name;
    }

    fileInput.addEventListener('change', function () {
      if (fileInput.files && fileInput.files[0]) handleReceiptFile(fileInput.files[0]);
    });

    dropzone.addEventListener('dragover', function (ev) {
      ev.preventDefault();
      dropzone.classList.add('is-dragover');
    });
    dropzone.addEventListener('dragleave', function () {
      dropzone.classList.remove('is-dragover');
    });
    dropzone.addEventListener('drop', function (ev) {
      ev.preventDefault();
      dropzone.classList.remove('is-dragover');
      if (ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0]) {
        handleReceiptFile(ev.dataTransfer.files[0]);
      }
    });

    // Drawer: Submit Transaction (US01 + Fluxo de Exceção E1 + US02 Alert check)
    document.getElementById('transactionForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var amountEl = document.getElementById('txAmount');
      var dateEl = document.getElementById('txDate');
      var catEl = document.getElementById('txCategory');
      var descEl = document.getElementById('txDescription');
      var errBanner = document.getElementById('txFormError');

      var amount = parseFloat(amountEl.value);
      var dateVal = dateEl.value;
      var category = selectedTxType === 'income' ? 'receita' : catEl.value;
      var desc = descEl.value.trim();

      var invalid = isNaN(amount) || amount <= 0 || !dateVal || !category;
      amountEl.classList.toggle('is-error', isNaN(amount) || amount <= 0);
      dateEl.classList.toggle('is-error', !dateVal);

      if (invalid) {
        errBanner.classList.remove('hidden');
        return;
      }

      errBanner.classList.add('hidden');
      var now = new Date();
      var timeStr = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

      var newTx = {
        id: 'tx-' + Date.now(),
        type: selectedTxType,
        amount: amount,
        category: category,
        description: desc || (selectedTxType === 'income' ? 'Nova entrada' : getCategoryObj(category).name),
        date: dateVal,
        time: timeStr,
        method: selectedPayMethod,
        receipt: attachedFileName
      };

      state.transactions.unshift(newTx);
      lastAddedTxId = newTx.id;

      // Switch to transaction's month if it's one of the 3 pills
      var txMonth = dateVal.slice(0, 7);
      if (MONTH_LABELS[txMonth] && txMonth !== state.activeMonth) {
        state.activeMonth = txMonth;
        document.querySelectorAll('[data-month]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b.getAttribute('data-month') === txMonth));
        });
      }

      saveState();
      renderAll();
      closeDrawer();

      // Reset form
      amountEl.value = '';
      descEl.value = '';
      attachedFileName = null;
      fileInput.value = '';
      fileLabel.textContent = 'Anexe seu comprovante aqui';

      // Exact US01 acceptance message!
      showToast('Transação cadastrada com sucesso', newTx.description + ' · ' + formatBRL(newTx.amount), 'success');

      // Check US02 75% category alert threshold
      if (newTx.type === 'expense') {
        var metrics = computeMetrics();
        var catObj = getCategoryObj(newTx.category);
        var catSpent = metrics.byCategory[catObj.id] || 0;
        if (catObj.alertEnabled && catObj.limit > 0) {
          var ratio = Math.round((catSpent / catObj.limit) * 100);
          if (ratio >= 100) {
            setTimeout(function () {
              showToast('Teto ultrapassado em ' + catObj.name, 'Gasto atual atingiu ' + ratio + '% do limite definido.', 'danger');
            }, 550);
          } else if (ratio >= 75) {
            setTimeout(function () {
              showToast('Alerta de limite em ' + catObj.name, 'Você atingiu ' + ratio + '% do teto mensal da categoria.', 'warning');
            }, 550);
          }
        }
      }
    });

    // Recurring Bills Form (US04)
    document.getElementById('billForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var titleEl = document.getElementById('billTitle');
      var amountEl = document.getElementById('billAmount');
      var dayEl = document.getElementById('billDay');
      var freqEl = document.getElementById('billFrequency');
      var catEl = document.getElementById('billCategory');

      var title = titleEl.value.trim();
      var amount = parseFloat(amountEl.value);
      var day = parseInt(dayEl.value, 10);

      if (!title || isNaN(amount) || amount <= 0 || isNaN(day) || day < 1 || day > 31) {
        showToast('Dados incompletos', 'Preencha título, valor válido e dia de vencimento (1 a 31).', 'danger');
        return;
      }

      state.bills.unshift({
        id: 'bill-' + Date.now(),
        title: title,
        amount: amount,
        day: day,
        frequency: freqEl.value,
        category: catEl.value,
        paid: false,
        daysLeft: Math.max(1, Math.min(30, day - 12 > 0 ? day - 12 : day + 18))
      });

      titleEl.value = '';
      amountEl.value = '';
      dayEl.value = '';
      saveState();
      renderAll();
      showToast('Conta recorrente agendada', title + ' com alertas 7 e 3 dias antes do dia ' + day + '.', 'success');
    });

    // Report Filters & Export (US05)
    ['reportStart', 'reportEnd', 'reportType'].forEach(function (id) {
      document.getElementById(id).addEventListener('change', renderReport);
    });
    document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);
    document.getElementById('exportPdfBtn').addEventListener('click', exportPDF);
    document.getElementById('topExportBtn').addEventListener('click', function () {
      switchView('extrato');
      setTimeout(exportPDF, 240);
    });

    // Initial paint
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
