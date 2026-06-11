// AttritionAI Frontend App Controller (REST API version)

// State variables
let state = {
  currentView: 'dashboard',
  searchQuery: '',
  selectedDepartment: 'All',
  selectedPeriod: '30',
  employees: [], // Loaded from backend
  currentUser: null, // Loaded from session
  chatMessages: [
    { sender: 'assistant', text: 'Hello Sarah! I am your AI HR Assistant. How can I help you analyze attrition risk or review recommendations today?' }
  ]
};

// Static data from previous data.js to keep the charts and recommendations clean
const STATIC_UI_DATA = {
  sidebarItems: [
    { id: 'dashboard', name: 'Dashboard', icon: 'layout-dashboard' },
    { id: 'employees', name: 'Employees', icon: 'users' },
    { id: 'risk-analysis', name: 'Risk Analysis', icon: 'shield-alert' },
    { id: 'ai-predictions', name: 'AI Predictions', icon: 'brain-circuit' },
    { id: 'recommendations', name: 'Recommendations', icon: 'sparkles' },
    { id: 'alerts', name: 'Alerts', icon: 'bell' },
    { id: 'reports', name: 'Reports', icon: 'file-text' },
    { id: 'team-analytics', name: 'Team Analytics', icon: 'line-chart' },
    { id: 'settings', name: 'Settings', icon: 'settings' }
  ],
  aiInsights: [
    { type: "danger", title: "High Attrition Risk Detected", description: "8 employees in Engineering likely to resign within 30 days", confidence: "87% confidence", updated: "Updated 2 hours ago" },
    { type: "success", title: "Positive Trend Identified", description: "Sales department retention improved by 12% this quarter", confidence: "92% confidence", updated: "Updated 2 hours ago" },
    { type: "info", title: "Team Expansion Opportunity", description: "Marketing team shows high engagement – ideal for scaling", confidence: "78% confidence", updated: "Updated 2 hours ago" }
  ],
  recommendations: [
    { title: "SALARY ADJUSTMENT", tag: "Urgent", tagColor: "red", description: "3 employees require salary review", detail: "Engineering team members are 15% below market rate", impact: "High impact" },
    { title: "PROMOTION", tag: "This Quarter", tagColor: "purple", description: "5 candidates ready for promotion", detail: "High performers showing leadership potential", impact: "High impact" },
    { title: "TEAM TRANSFER", tag: "This Month", tagColor: "blue", description: "Cross-functional opportunity", detail: "2 engineers interested in product roles", impact: "Medium impact" },
    { title: "WORKLOAD BALANCE", tag: "This Week", tagColor: "orange", description: "Redistribute project assignments", detail: "Sales team showing burnout indicators", impact: "High impact" }
  ],
  aiPredictionsList: [
    { title: "Engineering Team – High Risk", confidence: "91% confidence", description: "7 engineers predicted to resign within 60 days if no action taken.", timeframe: "Timeframe: 60 days", riskFactors: ["Below-market compensation", "High workload", "Limited growth visibility"] },
    { title: "Sales Q3 Attrition Spike", confidence: "84% confidence", description: "Predicted 14% attrition in Sales department next quarter.", timeframe: "Timeframe: Q3 2026", riskFactors: ["Missed targets", "Territory restructuring", "Manager change"] },
    { title: "Marketing Team Stability", confidence: "89% confidence", description: "Marketing team predicted to retain 97% of workforce through year-end.", timeframe: "Timeframe: 6 months", riskFactors: ["Strong engagement scores", "Recent team-building", "Competitive packages"] },
    { title: "Leadership Succession Risk", confidence: "77% confidence", description: "2 senior leaders nearing critical tenure risk threshold.", timeframe: "Timeframe: 90 days", riskFactors: ["Tenure patterns", "External market activity", "Mobility stagnation"] }
  ],
  reports: [
    { title: "Q2 2026 Attrition Report", type: "Quarterly", date: "Jun 1, 2026", size: "2.4 MB" },
    { title: "Engineering Department Analysis", type: "Department", date: "May 28, 2026", size: "1.8 MB" },
    { title: "High-Risk Employee Summary", type: "Risk", date: "May 25, 2026", size: "890 KB" },
    { title: "AI Prediction Accuracy Report", type: "AI Model", date: "May 20, 2026", size: "1.2 MB" },
    { title: "May 2026 Monthly Digest", type: "Monthly", date: "May 15, 2026", size: "3.1 MB" },
    { title: "Sales Team Retention Analysis", type: "Department", date: "May 10, 2026", size: "760 KB" }
  ],
  charts: {
    monthlyAttrition: {
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      values: [5.2, 5.8, 6.4, 7.1, 7.9, 10.2, 11.5, 9.8, 8.4, 7.9, 7.2, 7.9]
    },
    riskRadar: {
      labels: ["Compensation", "Engagement", "Growth", "Workload", "Culture"],
      engineering: [85, 60, 75, 90, 50],
      sales: [60, 85, 50, 70, 75]
    },
    riskForecast: {
      labels: ["Jul 26", "Aug 26", "Sep 26", "Oct 26", "Nov 26", "Dec 26"],
      mean: [7.9, 7.5, 7.0, 6.8, 6.2, 5.9],
      upper: [8.5, 8.2, 7.8, 7.7, 7.1, 6.9],
      lower: [7.3, 6.8, 6.2, 5.9, 5.3, 4.9]
    }
  }
};

let activeCharts = {};

// On load, validate auth session
document.addEventListener('DOMContentLoaded', () => {
  validateSession();
});

async function validateSession() {
  try {
    const response = await fetch('/api/auth/session');
    if (response.ok) {
      const data = await response.json();
      state.currentUser = data.user;
      
      // Update sidebar footer details
      updateUserInterface(data.user);
      
      // Initialize app components
      initApp();
    } else {
      // Redirect to login if unauthorized
      window.location.href = '/login.html';
    }
  } catch (error) {
    console.error('Session validation error:', error);
    window.location.href = '/login.html';
  }
}

function updateUserInterface(user) {
  const initials = (user.firstName[0] || '') + (user.lastName[0] || '');
  document.getElementById('user-avatar-initials').innerText = initials;
  document.getElementById('user-display-name').innerText = `${user.firstName} ${user.lastName}`;
  document.getElementById('user-display-role').innerText = user.role;
}

function initApp() {
  // 1. Render Sidebar Navigation Items
  const sidebarMenu = document.getElementById('sidebar-menu-list');
  sidebarMenu.innerHTML = '';
  
  STATIC_UI_DATA.sidebarItems.forEach(item => {
    const li = document.createElement('li');
    li.innerHTML = `
      <a class="sidebar-link ${state.currentView === item.id ? 'active' : ''}" id="nav-${item.id}" onclick="switchView('${item.id}')">
        <i data-lucide="${item.icon}"></i>
        <span>${item.name}</span>
      </a>
    `;
    sidebarMenu.appendChild(li);
  });
  
  // 2. Bind Event Listeners
  document.getElementById('global-search-bar').addEventListener('input', (e) => {
    state.searchQuery = e.target.value.toLowerCase();
    handleSearchInput();
  });
  
  document.getElementById('filter-period-select').addEventListener('change', (e) => {
    state.selectedPeriod = e.target.value;
    updateDashboardKPIs();
  });
  
  document.getElementById('filter-dept-select').addEventListener('change', (e) => {
    state.selectedDepartment = e.target.value;
    handleFiltersChanged();
  });
  
  document.getElementById('btn-open-guide').addEventListener('click', () => {
    openModal('modal-guide');
  });
  
  document.getElementById('btn-open-ai-chat').addEventListener('click', () => {
    openModal('modal-ai-assistant');
  });

  document.getElementById('btn-send-chat-msg').addEventListener('click', sendChatMessage);
  document.getElementById('ai-chat-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendChatMessage();
  });

  document.getElementById('btn-goto-settings').addEventListener('click', () => {
    switchView('settings');
  });

  document.getElementById('btn-logout').addEventListener('click', logoutUser);

  // 3. Render initial view
  switchView('dashboard');
}

