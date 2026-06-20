const STORAGE_KEY = 'rapidgem-dashboard-state';
const SETTINGS_KEY = 'rapidgem-dashboard-settings';

const sampleReports = [
  {
    id: 'RG-1024',
    createdAt: '2026-06-20T15:29:21.000Z',
    incidentType: 'Medical',
    severity: 'High',
    location: 'Chevy View Road E4 S8P',
    callerPhone: '+2349135438486',
    summary: 'Caller reported one person needing urgent help near Chevy View Road.',
    peopleInjured: 'Yes',
    dangerPresent: 'Unknown',
    dispatchPriority: 'P2',
    recommendedAction: 'Call primary responder and request location confirmation.',
    recordingUrl: 'https://api.twilio.com/recording/sample.mp3',
    transcript: 'My name is Rod from NADV with one person in need of help from Chevy View Road E4 S8P. Thank you.',
    status: 'report_ready',
    responderName: 'Primary Responder',
    responderPhone: '+2349135438486',
    auditEmailStatus: 'sent'
  },
  {
    id: 'RG-1023',
    createdAt: '2026-06-20T14:57:02.000Z',
    incidentType: 'Security',
    severity: 'Critical',
    location: 'Palmer TX service area',
    callerPhone: '+2347059300767',
    summary: 'Caller reported a dangerous area and requested immediate response.',
    peopleInjured: 'Unknown',
    dangerPresent: 'Yes',
    dispatchPriority: 'P1',
    recommendedAction: 'Escalate to emergency responder immediately.',
    recordingUrl: 'https://api.twilio.com/recording/sample-2.mp3',
    transcript: 'There is an emergency and the area is still dangerous. Please send help now.',
    status: 'dispatch_started',
    responderName: 'Primary Responder',
    responderPhone: '+2349135438486',
    auditEmailStatus: 'sent'
  },
  {
    id: 'RG-1022',
    createdAt: '2026-06-20T13:10:41.000Z',
    incidentType: 'Fire',
    severity: 'Medium',
    location: 'Bristol TX',
    callerPhone: '+19728460486',
    summary: 'Smoke reported near a residential area with no confirmed injuries.',
    peopleInjured: 'No',
    dangerPresent: 'Yes',
    dispatchPriority: 'P2',
    recommendedAction: 'Send responder to verify smoke source.',
    recordingUrl: 'https://api.twilio.com/recording/sample-3.mp3',
    transcript: 'There is smoke around the building. Nobody is injured yet, but it may spread.',
    status: 'audited',
    responderName: 'Primary Responder',
    responderPhone: '+2349135438486',
    auditEmailStatus: 'sent'
  }
];

const responders = [
  { name: 'Primary Responder', phone: '+2349135438486', role: 'Emergency responder', status: 'Available' },
  { name: 'Medical Desk', phone: '+2340000000000', role: 'Medical support', status: 'Standby' },
  { name: 'Field Supervisor', phone: '+2340000000001', role: 'Supervisor', status: 'Available' }
];

const state = {
  reports: loadState(),
  selectedId: null,
  filter: 'all',
  search: ''
};

function loadState() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return sampleReports;

  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.length ? parsed : sampleReports;
  } catch {
    return sampleReports;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.reports));
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value));
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 2800);
}

