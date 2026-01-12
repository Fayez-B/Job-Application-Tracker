// job tracker

const STORAGE_KEY = 'jobApplications';

function getApplications() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

function saveApplications(applications) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

function getStatusClass(status) {
    return 'status-' + status.toLowerCase();
}

function updateStats() {
    const apps = getApplications();
    const counts = {
        total: apps.length,
        applied: apps.filter(a => a.status === 'Applied').length,
        interview: apps.filter(a => a.status === 'Interview').length,
        offer: apps.filter(a => a.status === 'Offer').length,
        rejected: apps.filter(a => a.status === 'Rejected').length
    };

    document.getElementById('stats').innerHTML = `
        <div class="stat-box">
            <div class="number">${counts.total}</div>
            <div class="label">Total</div>
        </div>
        <div class="stat-box applied">
            <div class="number">${counts.applied}</div>
            <div class="label">Applied</div>
        </div>
        <div class="stat-box interview">
            <div class="number">${counts.interview}</div>
            <div class="label">Interview</div>
        </div>
        <div class="stat-box offer">
            <div class="number">${counts.offer}</div>
            <div class="label">Offer</div>
        </div>
        <div class="stat-box rejected">
            <div class="number">${counts.rejected}</div>
            <div class="label">Rejected</div>
        </div>
    `;
}