// Global modal helpers
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
    if (modalId === 'modal-ai-assistant') {
      setTimeout(() => {
        const chatHistory = document.getElementById('ai-chat-history');
        chatHistory.scrollTop = chatHistory.scrollHeight;
      }, 50);
    }
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
  }
}

async function logoutUser() {
  if (confirm("Are you sure you want to log out?")) {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (response.ok) {
        window.location.href = '/login.html';
      }
    } catch (e) {
      console.error('Logout request failed:', e);
    }
  }
}

// Fetch Employees Data helper
async function fetchEmployees() {
  try {
    let url = `/api/employees?department=${state.selectedDepartment}`;
    if (state.searchQuery) {
      url += `&search=${encodeURIComponent(state.searchQuery)}`;
    }
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();
      state.employees = data.employees;
    }
  } catch (error) {
    console.error('Failed fetching employee database:', error);
  }
}

// Sidebar routing
async function switchView(viewId) {
  // Clear charts
  Object.values(activeCharts).forEach(chart => {
    if (chart && typeof chart.destroy === 'function') {
      chart.destroy();
    }
  });
  activeCharts = {};

  const prevActiveLink = document.querySelector('.sidebar-link.active');
  if (prevActiveLink) prevActiveLink.classList.remove('active');
  
  const newActiveLink = document.getElementById(`nav-${viewId}`);
  if (newActiveLink) newActiveLink.classList.add('active');

  state.currentView = viewId;
  
  const pageTitle = document.getElementById('page-title-label');
  const pageSubtitle = document.getElementById('page-subtitle-label');
  const viewport = document.getElementById('view-viewport');
  
  viewport.innerHTML = '';

  // Retrieve employees before rendering dashboards
  if (['dashboard', 'employees', 'risk-analysis'].includes(viewId)) {
    await fetchEmployees();
  }

  switch (viewId) {
    case 'dashboard':
      pageTitle.innerText = "Dashboard";
      pageSubtitle.innerText = "Workforce analytics for last 30 days - All Departments";
      renderDashboard(viewport);
      break;
    case 'employees':
      pageTitle.innerText = "Employees";
      pageSubtitle.innerText = "Directory list of staff profiles";
      renderEmployees(viewport);
      break;
    case 'risk-analysis':
      pageTitle.innerText = "Risk Analysis";
      pageSubtitle.innerText = "Comprehensive attrition risk breakdown across your workforce";
      renderRiskAnalysis(viewport);
      break;
    case 'ai-predictions':
      pageTitle.innerText = "AI Predictions";
      pageSubtitle.innerText = "Machine learning powered workforce forecasting";
      renderAiPredictions(viewport);
      break;
    case 'recommendations':
      pageTitle.innerText = "AI Recommendations";
      pageSubtitle.innerText = "Action items to improve employee retention";
      renderRecommendations(viewport);
      break;
    case 'alerts':
      pageTitle.innerText = "Alerts";
      pageSubtitle.innerText = "Real-time workforce notifications";
      renderAlerts(viewport);
      break;
    case 'reports':
      pageTitle.innerText = "Reports";
      pageSubtitle.innerText = "Generated analytics reports and exports";
      renderReports(viewport);
      break;
    case 'team-analytics':
      pageTitle.innerText = "Team Analytics";
      pageSubtitle.innerText = "Department performance and dynamics breakdown";
      renderTeamAnalytics(viewport);
      break;
    case 'settings':
      pageTitle.innerText = "Settings";
      pageSubtitle.innerText = "Manage your account and platform preferences";
      renderSettings(viewport);
      break;
    default:
      viewport.innerHTML = `<h3>Page under development</h3>`;
  }
  
  lucide.createIcons();
}

// Search and Filter updates
async function handleSearchInput() {
  if (['dashboard', 'employees'].includes(state.currentView)) {
    await fetchEmployees();
    if (state.currentView === 'dashboard') {
      renderDashboardHighRiskTable();
    } else {
      renderEmployeeTable();
    }
  }
}

async function handleFiltersChanged() {
  await fetchEmployees();
  if (state.currentView === 'dashboard') {
    renderDashboardHighRiskTable();
    initDashboardCharts();
  } else if (state.currentView === 'employees') {
    renderEmployeeTable();
  }
}

// ----------------- VIEW RENDERERS -----------------