function getVisibleReports() {
  return state.reports
    .filter((report) => state.filter === 'all' || report.severity === state.filter)
    .filter((report) => {
      const term = state.search.trim().toLowerCase();
      if (!term) return true;
      return `${report.incidentType} ${report.severity} ${report.location} ${report.callerPhone} ${report.summary}`
        .toLowerCase()
        .includes(term);
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function renderMetrics() {
  const open = state.reports.filter((report) => report.status !== 'closed').length;
  const dispatched = state.reports.filter((report) => report.status.includes('dispatch')).length;
  const avgSeconds = Math.round(state.reports.reduce((sum) => sum + 47, 0) / Math.max(state.reports.length, 1));
  const audit = state.reports.filter((report) => report.auditEmailStatus === 'sent').length;

  document.querySelector('#openCount').textContent = open;
  document.querySelector('#dispatchCount').textContent = dispatched;
  document.querySelector('#avgDuration').textContent = `${avgSeconds}s`;
  document.querySelector('#auditCount').textContent = audit;
}

function renderPriorityList() {
  const container = document.querySelector('#priorityList');
  const reports = getVisibleReports();
  if (!state.selectedId && reports.length) state.selectedId = reports[0].id;

  container.innerHTML = reports
    .map((report) => `
      <button class="report-row ${report.id === state.selectedId ? 'active' : ''}" data-report-id="${report.id}" type="button">
        <span class="severity ${report.severity}">${report.severity}</span>
        <span class="report-copy">
          <strong>${report.incidentType}: ${report.summary}</strong>
          <span>${report.location} - ${report.callerPhone} - ${formatDate(report.createdAt)}</span>
        </span>
      </button>
    `)
    .join('');
}

function renderDetail() {
  const container = document.querySelector('#reportDetail');
  const report = state.reports.find((item) => item.id === state.selectedId);

  if (!report) {
    container.innerHTML = '<p>No report selected.</p>';
    return;
  }

  container.innerHTML = `
    <div class="detail-title">${report.incidentType} Incident</div>
    <p>${report.summary}</p>
    <div class="detail-grid">
      <div class="detail-chip"><span>Severity</span><strong>${report.severity}</strong></div>
      <div class="detail-chip"><span>Priority</span><strong>${report.dispatchPriority}</strong></div>
      <div class="detail-chip"><span>Caller</span><strong>${report.callerPhone}</strong></div>
      <div class="detail-chip"><span>Responder</span><strong>${report.responderName}</strong></div>
      <div class="detail-chip"><span>Injured</span><strong>${report.peopleInjured}</strong></div>
      <div class="detail-chip"><span>Danger</span><strong>${report.dangerPresent}</strong></div>
    </div>
    <p><strong>Recommended action:</strong> ${report.recommendedAction}</p>
    <p class="transcript">${report.transcript}</p>
    <button class="secondary-button" data-open-recording="${report.recordingUrl}" type="button">Open Recording</button>
  `;
}

function renderReportsTable() {
  const body = document.querySelector('#reportsTable');
  body.innerHTML = getVisibleReports()
    .map((report) => `
      <tr>
        <td>${formatDate(report.createdAt)}</td>
        <td>${report.incidentType}</td>
        <td><span class="severity ${report.severity}">${report.severity}</span></td>
        <td>${report.callerPhone}</td>
        <td>${report.location}</td>
        <td>${report.status}</td>
      </tr>
    `)
    .join('');
}

function renderResponders() {
  document.querySelector('#responderGrid').innerHTML = responders
    .map((responder) => `
      <article class="responder-card">
        <div>
          <strong>${responder.name}</strong>
          <span>${responder.role}</span>
          <span>${responder.phone}</span>
        </div>
        <span class="status-pill">${responder.status}</span>
      </article>
    `)
    .join('');
}

function renderAudit() {
  const events = state.reports.flatMap((report) => [
    { at: report.createdAt, title: `${report.incidentType} report created`, detail: report.summary },
    { at: report.createdAt, title: `Audit email ${report.auditEmailStatus}`, detail: `${report.callerPhone} - ${report.recordingUrl}` },
    { at: report.createdAt, title: `Dispatch status: ${report.status}`, detail: `${report.responderName} ${report.responderPhone}` }
  ]);

  document.querySelector('#auditTimeline').innerHTML = events
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .map((event) => `
      <div class="timeline-item">
        <span class="timeline-dot"></span>
        <div>
          <strong>${event.title}</strong>
          <span>${event.detail}</span>
          <span>${formatDate(event.at)}</span>
        </div>
      </div>
    `)
    .join('');
}

function renderSettings() {
  const settings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
  const form = document.querySelector('#settingsForm');
  form.intakeWebhook.value = settings.intakeWebhook || 'https://rapidgemred.app.n8n.cloud/webhook/9bd63818-b9f2-4a32-9d34-f6f9cec4d4a8';
  form.recordingWebhook.value = settings.recordingWebhook || 'https://rapidgemred.app.n8n.cloud/webhook/emergency-recording-complete';
  form.reportsWebhook.value = settings.reportsWebhook || '';
}

function renderAll() {
  renderMetrics();
  renderPriorityList();
  renderDetail();
  renderReportsTable();
  renderResponders();
  renderAudit();
  renderSettings();
}

function addTestReport() {
  const severities = ['Critical', 'High', 'Medium', 'Low'];
  const types = ['Medical', 'Security', 'Fire', 'Rescue'];
  const severity = severities[Math.floor(Math.random() * severities.length)];
  const incidentType = types[Math.floor(Math.random() * types.length)];
  const id = `RG-${Math.floor(1100 + Math.random() * 8999)}`;

  const report = {
    id,
    createdAt: new Date().toISOString(),
    incidentType,
    severity,
    location: 'Caller location pending confirmation',
    callerPhone: '+2349135438486',
    summary: `Test ${incidentType.toLowerCase()} incident created from dashboard.`,
    peopleInjured: 'Unknown',
    dangerPresent: severity === 'Critical' ? 'Yes' : 'Unknown',
    dispatchPriority: severity === 'Critical' ? 'P1' : 'P2',
    recommendedAction: 'Review transcript and dispatch primary responder.',
    recordingUrl: 'https://api.twilio.com/recording/test.mp3',
    transcript: 'This is a simulated emergency report for dashboard testing.',
    status: 'report_ready',
    responderName: 'Primary Responder',
    responderPhone: '+2349135438486',
    auditEmailStatus: 'pending'
  };

  state.reports = [report, ...state.reports];
  state.selectedId = id;
  saveState();
  renderAll();
  showToast('Test report added.');
}

async function refreshFromWebhook() {
  const settings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
  if (!settings.reportsWebhook) {
    showToast('Add a report feed webhook in Settings first.');
    return;
  }

  try {
    const response = await fetch(settings.reportsWebhook);
    if (!response.ok) throw new Error(`Request failed with ${response.status}`);
    const data = await response.json();
    state.reports = Array.isArray(data) ? data : data.reports || state.reports;
    saveState();
    renderAll();
    showToast('Reports refreshed from n8n.');
  } catch (error) {
    showToast(`Could not refresh reports: ${error.message}`);
  }
}

function exportCsv() {
  const headers = ['createdAt', 'incidentType', 'severity', 'callerPhone', 'location', 'summary', 'status', 'recordingUrl'];
  const lines = [headers.join(',')].concat(
    state.reports.map((report) =>
      headers.map((key) => `"${String(report[key] || '').replaceAll('"', '""')}"`).join(',')
    )
  );
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `rapidgem-emergency-reports-${Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

document.addEventListener('click', (event) => {
  const nav = event.target.closest('.nav-item');
  if (nav) {
    document.querySelectorAll('.nav-item').forEach((item) => item.classList.remove('active'));
    document.querySelectorAll('.view').forEach((view) => view.classList.remove('active'));
    nav.classList.add('active');
    document.querySelector(`#${nav.dataset.view}`).classList.add('active');
  }

  const row = event.target.closest('[data-report-id]');
  if (row) {
    state.selectedId = row.dataset.reportId;
    renderPriorityList();
    renderDetail();
  }

  const recording = event.target.closest('[data-open-recording]');
  if (recording) {
    window.open(recording.dataset.openRecording, '_blank', 'noopener');
  }
});

document.querySelector('#severityFilter').addEventListener('change', (event) => {
  state.filter = event.target.value;
  state.selectedId = null;
  renderPriorityList();
  renderDetail();
});

document.querySelector('#reportSearch').addEventListener('input', (event) => {
  state.search = event.target.value;
  renderReportsTable();
});

document.querySelector('#simulateBtn').addEventListener('click', addTestReport);
document.querySelector('#refreshBtn').addEventListener('click', refreshFromWebhook);
document.querySelector('#exportBtn').addEventListener('click', exportCsv);
document.querySelector('#addResponderBtn').addEventListener('click', () => {
  showToast('Add responders in Workflow 3 or connect a responder database next.');
});

document.querySelector('#settingsForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
  showToast('Settings saved in this browser.');
});

renderAll();
