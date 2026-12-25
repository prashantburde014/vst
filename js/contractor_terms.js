// Shared contractor payment-term helpers: fixed (full payment) vs percent of project value.
// Loaded after store.js and before demo.js on project_detail_v2.html and quotations_v2.html.
// Top-level declarations are intentionally global so demo.js can call them directly.

const CONTRACTOR_CATEGORIES = ['Unloading', 'Scaffolding', 'Installation', 'Other'];
const DEFAULT_BASIS = { Unloading: 'fixed', Scaffolding: 'fixed', Installation: 'percent', Other: 'fixed' };

const inr = (n) => '₹ ' + Number(n || 0).toLocaleString('en-IN');

function contractorAmount(a, projectValue) {
  if (!a) return 0;
  if (a.basis === 'percent') {
    const base = Number(a.baseAmount) || Number(projectValue) || 0;
    return Math.round(base * (Number(a.percent) || 0) / 100);
  }
  return Math.round(Number(a.fixedAmount) || 0);
}

// Migrates old budget-only assignments to the terms shape on read (no write-back here).
function normalizeAssignment(a) {
  if (a.basis) return a;
  const b = Number(a.budget ?? a.amount) || 0;
  return { ...a, category: a.category || 'Other', basis: 'fixed', fixedAmount: b, percent: 0, baseAmount: 0, amount: b };
}

function contractorSummary(a, payments, projectValue) {
  const amount = contractorAmount(a, projectValue);
  const paid = payments
    .filter(p => p.type === 'Contractor' && p.contractorId === a.contractorId && p.status === 'Paid')
    .reduce((s, p) => s + Number(p.amount || 0), 0);
  return { amount, paid, due: Math.max(0, amount - paid), over: Math.max(0, paid - amount), paidPct: amount ? Math.round(paid * 100 / amount) : 0 };
}

function validateTerms(a) {
  if (a.basis === 'percent' && !(a.percent > 0 && a.percent <= 100)) return 'Percentage must be between 0 and 100.';
  if (a.basis === 'fixed' && !(a.fixedAmount > 0)) return 'Enter the full payment amount.';
  return '';
}

// Reads the terms controls for a prefix ('assign-' or 'nc-'). Caller adds contractorId/name.
function readTerms(prefix, contractorId, projectValue) {
  const $ = (id) => document.getElementById(prefix + id);
  const basis = $('basis').value;
  const a = {
    contractorId, category: $('category').value, basis,
    fixedAmount: basis === 'fixed' ? Number($('fixed').value) || 0 : 0,
    percent: basis === 'percent' ? Number($('percent').value) || 0 : 0,
    baseAmount: basis === 'percent' ? projectValue : 0
  };
  a.amount = contractorAmount(a, projectValue);
  return a;
}

// Binds basis/fixed/percent/category controls and keeps the preview line current.
// Returns the refresh function so callers can update after programmatic value changes.
function bindTerms(prefix, previewId, getProjectValue) {
  const $ = (id) => document.getElementById(prefix + id);
  const refresh = () => {
    const percent = $('basis').value === 'percent';
    $('fixed-wrap').classList.toggle('hidden', percent);
    $('percent-wrap').classList.toggle('hidden', !percent);
    const pv = getProjectValue();
    const amt = contractorAmount({ basis: $('basis').value, fixedAmount: $('fixed').value, percent: $('percent').value }, pv);
    document.getElementById(previewId).textContent = percent
      ? `${$('percent').value || 0}% of ${inr(pv)} = ${inr(amt)}`
      : `Full payment: ${inr(amt)}`;
  };
  ['basis', 'fixed', 'percent'].forEach(k => {
    $(k).addEventListener('input', refresh);
    $(k).addEventListener('change', refresh);
  });
  $('category').addEventListener('change', () => {
    $('basis').value = DEFAULT_BASIS[$('category').value] || 'fixed';
    refresh();
  });
  refresh();
  return refresh;
}

// "Scrap Holding" was a misspelling of Scaffolding; migrate contractor master once, idempotently.
function migrateContractorCategories() {
  if (!globalThis.Store) return;
  globalThis.Store.list('contractors').forEach(contractor => {
    if (contractor.category === 'Scrap Holding') globalThis.Store.update('contractors', contractor.id, { category: 'Scaffolding' });
  });
}

globalThis.ContractorTerms = {
  CONTRACTOR_CATEGORIES, DEFAULT_BASIS, inr, contractorAmount, normalizeAssignment,
  contractorSummary, validateTerms, readTerms, bindTerms, migrateContractorCategories
};

migrateContractorCategories();