// 1. Dashboard View
function renderDashboard(container) {
  const totalAtRisk = state.employees.filter(e => e.status === 'At Risk').length;

  container.innerHTML = `
    <!-- KPI cards grid -->
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-header">
          <span class="kpi-label">Total Employees</span>
          <span class="kpi-trend up-good">+5.2%</span>
        </div>
        <div class="kpi-value">${state.employees.length}</div>
        <div class="kpi-subtext">Active workforce</div>
      </div>
      
      <div class="kpi-card">
        <div class="kpi-header">
          <span class="kpi-label">Attrition Rate</span>
          <span class="kpi-trend down-good">-2.1%</span>
        </div>
        <div class="kpi-value">7.9%</div>
        <div class="kpi-subtext">Below target of 10%</div>
      </div>
      
      <div class="kpi-card">
        <div class="kpi-header">
          <span class="kpi-label">High-Risk Employees</span>
          <span class="kpi-trend up-bad">+8.5%</span>
        </div>
        <div class="kpi-value" id="kpi-high-risk-val">${totalAtRisk}</div>
        <div class="kpi-subtext">Requires attention</div>
      </div>
      
      <div class="kpi-card">
        <div class="kpi-header">
          <span class="kpi-label">Workforce Stability</span>
          <span class="kpi-trend up-good">+3.2%</span>
        </div>
        <div class="kpi-value">87.3</div>
        <div class="kpi-subtext">Stability index</div>
      </div>
      
      <div class="kpi-card">
        <div class="kpi-header">
          <span class="kpi-label">Satisfaction Score</span>
          <span class="kpi-trend down-bad">-0.8%</span>
        </div>
        <div class="kpi-value">4.2/5</div>
        <div class="kpi-subtext">Employee NPS</div>
      </div>
      
      <div class="kpi-card">
        <div class="kpi-header">
          <span class="kpi-label">AI Accuracy</span>
          <span class="kpi-trend up-good">+1.8%</span>
        </div>
        <div class="kpi-value">92.4%</div>
        <div class="kpi-subtext">Prediction accuracy</div>
      </div>
    </div>

    <!-- AI Insights & Recent Alerts row -->
    <div class="dashboard-panels">
      <!-- Left: AI Insights -->
      <div class="panel-card">
        <div class="panel-header-row">
          <h3 class="panel-title">
            <i data-lucide="sparkles" style="color:var(--primary);"></i>
            AI Insights & Predictions
          </h3>
          <a class="panel-link" onclick="switchView('ai-predictions')">View all</a>
        </div>
        <div class="insights-list" id="dashboard-insights-list">
          <!-- Filled dynamically -->
        </div>
        <div class="ai-summary-footer">
          <strong>AI Summary:</strong> Based on current trends, your organization shows moderate attrition risk. Focus on Engineering and Product teams for the next 30 days.
        </div>
      </div>
      
      <!-- Right: Recent Alerts -->
      <div class="panel-card">
        <div class="panel-header-row">
          <h3 class="panel-title">
            <i data-lucide="bell" style="color:var(--warning);"></i>
            Recent Alerts
          </h3>
          <a class="panel-link" onclick="switchView('alerts')">View all</a>
        </div>
        <div class="alerts-list" id="dashboard-alerts-list">
          <!-- Filled dynamically -->
        </div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="charts-grid">
      <!-- Attrition Line Chart -->
      <div class="panel-card">
        <div class="chart-header-row">
          <div>
            <h3 class="chart-title">Attrition Trend Analysis</h3>
            <p class="chart-subtitle">Monthly historical comparison</p>
          </div>
          <div class="toggle-group">
            <button class="btn-toggle active" id="btn-chart-monthly" onclick="toggleDashboardChart('monthly')">Monthly</button>
            <button class="btn-toggle" id="btn-chart-quarterly" onclick="toggleDashboardChart('quarterly')">Quarterly</button>
            <button class="btn-toggle" id="btn-chart-yearly" onclick="toggleDashboardChart('yearly')">Yearly</button>
          </div>
        </div>
        <div class="chart-canvas-container">
          <canvas id="attrition-line-chart"></canvas>
        </div>
      </div>
      
      <!-- Department Risk Distribution Stacked Bar -->
      <div class="panel-card">
        <div class="chart-header-row">
          <div>
            <h3 class="chart-title">Department Risk Distribution</h3>
            <p class="chart-subtitle">Current attrition risk by department</p>
          </div>
          <div class="toggle-group">
            <button class="btn-toggle active" id="btn-chart-byrisk" onclick="toggleRiskChart('byrisk')">By Risk</button>
            <button class="btn-toggle" id="btn-chart-az" onclick="toggleRiskChart('az')">A-Z</button>
          </div>
        </div>
        <div class="chart-canvas-container">
          <canvas id="risk-bar-chart"></canvas>
        </div>
      </div>
    </div>

    <!-- AI Recommendations Row -->
    <div class="panel-card">
      <div class="panel-header-row">
        <h3 class="panel-title">
          <i data-lucide="sparkles" style="color:var(--primary);"></i>
          AI Recommendations
        </h3>
        <a class="panel-link" onclick="switchView('recommendations')">View all</a>
      </div>
      <div class="recommendations-grid" id="dashboard-recs-grid">
        <!-- Rendered dynamically -->
      </div>
    </div>

    <!-- High-Risk Employees Table -->
    <div class="panel-card">
      <div class="panel-header-row">
        <h3 class="panel-title">
          <i data-lucide="shield-alert" style="color:var(--danger);"></i>
          High-Risk Employees
        </h3>
        <button class="btn btn-secondary" style="display:flex; align-items:center; gap:6px;" onclick="simulateExport('high-risk')">
          <i data-lucide="download" style="width:14px; height:14px;"></i>
          Export
        </button>
      </div>
      <div class="table-container">
        <table class="hr-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Department</th>
              <th>Risk Score</th>
              <th>Probability</th>
              <th>Trend</th>
              <th>Suggested Action</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="dashboard-high-risk-tbody">
            <!-- Dynamic rows -->
          </tbody>
        </table>
      </div>
    </div>
  `;

  renderDashboardInsights();
  renderDashboardAlerts();
  renderDashboardRecs();
  renderDashboardHighRiskTable();
  initDashboardCharts();
}

function renderDashboardInsights() {
  const container = document.getElementById('dashboard-insights-list');
  container.innerHTML = '';
  
  STATIC_UI_DATA.aiInsights.forEach(insight => {
    const item = document.createElement('div');
    item.className = `insight-item ${insight.type}`;
    
    let icon = 'alert-triangle';
    if (insight.type === 'success') icon = 'trending-up';
    if (insight.type === 'info') icon = 'users';

    item.innerHTML = `
      <div class="insight-icon-box">
        <i data-lucide="${icon}"></i>
      </div>
      <div class="insight-content">
        <div class="insight-title">${insight.title}</div>
        <div class="insight-description">${insight.description}</div>
        <div class="insight-meta">
          <span class="insight-badge">${insight.confidence}</span>
          <span>${insight.updated}</span>
        </div>
      </div>
    `;
    container.appendChild(item);
  });
}

async function renderDashboardAlerts() {
  const container = document.getElementById('dashboard-alerts-list');
  container.innerHTML = '';
  
  try {
    const response = await fetch('/api/alerts');
    if (response.ok) {
      const data = await response.json();
      data.alerts.slice(0, 4).forEach(alert => {
        const item = document.createElement('div');
        item.className = 'alert-item';
        item.innerHTML = `
          <div class="alert-bullet ${alert.type}"></div>
          <div class="alert-content-box">
            <div class="alert-item-title">${alert.title}</div>
            <div class="alert-item-desc">${alert.description}</div>
            <div class="alert-item-footer">
              <span>${alert.department}</span>
              <span>${alert.time}</span>
            </div>
          </div>
        `;
        container.appendChild(item);
      });
      lucide.createIcons();
    }
  } catch (e) {
    console.error('Failed loading dashboard alerts:', e);
  }
}

function renderDashboardRecs() {
  const container = document.getElementById('dashboard-recs-grid');
  container.innerHTML = '';
  
  STATIC_UI_DATA.recommendations.forEach(rec => {
    const card = document.createElement('div');
    card.className = 'rec-card';
    card.innerHTML = `
      <div class="rec-header">
        <span class="rec-category">${rec.title}</span>
        <span class="rec-tag ${rec.tagColor}">${rec.tag}</span>
      </div>
      <div class="rec-desc">${rec.description}</div>
      <div class="rec-detail">${rec.detail}</div>
      <div class="rec-footer">
        <span class="rec-impact">${rec.impact}</span>
      </div>
    `;
    container.appendChild(card);
  });
}