function renderTable() {
    const apps = getApplications();
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filterStatus = document.getElementById('filterStatus').value;
    const sortBy = document.getElementById('sortBy').value;

    let filtered = apps.filter(app => {
        const matchesSearch = app.company.toLowerCase().includes(searchTerm) ||
                              app.role.toLowerCase().includes(searchTerm);
        const matchesStatus = filterStatus === 'all' || app.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    filtered.sort((a, b) => {
        if (sortBy === 'date-desc') {
            return new Date(b.dateApplied) - new Date(a.dateApplied);
        } else if (sortBy === 'date-asc') {
            return new Date(a.dateApplied) - new Date(b.dateApplied);
        } else if (sortBy === 'company') {
            return a.company.localeCompare(b.company);
        }
        return 0;
    });

    const tbody = document.getElementById('tableBody');
    const emptyMessage = document.getElementById('emptyMessage');
    const table = document.getElementById('applicationsTable');

    if (filtered.length === 0) {
        tbody.innerHTML = '';
        emptyMessage.style.display = 'block';
        table.style.display = 'none';
    } else {
        emptyMessage.style.display = 'none';
        table.style.display = 'table';

        tbody.innerHTML = filtered.map(app => `
            <tr>
                <td>
                    <strong>${escapeHtml(app.company)}</strong>
                    ${app.jobLink ? `<br><a href="${escapeHtml(app.jobLink)}" target="_blank" style="font-size:12px;color:#666;">View posting</a>` : ''}
                </td>
                <td>${escapeHtml(app.role)}</td>
                <td class="hide-mobile">${escapeHtml(app.location) || '-'}</td>
                <td>${formatDate(app.dateApplied)}</td>
                <td><span class="status-badge ${getStatusClass(app.status)}">${app.status}</span></td>
                <td>
                    <div class="action-btns">
                        <button class="btn btn-secondary btn-small" onclick="viewApplication('${app.id}')">View</button>
                        <button class="btn btn-secondary btn-small" onclick="editApplication('${app.id}')">Edit</button>
                        <button class="btn btn-danger btn-small" onclick="deleteApplication('${app.id}')">Delete</button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    updateStats();
}

// html escaping
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function openAddModal() {
    document.getElementById('modalTitle').textContent = 'Add Application';
    document.getElementById('applicationForm').reset();
    document.getElementById('appId').value = '';
    document.getElementById('dateApplied').value = new Date().toISOString().split('T')[0];
    document.getElementById('modal').classList.add('active');
}

function editApplication(id) {
    const apps = getApplications();
    const app = apps.find(a => a.id === id);
    if (!app) return;

    document.getElementById('modalTitle').textContent = 'Edit Application';
    document.getElementById('appId').value = app.id;
    document.getElementById('company').value = app.company;
    document.getElementById('role').value = app.role;
    document.getElementById('location').value = app.location || '';
    document.getElementById('dateApplied').value = app.dateApplied;
    document.getElementById('status').value = app.status;
    document.getElementById('jobLink').value = app.jobLink || '';
    document.getElementById('notes').value = app.notes || '';

    document.getElementById('modal').classList.add('active');
}

function closeModal() {
    document.getElementById('modal').classList.remove('active');
}

function viewApplication(id) {
    const apps = getApplications();
    const app = apps.find(a => a.id === id);
    if (!app) return;

    document.getElementById('viewModalTitle').textContent = app.company + ' - ' + app.role;

    document.getElementById('viewModalBody').innerHTML = `
        <div class="detail-row">
            <div class="label">Company</div>
            <div class="value">${escapeHtml(app.company)}</div>
        </div>
        <div class="detail-row">
            <div class="label">Role</div>
            <div class="value">${escapeHtml(app.role)}</div>
        </div>
        <div class="detail-row">
            <div class="label">Location</div>
            <div class="value">${escapeHtml(app.location) || '-'}</div>
        </div>
        <div class="detail-row">
            <div class="label">Date Applied</div>
            <div class="value">${formatDate(app.dateApplied)}</div>
        </div>
        <div class="detail-row">
            <div class="label">Status</div>
            <div class="value"><span class="status-badge ${getStatusClass(app.status)}">${app.status}</span></div>
        </div>
        <div class="detail-row">
            <div class="label">Job Posting</div>
            <div class="value">${app.jobLink ? `<a href="${escapeHtml(app.jobLink)}" target="_blank">${escapeHtml(app.jobLink)}</a>` : '-'}</div>
        </div>
        <div class="detail-row">
            <div class="label">Notes</div>
            <div class="value">${escapeHtml(app.notes) || '-'}</div>
        </div>
    `;

    document.getElementById('viewModal').classList.add('active');
}

function closeViewModal() {
    document.getElementById('viewModal').classList.remove('active');
}

function deleteApplication(id) {
    if (!confirm('Are you sure you want to delete this application?')) return;

    let apps = getApplications();
    apps = apps.filter(a => a.id !== id);
    saveApplications(apps);
    renderTable();
}

function handleFormSubmit(e) {
    e.preventDefault();

    const appId = document.getElementById('appId').value;
    const applicationData = {
        id: appId || generateId(),
        company: document.getElementById('company').value.trim(),
        role: document.getElementById('role').value.trim(),
        location: document.getElementById('location').value.trim(),
        dateApplied: document.getElementById('dateApplied').value,
        status: document.getElementById('status').value,
        jobLink: document.getElementById('jobLink').value.trim(),
        notes: document.getElementById('notes').value.trim()
    };

    let apps = getApplications();

    if (appId) {
        const index = apps.findIndex(a => a.id === appId);
        if (index !== -1) {
            apps[index] = applicationData;
        }
    } else {
        apps.push(applicationData);
    }

    saveApplications(apps);
    closeModal();
    renderTable();
}

function exportToCSV() {
    const apps = getApplications();
    if (apps.length === 0) {
        alert('No applications to export!');
        return;
    }

    const headers = ['Company', 'Role', 'Location', 'Date Applied', 'Status', 'Job Link', 'Notes'];
    const rows = apps.map(app => [
        app.company,
        app.role,
        app.location || '',
        app.dateApplied,
        app.status,
        app.jobLink || '',
        app.notes || ''
    ]);

    const csvContent = [headers, ...rows]
        .map(row => row.map(cell => `"${(cell || '').replace(/"/g, '""')}"`).join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `job_applications_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
}

function init() {
    document.getElementById('addBtn').addEventListener('click', openAddModal);
    document.getElementById('applicationForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);
    document.getElementById('closeViewModal').addEventListener('click', closeViewModal);

    document.getElementById('modal').addEventListener('click', (e) => {
        if (e.target.id === 'modal') closeModal();
    });
    document.getElementById('viewModal').addEventListener('click', (e) => {
        if (e.target.id === 'viewModal') closeViewModal();
    });

    document.getElementById('searchInput').addEventListener('input', renderTable);
    document.getElementById('filterStatus').addEventListener('change', renderTable);
    document.getElementById('sortBy').addEventListener('change', renderTable);
    document.getElementById('exportBtn').addEventListener('click', exportToCSV);

    renderTable();
}

document.addEventListener('DOMContentLoaded', init);
