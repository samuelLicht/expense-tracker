const API = '';
let token = localStorage.getItem('token') || null;
let currentUser = localStorage.getItem('username') || null;
let categoryChart = null;

// --- Auth ---
function switchTab(tab) {
  document.getElementById('form-login').style.display = tab === 'login' ? 'flex' : 'none';
  document.getElementById('form-register').style.display = tab === 'register' ? 'flex' : 'none';
  document.getElementById('tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('tab-register').classList.toggle('active', tab === 'register');
}

async function login() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value.trim();
  const errorEl = document.getElementById('login-error');

  try {
    const res = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (res.ok) {
      token = data.token;
      currentUser = data.username;
      localStorage.setItem('token', token);
      localStorage.setItem('username', currentUser);
      showApp();
    } else {
      errorEl.textContent = data.message;
    }
  } catch (e) {
    errorEl.textContent = 'Connection error.';
  }
}

async function register() {
  const username = document.getElementById('register-username').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value.trim();
  const errorEl = document.getElementById('register-error');

  try {
    const res = await fetch(`${API}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });
    const data = await res.json();
    if (res.ok) {
      token = data.token;
      currentUser = data.username;
      localStorage.setItem('token', token);
      localStorage.setItem('username', currentUser);
      showApp();
    } else {
      errorEl.textContent = data.message;
    }
  } catch (e) {
    errorEl.textContent = 'Connection error.';
  }
}

function logout() {
  token = null;
  currentUser = null;
  localStorage.removeItem('token');
  localStorage.removeItem('username');
  document.getElementById('auth-screen').style.display = 'flex';
  document.getElementById('app-screen').style.display = 'none';
}

function showApp() {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app-screen').style.display = 'block';
  document.getElementById('nav-username').textContent = currentUser;
  document.getElementById('exp-date').valueAsDate = new Date();
  loadExpenses();
  loadSummary();
}

// --- Expenses ---
async function addExpense() {
  const description = document.getElementById('exp-description').value.trim();
  const amount = parseFloat(document.getElementById('exp-amount').value);
  const type = document.getElementById('exp-type').value;
  const category = document.getElementById('exp-category').value;
  const date = document.getElementById('exp-date').value;
  const errorEl = document.getElementById('exp-error');

  if (!description || !amount || !date) {
    errorEl.textContent = 'All fields are required.';
    return;
  }

  try {
    const res = await fetch(`${API}/api/expenses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ description, amount, type, category, date })
    });

    if (res.ok) {
      document.getElementById('exp-description').value = '';
      document.getElementById('exp-amount').value = '';
      errorEl.textContent = '';
      loadExpenses();
      loadSummary();
    } else {
      const data = await res.json();
      errorEl.textContent = data.message;
    }
  } catch (e) {
    errorEl.textContent = 'Connection error.';
  }
}

async function loadExpenses() {
  const type = document.getElementById('filter-type').value;
  const category = document.getElementById('filter-category').value;

  let url = `${API}/api/expenses?`;
  if (type) url += `type=${type}&`;
  if (category) url += `category=${category}`;

  try {
    const res = await fetch(url, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const expenses = await res.json();
    renderTransactions(expenses);
  } catch (e) {
    console.error(e);
  }
}

async function loadSummary() {
  try {
    const res = await fetch(`${API}/api/expenses/summary`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();

    document.getElementById('total-income').textContent = `$${data.totalIncome.toLocaleString()}`;
    document.getElementById('total-expense').textContent = `$${data.totalExpense.toLocaleString()}`;
    document.getElementById('total-balance').textContent = `$${data.balance.toLocaleString()}`;

    renderChart(data.byCategory);
  } catch (e) {
    console.error(e);
  }
}

async function deleteExpense(id) {
  if (!confirm('Delete this transaction?')) return;
  try {
    await fetch(`${API}/api/expenses/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    loadExpenses();
    loadSummary();
  } catch (e) {
    console.error(e);
  }
}

// --- Render ---
function renderTransactions(expenses) {
  const list = document.getElementById('transactions-list');

  if (expenses.length === 0) {
    list.innerHTML = '<p class="empty-msg">No transactions yet.</p>';
    return;
  }

  const categoryIcons = {
    Food: '🍔', Transport: '🚗', Housing: '🏠', Health: '💊',
    Entertainment: '🎬', Education: '📚', Shopping: '🛍️', Other: '📦'
  };

  list.innerHTML = expenses.map(e => `
    <div class="transaction-item">
      <div class="transaction-left">
        <div class="transaction-icon ${e.type === 'expense' ? 'icon-expense' : 'icon-income'}">
          ${e.type === 'expense' ? categoryIcons[e.category] || '📦' : '💵'}
        </div>
        <div>
          <div class="transaction-desc">${e.description}</div>
          <div class="transaction-meta">${e.category} · ${formatDate(e.date)}</div>
        </div>
      </div>
      <div class="transaction-right">
        <span class="transaction-amount ${e.type === 'expense' ? 'amount-expense' : 'amount-income'}">
          ${e.type === 'expense' ? '-' : '+'}$${e.amount.toLocaleString()}
        </span>
        <button class="btn-delete" onclick="deleteExpense('${e._id}')">🗑️</button>
      </div>
    </div>
  `).join('');
}

function renderChart(byCategory) {
  const ctx = document.getElementById('category-chart').getContext('2d');
  const labels = Object.keys(byCategory);
  const values = Object.values(byCategory);

  const colors = ['#e74c3c','#3498db','#2ecc71','#f39c12','#9b59b6','#1abc9c','#e67e22','#95a5a6'];

  if (categoryChart) categoryChart.destroy();

  if (labels.length === 0) {
    document.getElementById('category-chart').style.display = 'none';
    return;
  }

  document.getElementById('category-chart').style.display = 'block';

  categoryChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: colors.slice(0, labels.length),
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom' }
      }
    }
  });
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  });
}

// --- Init ---
if (token) {
  showApp();
}

// Fix flex direction for auth forms
document.getElementById('form-login').style.flexDirection = 'column';
document.getElementById('form-register').style.flexDirection = 'column';