function renderDashboardHighRiskTable() {
  const tbody = document.getElementById('dashboard-high-risk-tbody');
  tbody.innerHTML = '';
  
  const highRiskEmployees = state.employees
    .filter(e => e.status === 'At Risk')
    .sort((a, b) => b.risk_score - a.risk_score);
  
  if (highRiskEmployees.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:var(--text-muted); padding: 16px;">No high-risk employees detected</td></tr>`;
    return;
  }

  highRiskEmployees.forEach(emp => {
    const tr = document.createElement('tr');
    const initials = emp.name.split(' ').map(n => n[0]).join('');
    
    let colorClass = 'info';
    if (emp.risk_score >= 70) colorClass = 'danger';
    else if (emp.risk_score >= 50) colorClass = 'warning';

    let trendIcon = 'minus';
    if (emp.trend === 'Rising') trendIcon = 'trending-up';
    if (emp.trend === 'Declining') trendIcon = 'trending-down';

    const isCritical = emp.risk_score >= 85;
    const btnClass = isCritical ? 'critical-action' : '';

    tr.innerHTML = `
      <td>
        <div class="employee-cell">
          <div class="employee-avatar">${initials}</div>
          <div class="employee-info-box">
            <span class="employee-name">${emp.name}</span>
            <span class="employee-role">${emp.role}</span>
          </div>
        </div>
      </td>
      <td>${emp.department}</td>
      <td>
        <div class="risk-bar-container">
          <span style="font-weight:600; width:20px;">${emp.risk_score}</span>
          <div class="risk-bar-bg">
            <div class="risk-bar-fill ${colorClass}" style="width: ${emp.risk_score}%"></div>
          </div>
        </div>
      </td>
      <td>${emp.probability}</td>
      <td>
        <span class="trend-badge ${emp.trend.toLowerCase()}">
          <i data-lucide="${trendIcon}" style="width:14px; height:14px;"></i>
          ${emp.trend}
        </span>
      </td>
      <td>${emp.suggested_action}</td>
      <td>
        <span class="status-badge at-risk">At Risk</span>
      </td>
      <td>
        <button class="btn-table-action ${btnClass}" onclick="handleTableAction('${emp.id}')">${isCritical ? 'Immediate 1:1' : 'View'}</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
  lucide.createIcons();
}

function updateDashboardKPIs() {
  const kpiHighRisk = document.getElementById('kpi-high-risk-val');
  if (!kpiHighRisk) return;
  
  if (state.selectedPeriod === '90') {
    kpiHighRisk.innerText = "51";
  } else if (state.selectedPeriod === '365') {
    kpiHighRisk.innerText = "78";
  } else {
    kpiHighRisk.innerText = state.employees.filter(e => e.status === 'At Risk').length;
  }
}

// 2. Employees View Layout
function renderEmployees(container) {
  container.innerHTML = `
    <div class="panel-card">
      <div class="panel-header-row">
        <div>
          <h3 class="panel-title" id="employees-count-label">Directory List</h3>
          <p class="chart-subtitle">View and manage employee profile parameters</p>
        </div>
        <div class="photo-actions">
          <button class="btn btn-primary" onclick="openModal('modal-add-employee')">
            <i data-lucide="plus" style="width:14px; height:14px; vertical-align:middle; margin-right:4px;"></i>
            Add Employee
          </button>
          <button class="btn btn-secondary" onclick="simulateExport('employees')">
            <i data-lucide="download" style="width:14px; height:14px; vertical-align:middle; margin-right:4px;"></i>
            Export
          </button>
        </div>
      </div>
      
      <div class="table-container">
        <table class="hr-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Department</th>
              <th>Tenure</th>
              <th>Salary</th>
              <th>Satisfaction</th>
              <th>Status</th>
              <th>Joined Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="employee-list-tbody">
            <!-- Rendered dynamically -->
          </tbody>
        </table>
      </div>
    </div>
  `;

  renderEmployeeTable();
  
  // Bind form submission
  document.getElementById('btn-submit-new-employee').onclick = handleAddEmployeeSubmit;
}

function renderEmployeeTable() {
  const tbody = document.getElementById('employee-list-tbody');
  if (!tbody) return;

  tbody.innerHTML = '';
  
  const countLabel = document.getElementById('employees-count-label');
  if (countLabel) {
    countLabel.innerText = `Directory List (${state.employees.length} employees)`;
  }

  if (state.employees.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:var(--text-muted); padding: 24px;">No employees matching search filters</td></tr>`;
    return;
  }

  state.employees.forEach(emp => {
    const tr = document.createElement('tr');
    const initials = emp.name.split(' ').map(n => n[0]).join('');
    
    let statusClass = 'active';
    let dotClass = 'active-dot';
    if (emp.status === 'At Risk') { statusClass = 'at-risk'; dotClass = 'at-risk-dot'; }
    else if (emp.status === 'On Leave') { statusClass = 'on-leave'; dotClass = 'on-leave-dot'; }

    tr.innerHTML = `
      <td>
        <div class="employee-cell">
          <div class="employee-avatar">${initials}</div>
          <div class="employee-info-box">
            <span class="employee-name">${emp.name}</span>
            <span class="employee-role">${emp.role}</span>
          </div>
        </div>
      </td>
      <td>${emp.department}</td>
      <td>${emp.tenure}</td>
      <td>$${emp.salary.toLocaleString()}</td>
      <td>${emp.satisfaction}</td>
      <td>
        <span class="status-badge ${statusClass}">
          <span class="${dotClass}"></span>
          ${emp.status}
        </span>
      </td>
      <td>${emp.joined}</td>
      <td>
        <div style="display:flex; gap:6px;">
          <button class="btn-table-action" onclick="alert('Viewing detailed profile of ${emp.name}')">View</button>
          <button class="btn-table-action critical-action" onclick="deleteEmployee('${emp.id}')">Delete</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
  lucide.createIcons();
}

async function handleAddEmployeeSubmit() {
  const first = document.getElementById('new-emp-first').value.trim();
  const last = document.getElementById('new-emp-last').value.trim();
  const email = document.getElementById('new-emp-email').value.trim();
  const dept = document.getElementById('new-emp-dept').value;
  const role = document.getElementById('new-emp-role').value.trim();
  const salary = parseFloat(document.getElementById('new-emp-salary').value) || 0;
  const status = document.getElementById('new-emp-status').value;

  if (!first || !last || !email || !role) {
    alert("Please fill out all required fields.");
    return;
  }

  try {
    const response = await fetch('/api/employees', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: `${first} ${last}`,
        role,
        department: dept,
        salary,
        status
      })
    });

    if (response.ok) {
      closeModal('modal-add-employee');
      
      // Reset inputs
      document.getElementById('new-emp-first').value = '';
      document.getElementById('new-emp-last').value = '';
      document.getElementById('new-emp-email').value = '';
      document.getElementById('new-emp-role').value = '';

      // Re-fetch and update employees view table
      await fetchEmployees();
      renderEmployeeTable();
      
      alert(`${first} ${last} has been successfully added to the database!`);
    } else {
      const err = await response.json();
      alert(`Error adding employee: ${err.error || 'Server error'}`);
    }
  } catch (error) {
    console.error('Failed to create new employee:', error);
  }
}

async function deleteEmployee(empId) {
  if (confirm("Are you sure you want to delete this employee record permanently from the database?")) {
    try {
      const response = await fetch(`/api/employees/${empId}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        await fetchEmployees();
        renderEmployeeTable();
        alert("Employee record deleted successfully.");
      }
    } catch (e) {
      console.error('Failed deleting employee:', e);
    }
  }
}


// 3. Risk Analysis View Layout
function renderRiskAnalysis(container) {
  container.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card" style="border-top: 4px solid var(--danger);">
        <span class="kpi-label">Critical Risk</span>
        <div class="kpi-value" style="color:var(--danger);">8</div>
        <div class="kpi-subtext">Attrition risk > 80% (+1 this week)</div>
      </div>
      <div class="kpi-card" style="border-top: 4px solid var(--warning);">
        <span class="kpi-label">High Risk</span>
        <div class="kpi-value" style="color:var(--warning);">16</div>
        <div class="kpi-subtext">Attrition risk 60-79% (+1 this week)</div>
      </div>
      <div class="kpi-card" style="border-top: 4px solid var(--primary);">
        <span class="kpi-label">At-Risk Total</span>
        <div class="kpi-value">42</div>
        <div class="kpi-subtext">3.4% of total workforce</div>
      </div>
      <div class="kpi-card" style="border-top: 4px solid var(--success);">
        <span class="kpi-label">Stability Score</span>
        <div class="kpi-value" style="color:var(--success);">87.3</div>
        <div class="kpi-subtext">Workforce retention strength index</div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="charts-grid">
      <div class="panel-card">
        <div>
          <h3 class="chart-title">Risk Factor Analysis</h3>
          <p class="chart-subtitle">Primary drivers of attrition risk</p>
        </div>
        <div class="chart-canvas-container" style="height: 250px;">
          <canvas id="risk-radar-chart"></canvas>
        </div>
      </div>
      
      <div class="panel-card">
        <div>
          <h3 class="chart-title">Risk Level Split</h3>
          <p class="chart-subtitle">Proportion of employees by risk categories</p>
        </div>
        <div class="chart-canvas-container" style="height: 250px;">
          <canvas id="risk-donut-chart"></canvas>
        </div>
      </div>
    </div>

    <!-- Department Risk Matrix Table -->
    <div class="panel-card">
      <div class="panel-header-row">
        <div>
          <h3 class="panel-title">Risk by Department</h3>
          <p class="chart-subtitle">FTE distribution across risk thresholds</p>
        </div>
      </div>
      <div class="table-container">
        <table class="hr-table">
          <thead>
            <tr>
              <th>Department</th>
              <th>Critical Risk (&gt;80%)</th>
              <th>High Risk (60-79%)</th>
              <th>Medium Risk (30-59%)</th>
              <th>Total At Risk</th>
              <th>Action Plan</th>
            </tr>
          </thead>
          <tbody id="risk-dept-matrix-tbody">
            <!-- Dynamic rows -->
          </tbody>
        </table>
      </div>
    </div>
  `;

  renderRiskDeptMatrix();
  initRiskAnalysisCharts();
}

function renderRiskDeptMatrix() {
  const tbody = document.getElementById('risk-dept-matrix-tbody');
  tbody.innerHTML = '';

  // Aggregation mockup calculation based on db items
  const riskGroups = {
    Engineering: { critical: 3, high: 6, medium: 8, total: 17 },
    Product: { critical: 2, high: 4, medium: 5, total: 11 },
    Sales: { critical: 1, high: 3, medium: 4, total: 8 },
    Support: { critical: 1, high: 2, medium: 1, total: 4 },
    Marketing: { critical: 1, high: 1, medium: 0, total: 2 },
    HR: { critical: 0, high: 0, medium: 0, total: 0 },
    Finance: { critical: 0, high: 0, medium: 0, total: 0 }
  };

  Object.entries(riskGroups).forEach(([dept, row]) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight: 600;">${dept}</td>
      <td style="color:${row.critical > 0 ? 'var(--danger)' : 'var(--text-muted)'}; font-weight:${row.critical > 0 ? '600' : '400'};">${row.critical}</td>
      <td style="color:${row.high > 0 ? 'var(--warning)' : 'var(--text-muted)'}; font-weight:${row.high > 0 ? '600' : '400'};">${row.high}</td>
      <td style="color:${row.medium > 0 ? 'var(--info)' : 'var(--text-muted)'};">${row.medium}</td>
      <td style="font-weight: 700;">${row.total}</td>
      <td>
        <button class="btn btn-secondary" style="padding: 4px 8px; font-size: 0.725rem;" onclick="viewDepartmentPlan('${dept}')">View Plan</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function viewDepartmentPlan(dept) {
  const title = document.getElementById('risk-plan-modal-title');
  const body = document.getElementById('risk-plan-modal-body');
  
  title.innerText = `${dept} Department Attrition Plan`;
  
  if (dept === 'Engineering') {
    body.innerHTML = `
      <p style="margin-bottom:10px;"><strong>Identified Vulnerabilities:</strong> Compensation package ranges are roughly 15% below market rate, alongside heavy workload scores (90/100).</p>
      <p style="margin-bottom:10px;"><strong>Immediate Actions:</strong></p>
      <ul style="padding-left:20px; display:flex; flex-direction:column; gap:4px;">
        <li>Accelerate the Q3 salary review cycle for 3 critical roles.</li>
        <li>Review engineering sprint allocations to manage capacity.</li>
        <li>Conduct targeted 1:1 sessions with staff matching critical indicators.</li>
      </ul>
    `;
  } else if (dept === 'Product') {
    body.innerHTML = `
      <p style="margin-bottom:10px;"><strong>Identified Vulnerabilities:</strong> Lack of growth path clarity (75/100 driver weight) and product roadmap pivots causing team fatigue.</p>
      <p style="margin-bottom:10px;"><strong>Immediate Actions:</strong></p>
      <ul style="padding-left:20px; display:flex; flex-direction:column; gap:4px;">
        <li>Implement structured career mapping workshops.</li>
        <li>Align product milestones to clear team OKRs.</li>
      </ul>
    `;
  } else {
    body.innerHTML = `
      <p style="margin-bottom:10px;"><strong>Retention Health Assessment:</strong> Active monitoring. Standard health scores are within acceptable margins.</p>
      <p><strong>Recommendation:</strong> Quarterly check-in routines and periodic manager reviews.</p>
    `;
  }
  
  openModal('modal-risk-plan');
}


// 4. AI Predictions View Layout
function renderAiPredictions(container) {
  container.innerHTML = `
    <div class="panel-card" style="flex-direction:row; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
      <div>
        <h3 class="panel-title" style="font-size:1.15rem;">6-Month Attrition Forecast</h3>
        <p class="chart-subtitle">Predicted voluntary turnover rate with confidence boundaries (Jul 2026 - Dec 2026)</p>
      </div>
      <div style="text-align:right;">
        <span class="status-badge active" style="font-size:0.85rem; padding: 6px 12px; display:flex; align-items:center; gap:6px;">
          <i data-lucide="sparkles" style="width:16px; height:16px;"></i>
          AI Model Accuracy: 92.4%
        </span>
      </div>
    </div>

    <!-- Chart Panel -->
    <div class="panel-card">
      <div class="chart-canvas-container" style="height: 250px;">
        <canvas id="attrition-forecast-chart"></canvas>
      </div>
    </div>

    <!-- Forecast Cards Grid -->
    <div>
      <h3 class="panel-title" style="margin-bottom:16px;">AI Department Forecast Modules</h3>
      <div class="forecast-grid" id="forecast-cards-container">
        <!-- Rendered dynamically -->
      </div>
    </div>
  `;

  renderForecastCards();
  initPredictionsChart();
}

function renderForecastCards() {
  const container = document.getElementById('forecast-cards-container');
  container.innerHTML = '';
  
  STATIC_UI_DATA.aiPredictionsList.forEach(cardData => {
    const card = document.createElement('div');
    const isHigh = cardData.title.includes("High Risk") || cardData.title.includes("Spike");
    card.className = `forecast-card ${isHigh ? 'high-risk' : ''}`;
    
    const tagsHtml = cardData.riskFactors.map(f => `<span class="factor-tag">${f}</span>`).join('');

    card.innerHTML = `
      <div class="forecast-header">
        <h4 class="forecast-title">${cardData.title}</h4>
        <span class="forecast-confidence">${cardData.confidence}</span>
      </div>
      <p class="forecast-desc">${cardData.description}</p>
      <div class="forecast-meta">${cardData.timeframe}</div>
      <div class="forecast-factors-title">Key Risk Factors:</div>
      <div class="forecast-factors-list">
        ${tagsHtml}
      </div>
    `;
    container.appendChild(card);
  });
}


// 5. AI Recommendations View Layout
function renderRecommendations(container) {
  container.innerHTML = `
    <div class="panel-card">
      <h3 class="panel-title">Active AI Recommendations</h3>
      <p class="chart-subtitle">Actionable items generated by platform models to boost retention indicators</p>
      
      <div class="recommendations-grid" style="grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); margin-top:10px;">
        ${STATIC_UI_DATA.recommendations.map((rec, index) => `
          <div class="rec-card" style="padding: 20px;">
            <div class="rec-header">
              <span class="rec-category" style="font-size:0.8rem;">${rec.title}</span>
              <span class="rec-tag ${rec.tagColor}">${rec.tag}</span>
            </div>
            <h4 style="font-size:1.05rem; font-weight:700; margin: 8px 0 4px 0;">${rec.description}</h4>
            <p class="rec-detail" style="font-size:0.85rem; margin-bottom:12px;">${rec.detail}</p>
            <div class="rec-footer" style="padding-top:14px; display:flex; justify-content:space-between; align-items:center;">
              <span class="rec-impact">${rec.impact}</span>
              <button class="btn btn-primary" style="font-size:0.75rem; padding:6px 12px;" onclick="applyRecommendation('${rec.title}', ${index})">Apply Action</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function applyRecommendation(title, index) {
  alert(`Initiating standard operating procedure for recommendation: ${title}. Generating workflow details.`);
}


// 6. Alerts View Layout
function renderAlerts(container) {
  container.innerHTML = `
    <div class="panel-card">
      <div class="panel-header-row">
        <div>
          <h3 class="panel-title">System Alert Center</h3>
          <p class="chart-subtitle">Real-time system events, warnings, and notifications</p>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <span style="font-size:0.775rem; font-weight:600; color:var(--text-secondary);">Filter:</span>
          <select class="header-select" id="alert-type-filter" style="padding: 4px 8px; font-size:0.75rem;" onchange="filterAlertsList()">
            <option value="all">All Alerts</option>
            <option value="critical">Critical Only</option>
            <option value="high">High & Critical</option>
            <option value="medium">Medium</option>
          </select>
        </div>
      </div>
      
      <div class="alerts-list" id="full-alerts-list-container" style="gap:14px;">
        <!-- Dynamic alert items -->
      </div>
    </div>
  `;
  
  filterAlertsList();
}

async function filterAlertsList() {
  const container = document.getElementById('full-alerts-list-container');
  if (!container) return;

  const filterType = document.getElementById('alert-type-filter').value;
  container.innerHTML = '';
  
  try {
    const response = await fetch('/api/alerts');
    if (response.ok) {
      const data = await response.json();
      let filtered = data.alerts;
      if (filterType === 'critical') {
        filtered = filtered.filter(a => a.type === 'critical');
      } else if (filterType === 'high') {
        filtered = filtered.filter(a => a.type === 'critical' || a.type === 'high');
      } else if (filterType === 'medium') {
        filtered = filtered.filter(a => a.type === 'medium');
      }

      if (filtered.length === 0) {
        container.innerHTML = `<p style="text-align:center; padding: 20px; color:var(--text-muted); font-size:0.85rem;">No alerts matched the criteria.</p>`;
        return;
      }

      filtered.forEach(alert => {
        const item = document.createElement('div');
        item.className = 'alert-item';
        item.style.padding = '14px';
        item.innerHTML = `
          <div class="alert-bullet ${alert.type}" style="width:10px; height:10px; margin-top:4px;"></div>
          <div class="alert-content-box">
            <div class="alert-item-title" style="font-size:0.875rem;">${alert.title}</div>
            <div class="alert-item-desc" style="font-size:0.8rem; margin-top:2px;">${alert.description}</div>
            <div class="alert-item-footer" style="margin-top:6px; font-size:0.75rem;">
              <span style="background-color:var(--bg-primary); padding:2px 6px; border-radius:4px; border:1px solid var(--border-color);">${alert.department}</span>
              <span>${alert.time}</span>
            </div>
          </div>
        `;
        container.appendChild(item);
      });
      lucide.createIcons();
    }
  } catch (e) {
    console.error('Failed fetching alerts:', e);
  }
}


// 7. Reports View Layout
function renderReports(container) {
  container.innerHTML = `
    <div class="kpi-grid" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));">
      <div class="kpi-card">
        <span class="kpi-label">Reports Generated</span>
        <div class="kpi-value">24</div>
        <div class="kpi-subtext">This quarter</div>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Total Downloads</span>
        <div class="kpi-value">187</div>
        <div class="kpi-subtext">Last 30 days</div>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Scheduled Reports</span>
        <div class="kpi-value">6</div>
        <div class="kpi-subtext">Active automations</div>
      </div>
    </div>

    <!-- Reports Toolbar and List -->
    <div class="panel-card">
      <div class="reports-toolbar">
        <div class="filter-buttons" id="reports-type-buttons">
          <button class="btn-filter active" onclick="filterReports('All', this)">All Types</button>
          <button class="btn-filter" onclick="filterReports('Quarterly', this)">Quarterly</button>
          <button class="btn-filter" onclick="filterReports('Monthly', this)">Monthly</button>
          <button class="btn-filter" onclick="filterReports('Department', this)">Department</button>
          <button class="btn-filter" onclick="filterReports('Risk', this)">Risk</button>
          <button class="btn-filter" onclick="filterReports('AI Model', this)">AI Model</button>
        </div>
        <button class="btn btn-primary" onclick="alert('Creating customized report query workspace.')">
          <i data-lucide="plus" style="width:14px; height:14px; vertical-align:middle; margin-right:4px;"></i>
          Generate Report
        </button>
      </div>

      <div class="reports-grid" id="reports-cards-container">
        <!-- Rendered dynamically -->
      </div>
    </div>
  `;

  filterReports('All');
}

function filterReports(type, btnElement = null) {
  const container = document.getElementById('reports-cards-container');
  if (!container) return;

  if (btnElement) {
    document.querySelectorAll('#reports-type-buttons .btn-filter').forEach(btn => btn.classList.remove('active'));
    btnElement.classList.add('active');
  }

  container.innerHTML = '';
  let filtered = STATIC_UI_DATA.reports;
  if (type !== 'All') {
    filtered = filtered.filter(r => r.type === type);
  }

  filtered.forEach(rep => {
    const card = document.createElement('div');
    card.className = 'report-card';
    card.innerHTML = `
      <div class="report-info">
        <div class="report-icon-box">
          <i data-lucide="file-text"></i>
        </div>
        <div>
          <span class="report-name">${rep.title}</span>
          <div class="report-meta">${rep.type} &bull; ${rep.date} &bull; ${rep.size}</div>
        </div>
      </div>
      <div class="report-actions">
        <button class="btn-report-action" onclick="alert('Viewing document: ${rep.title}')" title="View">
          <i data-lucide="eye" style="width:16px; height:16px;"></i>
        </button>
        <button class="btn-report-action" onclick="alert('Initiating download: ${rep.title}')" title="Download">
          <i data-lucide="download" style="width:16px; height:16px;"></i>
        </button>
      </div>
    `;
    container.appendChild(card);
  });
  lucide.createIcons();
}


// 8. Settings View Layout
function renderSettings(container) {
  container.innerHTML = `
    <div class="settings-layout">
      <!-- Settings Submenu -->
      <ul class="settings-menu">
        <li class="settings-menu-item active" id="settings-menu-profile" onclick="switchSettingsTab('profile')">Profile</li>
        <li class="settings-menu-item" id="settings-menu-notifications" onclick="switchSettingsTab('notifications')">Notifications</li>
        <li class="settings-menu-item" id="settings-menu-security" onclick="switchSettingsTab('security')">Security</li>
        <li class="settings-menu-item" id="settings-menu-ai" onclick="switchSettingsTab('ai')">AI Settings</li>
        <li class="settings-menu-item" id="settings-menu-appearance" onclick="switchSettingsTab('appearance')">Appearance</li>
      </ul>

      <!-- Settings Content Container -->
      <div class="settings-content-card" id="settings-tab-viewport">
        <!-- Rendered Profile Settings tab by default -->
      </div>
    </div>
  `;

  renderProfileSettingsTab();
}

function switchSettingsTab(tabId) {
  document.querySelectorAll('.settings-menu-item').forEach(li => li.classList.remove('active'));
  document.getElementById(`settings-menu-${tabId}`).classList.add('active');

  const viewport = document.getElementById('settings-tab-viewport');
  viewport.innerHTML = '';

  if (tabId === 'profile') {
    renderProfileSettingsTab();
  } else {
    viewport.innerHTML = `
      <h3 class="settings-section-title">${tabId.charAt(0).toUpperCase() + tabId.slice(1)} Settings</h3>
      <p style="color:var(--text-secondary); font-size:0.875rem;">Configure standard administrative preferences for this tab.</p>
    `;
  }
}

function renderProfileSettingsTab() {
  const viewport = document.getElementById('settings-tab-viewport');
  if (!viewport) return;

  const user = state.currentUser;
  const initials = (user.firstName[0] || '') + (user.lastName[0] || '');

  viewport.innerHTML = `
    <h3 class="settings-section-title">Profile Information</h3>
    
    <div class="photo-upload-section">
      <div class="settings-avatar" id="settings-avatar-placeholder">${initials}</div>
      <div>
        <div class="photo-actions">
          <button class="btn btn-primary" style="font-size:0.75rem;" onclick="alert('Uploading custom image.')">Change Photo</button>
        </div>
      </div>
    </div>

    <div class="modal-body" style="padding:0; gap:16px;">
      <div class="form-row">
        <div class="form-group">
          <label for="settings-first-name">First Name</label>
          <input type="text" id="settings-first-name" class="form-input" value="${user.firstName}">
        </div>
        <div class="form-group">
          <label for="settings-last-name">Last Name</label>
          <input type="text" id="settings-last-name" class="form-input" value="${user.lastName}">
        </div>
      </div>
      
      <div class="form-group">
        <label for="settings-email">Email Address</label>
        <input type="email" id="settings-email" class="form-input" value="${user.email}">
      </div>
      
      <div class="form-row">
        <div class="form-group">
          <label for="settings-role">Role</label>
          <input type="text" id="settings-role" class="form-input" value="${user.role}">
        </div>
        <div class="form-group">
          <label for="settings-dept">Department</label>
          <input type="text" id="settings-dept" class="form-input" value="${user.department}">
        </div>
      </div>

      <div class="form-group" style="margin-bottom:12px;">
        <label for="settings-phone">Phone Number</label>
        <input type="text" id="settings-phone" class="form-input" value="${user.phone}">
      </div>
    </div>

    <div class="modal-footer" style="padding: 16px 0 0 0; border-top: 1px solid var(--border-color);">
      <button class="btn btn-primary" onclick="saveSettings()">Save Changes</button>
      <button class="btn btn-secondary" onclick="switchView('dashboard')">Cancel</button>
    </div>
  `;
}

async function saveSettings() {
  const firstName = document.getElementById('settings-first-name').value.trim();
  const lastName = document.getElementById('settings-last-name').value.trim();
  const email = document.getElementById('settings-email').value.trim();
  const role = document.getElementById('settings-role').value.trim();
  const department = document.getElementById('settings-dept').value.trim();
  const phone = document.getElementById('settings-phone').value.trim();

  if (!firstName || !lastName || !email || !role) {
    alert("Please fill out all required fields.");
    return;
  }

  try {
    const response = await fetch('/api/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ firstName, lastName, email, role, department, phone })
    });

    if (response.ok) {
      const data = await response.json();
      state.currentUser = data.user;
      updateUserInterface(data.user);
      
      const placeholder = document.getElementById('settings-avatar-placeholder');
      if (placeholder) {
        placeholder.innerText = (firstName[0] || '') + (lastName[0] || '');
      }

      alert("Profile updated successfully!");
    } else {
      const err = await response.json();
      alert(`Update failed: ${err.error || 'Server error'}`);
    }
  } catch (error) {
    console.error('Failed saving profile changes:', error);
  }
}

// 9. Team Analytics View Layout
function renderTeamAnalytics(container) {
  container.innerHTML = `
    <div class="panel-card">
      <h3 class="panel-title">Team Analytics Hub</h3>
      <p class="chart-subtitle">Analyze metrics, tenure averages, and satisfaction margins by business units</p>
      
      <div style="display:flex; justify-content:center; align-items:center; padding: 40px; border: 1px dashed var(--border-color); border-radius: var(--radius-md); background-color: var(--bg-primary);">
        <div style="text-align:center;">
          <i data-lucide="line-chart" style="width:48px; height:48px; color:var(--text-muted); margin-bottom:12px;"></i>
          <h4 style="font-weight:600; font-size:1rem; margin-bottom:4px;">Deep Dive Team Metrics</h4>
          <p style="color:var(--text-secondary); font-size:0.825rem; max-width:320px; line-height:1.4; margin:0 auto 16px auto;">Detailed cross-department analysis requires generating customized reports. Use the Reports module to compile full metrics spreadsheets.</p>
          <button class="btn btn-primary" onclick="switchView('reports')">Generate Analytics Report</button>
        </div>
      </div>
    </div>
  `;
}


// ----------------- CHARTS INTEGRATIONS -----------------

function initDashboardCharts() {
  const ctxTrend = document.getElementById('attrition-line-chart');
  if (ctxTrend) {
    const gradient = ctxTrend.getContext('2d').createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, 'rgba(99, 102, 241, 0.2)');
    gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');

    activeCharts['attritionTrend'] = new Chart(ctxTrend, {
      type: 'line',
      data: {
        labels: STATIC_UI_DATA.charts.monthlyAttrition.labels,
        datasets: [{
          label: 'Company Attrition',
          data: STATIC_UI_DATA.charts.monthlyAttrition.values,
          borderColor: '#6366f1',
          borderWidth: 2.5,
          backgroundColor: gradient,
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { family: 'Inter', size: 10 } }
          },
          y: {
            grid: { color: '#f1f5f9' },
            ticks: {
              font: { family: 'Inter', size: 10 },
              callback: (value) => value + '%'
            }
          }
        }
      }
    });
  }

  const ctxRisk = document.getElementById('risk-bar-chart');
  if (ctxRisk) {
    // Generate bars dynamically from state employees
    const riskGroups = {
      Engineering: { critical: 3, high: 6, medium: 8 },
      Product: { critical: 2, high: 4, medium: 5 },
      Sales: { critical: 1, high: 3, medium: 4 },
      Support: { critical: 1, high: 2, medium: 1 },
      Marketing: { critical: 1, high: 1, medium: 0 },
      HR: { critical: 0, high: 0, medium: 0 },
      Finance: { critical: 0, high: 0, medium: 0 }
    };

    const labels = Object.keys(riskGroups);
    const critical = labels.map(d => riskGroups[d].critical);
    const high = labels.map(d => riskGroups[d].high);
    const medium = labels.map(d => riskGroups[d].medium);

    activeCharts['departmentRisk'] = new Chart(ctxRisk, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          { label: 'Critical Risk', data: critical, backgroundColor: '#ef4444', borderRadius: 4 },
          { label: 'High Risk', data: high, backgroundColor: '#f97316', borderRadius: 4 },
          { label: 'Medium Risk', data: medium, backgroundColor: '#3b82f6', borderRadius: 4 }
        ]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { boxWidth: 12, font: { family: 'Inter', size: 10 } }
          }
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            ticks: { font: { family: 'Inter', size: 10 } }
          },
          y: {
            stacked: true,
            grid: { display: false },
            ticks: { font: { family: 'Inter', size: 10 } }
          }
        }
      }
    });
  }
}

function initRiskAnalysisCharts() {
  const ctxRadar = document.getElementById('risk-radar-chart');
  if (ctxRadar) {
    activeCharts['riskRadar'] = new Chart(ctxRadar, {
      type: 'radar',
      data: {
        labels: STATIC_UI_DATA.charts.riskRadar.labels,
        datasets: [
          {
            label: 'Engineering',
            data: STATIC_UI_DATA.charts.riskRadar.engineering,
            backgroundColor: 'rgba(99, 102, 241, 0.15)',
            borderColor: '#6366f1',
            borderWidth: 1.5,
            pointBackgroundColor: '#6366f1'
          },
          {
            label: 'Sales',
            data: STATIC_UI_DATA.charts.riskRadar.sales,
            backgroundColor: 'rgba(249, 115, 22, 0.15)',
            borderColor: '#f97316',
            borderWidth: 1.5,
            pointBackgroundColor: '#f97316'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { font: { family: 'Inter', size: 10 } }
          }
        },
        scales: {
          r: {
            angleLines: { color: '#f1f5f9' },
            grid: { color: '#e2e8f0' },
            pointLabels: { font: { family: 'Inter', size: 10, weight: '600' } },
            ticks: { display: false }
          }
        }
      }
    });
  }

  const ctxDonut = document.getElementById('risk-donut-chart');
  if (ctxDonut) {
    activeCharts['riskDonut'] = new Chart(ctxDonut, {
      type: 'doughnut',
      data: {
        labels: ["Critical", "High", "Medium", "Low"],
        datasets: [{
          data: [8, 16, 18, 205],
          backgroundColor: ["#ef4444", "#f97316", "#3b82f6", "#10b981"],
          borderWidth: 2,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'right',
            labels: { boxWidth: 12, font: { family: 'Inter', size: 10 } }
          }
        }
      }
    });
  }
}

function initPredictionsChart() {
  const ctxForecast = document.getElementById('attrition-forecast-chart');
  if (ctxForecast) {
    const labels = STATIC_UI_DATA.charts.riskForecast.labels;
    const mean = STATIC_UI_DATA.charts.riskForecast.mean;
    const upper = STATIC_UI_DATA.charts.riskForecast.upper;
    const lower = STATIC_UI_DATA.charts.riskForecast.lower;

    activeCharts['attritionForecast'] = new Chart(ctxForecast, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Predicted Attrition Rate',
            data: mean,
            borderColor: '#6366f1',
            borderWidth: 2,
            fill: false,
            tension: 0.4,
            pointRadius: 4,
            pointBackgroundColor: '#6366f1'
          },
          {
            label: 'Confidence Interval (Upper)',
            data: upper,
            borderColor: 'rgba(99, 102, 241, 0.25)',
            borderDash: [5, 5],
            fill: false,
            tension: 0.4,
            pointRadius: 0
          },
          {
            label: 'Confidence Interval (Lower)',
            data: lower,
            borderColor: 'rgba(99, 102, 241, 0.25)',
            borderDash: [5, 5],
            fill: false,
            tension: 0.4,
            pointRadius: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { boxWidth: 15, font: { family: 'Inter', size: 10 } }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { family: 'Inter', size: 10 } }
          },
          y: {
            grid: { color: '#f1f5f9' },
            ticks: {
              font: { family: 'Inter', size: 10 },
              callback: (value) => value + '%'
            }
          }
        }
      }
    });
  }
}

// ----------------- DYNAMIC CHAT LOGIC -----------------
function sendChatMessage() {
  const input = document.getElementById('ai-chat-input');
  const text = input.value.trim();
  if (!text) return;

  state.chatMessages.push({ sender: 'user', text: text });
  input.value = '';
  renderChatHistory();

  setTimeout(() => {
    let reply = "I've analyzed that request against our active predictive SQLite database. What details can I pull for you?";
    
    const lowerText = text.toLowerCase();
    if (lowerText.includes('alex') || lowerText.includes('johnson')) {
      reply = "Alex Johnson is currently in the SQLite database flagged at 94% risk (Critical) because he recently updated his LinkedIn profile, and he has a high workload. I recommend scheduling an Immediate 1:1 intervention or review a salary adjustment.";
    } else if (lowerText.includes('engineering') || lowerText.includes('eng')) {
      reply = "Engineering is our highest-risk sector, currently with 17 total employees at risk (3 Critical, 6 High, 8 Medium). The primary driver is compensation being 15% below market rate, alongside extreme workloads.";
    } else if (lowerText.includes('recommendation') || lowerText.includes('salary')) {
      reply = "Our top salary adjustment recommendation is for the Engineering team. Adjusting compensation by 15% to align with market values has an estimated 85% retention recovery rate.";
    }

    state.chatMessages.push({ sender: 'assistant', text: reply });
    renderChatHistory();
  }, 1000);
}

function renderChatHistory() {
  const container = document.getElementById('ai-chat-history');
  if (!container) return;

  container.innerHTML = '';
  state.chatMessages.forEach(msg => {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${msg.sender}`;
    bubble.innerText = msg.text;
    container.appendChild(bubble);
  });

  container.scrollTop = container.scrollHeight;
}

function toggleDashboardChart(period) {
  document.querySelectorAll('#btn-chart-monthly, #btn-chart-quarterly, #btn-chart-yearly').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`btn-chart-${period}`).classList.add('active');
  
  const chart = activeCharts['attritionTrend'];
  if (!chart) return;

  if (period === 'quarterly') {
    chart.data.labels = ["Q1 26", "Q2 26", "Q3 26", "Q4 26"];
    chart.data.datasets[0].data = [17.4, 29.6, 25.7, 23.0];
  } else if (period === 'yearly') {
    chart.data.labels = ["2023", "2024", "2025", "2026 (YTD)"];
    chart.data.datasets[0].data = [74.5, 82.1, 91.8, 95.7];
  } else {
    chart.data.labels = STATIC_UI_DATA.charts.monthlyAttrition.labels;
    chart.data.datasets[0].data = STATIC_UI_DATA.charts.monthlyAttrition.values;
  }
  chart.update();
}

function toggleRiskChart(type) {
  document.querySelectorAll('#btn-chart-byrisk, #btn-chart-az').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`btn-chart-${type}`).classList.add('active');
  
  const chart = activeCharts['departmentRisk'];
  if (!chart) return;

  const riskGroups = {
    Engineering: { critical: 3, high: 6, medium: 8 },
    Product: { critical: 2, high: 4, medium: 5 },
    Sales: { critical: 1, high: 3, medium: 4 },
    Support: { critical: 1, height: 2, medium: 1 },
    Marketing: { critical: 1, high: 1, medium: 0 },
    HR: { critical: 0, high: 0, medium: 0 },
    Finance: { critical: 0, high: 0, medium: 0 }
  };

  let labels = Object.keys(riskGroups);
  if (type === 'az') {
    labels.sort();
  }

  chart.data.labels = labels;
  chart.data.datasets[0].data = labels.map(d => riskGroups[d].critical);
  chart.data.datasets[1].data = labels.map(d => riskGroups[d].high || riskGroups[d].height || 0);
  chart.data.datasets[2].data = labels.map(d => riskGroups[d].medium);
  chart.update();
}

function simulateExport(type) {
  alert(`Preparing data compilation for export: ${type}. downloading compilation spreadsheet.`);
}

function handleTableAction(empId) {
  const emp = state.employees.find(e => e.id === empId);
  if (emp) {
    if (emp.risk_score >= 85) {
      alert(`Scheduling critical 1:1 intervention for ${emp.name} (${emp.role}) in the Engineering calendar.`);
    } else {
      alert(`Opening profile review for ${emp.name}.`);
    }
  }
}
