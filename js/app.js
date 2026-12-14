/**
 * Book Shop Management System - Frontend Application
 * ===================================================
 * Uses the MySQL API for persistence.
 * All table names and column names match the ER diagram & MySQL schema exactly.
 */

// ===========================
// Schema Definition (matches MySQL & ER diagram exactly)
// ===========================
const SCHEMA = {
    Authors: {
        primaryKey: 'Author_ID',
        fields: [
            { name: 'Author_ID', type: 'number', label: 'Author ID', auto: true },
            { name: 'Author_Name', type: 'text', label: 'Author Name', required: true },
            { name: 'Country', type: 'text', label: 'Country' }
        ]
    },
    Categories: {
        primaryKey: 'Category_ID',
        fields: [
            { name: 'Category_ID', type: 'number', label: 'Category ID', auto: true },
            { name: 'Category_Name', type: 'text', label: 'Category Name', required: true }
        ]
    },
    Publishers: {
        primaryKey: 'Publisher_ID',
        fields: [
            { name: 'Publisher_ID', type: 'number', label: 'Publisher ID', auto: true },
            { name: 'Publisher_Name', type: 'text', label: 'Publisher Name', required: true },
            { name: 'Address', type: 'text', label: 'Address' }
        ]
    },
    Books: {
        primaryKey: 'Book_ID',
        fields: [
            { name: 'Book_ID', type: 'number', label: 'Book ID', auto: true },
            { name: 'ISBN', type: 'text', label: 'ISBN' },
            { name: 'Title', type: 'text', label: 'Title', required: true },
            { name: 'Author_ID', type: 'select', label: 'Author', reference: 'Authors', referenceKey: 'Author_ID', referenceLabel: 'Author_Name' },
            { name: 'Category_ID', type: 'select', label: 'Category', reference: 'Categories', referenceKey: 'Category_ID', referenceLabel: 'Category_Name' },
            { name: 'Publisher_ID', type: 'select', label: 'Publisher', reference: 'Publishers', referenceKey: 'Publisher_ID', referenceLabel: 'Publisher_Name' },
            { name: 'Price', type: 'number', label: 'Selling Price', required: true, step: '0.01' },
            { name: 'Cost_Price', type: 'number', label: 'Cost Price', step: '0.01' },
            { name: 'Stock_Qty', type: 'number', label: 'Stock Quantity' }
        ]
    },
    Suppliers: {
        primaryKey: 'Supplier_ID',
        fields: [
            { name: 'Supplier_ID', type: 'number', label: 'Supplier ID', auto: true },
            { name: 'Supplier_Name', type: 'text', label: 'Supplier Name', required: true },
            { name: 'Phone', type: 'text', label: 'Phone' },
            { name: 'Email', type: 'email', label: 'Email' },
            { name: 'Address', type: 'text', label: 'Address' }
        ]
    },
    Purchases: {
        primaryKey: 'Purchase_ID',
        fields: [
            { name: 'Purchase_ID', type: 'number', label: 'Purchase ID', auto: true },
            { name: 'Supplier_ID', type: 'select', label: 'Supplier', required: true, reference: 'Suppliers', referenceKey: 'Supplier_ID', referenceLabel: 'Supplier_Name' },
            { name: 'Purchase_Date', type: 'date', label: 'Purchase Date', required: true },
            { name: 'Total_Cost', type: 'number', label: 'Total Cost', required: true, step: '0.01' }
        ]
    },
    Purchase_Details: {
        primaryKey: 'Purchase_Detail_ID',
        fields: [
            { name: 'Purchase_Detail_ID', type: 'number', label: 'Purchase Detail ID', auto: true },
            { name: 'Purchase_ID', type: 'select', label: 'Purchase', required: true, reference: 'Purchases', referenceKey: 'Purchase_ID', referenceLabel: 'Purchase_ID' },
            { name: 'Book_ID', type: 'select', label: 'Book', required: true, reference: 'Books', referenceKey: 'Book_ID', referenceLabel: 'Title' },
            { name: 'Quantity', type: 'number', label: 'Quantity', required: true },
            { name: 'Cost_Price', type: 'number', label: 'Cost Price', required: true, step: '0.01' }
        ]
    },
    Customers: {
        primaryKey: 'Customer_ID',
        fields: [
            { name: 'Customer_ID', type: 'number', label: 'Customer ID', auto: true },
            { name: 'Customer_Name', type: 'text', label: 'Customer Name', required: true },
            { name: 'Email', type: 'email', label: 'Email' },
            { name: 'Phone', type: 'text', label: 'Phone' },
            { name: 'Address', type: 'text', label: 'Address' }
        ]
    },
    Employees: {
        primaryKey: 'Employee_ID',
        fields: [
            { name: 'Employee_ID', type: 'number', label: 'Employee ID', auto: true },
            { name: 'Employee_Name', type: 'text', label: 'Employee Name', required: true },
            { name: 'Phone', type: 'text', label: 'Phone' },
            { name: 'Salary', type: 'number', label: 'Salary', step: '0.01' }
        ]
    },
    Sales: {
        primaryKey: 'Sale_ID',
        fields: [
            { name: 'Sale_ID', type: 'number', label: 'Sale ID', auto: true },
            { name: 'Customer_ID', type: 'select', label: 'Customer', reference: 'Customers', referenceKey: 'Customer_ID', referenceLabel: 'Customer_Name' },
            { name: 'Employee_ID', type: 'select', label: 'Employee', reference: 'Employees', referenceKey: 'Employee_ID', referenceLabel: 'Employee_Name' },
            { name: 'Sale_Date', type: 'date', label: 'Sale Date', required: true },
            { name: 'Total_Amount', type: 'number', label: 'Total Amount', required: true, step: '0.01' }
        ]
    },
    Sales_Details: {
        primaryKey: 'Detail_ID',
        fields: [
            { name: 'Detail_ID', type: 'number', label: 'Detail ID', auto: true },
            { name: 'Sale_ID', type: 'select', label: 'Sale', required: true, reference: 'Sales', referenceKey: 'Sale_ID', referenceLabel: 'Sale_ID' },
            { name: 'Book_ID', type: 'select', label: 'Book', required: true, reference: 'Books', referenceKey: 'Book_ID', referenceLabel: 'Title' },
            { name: 'Quantity', type: 'number', label: 'Quantity', required: true },
            { name: 'Price', type: 'number', label: 'Price', required: true, step: '0.01' },
            { name: 'Subtotal', type: 'number', label: 'Subtotal', required: true, step: '0.01' }
        ]
    },
    Payments: {
        primaryKey: 'Payment_ID',
        fields: [
            { name: 'Payment_ID', type: 'number', label: 'Payment ID', auto: true },
            { name: 'Sale_ID', type: 'select', label: 'Sale', required: true, reference: 'Sales', referenceKey: 'Sale_ID', referenceLabel: 'Sale_ID' },
            { name: 'Payment_Date', type: 'date', label: 'Payment Date', required: true },
            { name: 'Amount', type: 'number', label: 'Amount', required: true, step: '0.01' },
            { name: 'Payment_Method', type: 'select', label: 'Payment Method', required: true,
              options: ['Cash', 'Credit Card', 'Debit Card', 'UPI', 'Net Banking', 'Cheque'] },
            { name: 'Payment_Status', type: 'select', label: 'Payment Status', required: true,
              options: ['Completed', 'Pending', 'Failed', 'Refunded'] }
        ]
    }
};

// ===========================
// Data Store (MySQL API)
// ===========================
class DataStore {
    static records = {};

    static getAll(tableName) {
        return this.records[tableName] || [];
    }

    static async request(tableName, options = {}) {
        const response = await fetch(`/api/${encodeURIComponent(tableName)}${options.id !== undefined ? `/${encodeURIComponent(options.id)}` : ''}`, {
            method: options.method || 'GET',
            headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
            body: options.body ? JSON.stringify(options.body) : undefined
        });

        if (response.status === 401) {
            showLoginOverlay();
            throw new Error('Please sign in to continue.');
        }

        if (!response.ok) {
            const result = await response.json().catch(() => ({}));
            throw new Error(result.error || `Request failed (${response.status}).`);
        }

        return response.status === 204 ? null : response.json();
    }

    static async loadAll() {
        const loaded = await Promise.all(Object.keys(SCHEMA).map(async tableName => [
            tableName,
            await this.request(tableName)
        ]));
        this.records = Object.fromEntries(loaded);
    }

    static async add(tableName, record) {
        const created = await this.request(tableName, { method: 'POST', body: record });
        this.records[tableName] = [...this.getAll(tableName), created];
    }

    static async update(tableName, id, updatedRecord) {
        const pk = SCHEMA[tableName].primaryKey;
        const updated = await this.request(tableName, { method: 'PUT', id, body: updatedRecord });
        this.records[tableName] = this.getAll(tableName).map(record =>
            String(record[pk]) === String(id) ? updated : record
        );
    }

    static async delete(tableName, id) {
        const pk = SCHEMA[tableName].primaryKey;
        await this.request(tableName, { method: 'DELETE', id });
        this.records[tableName] = this.getAll(tableName).filter(record =>
            String(record[pk]) !== String(id)
        );
    }

    static findById(tableName, id) {
        const pk = SCHEMA[tableName].primaryKey;
        return this.getAll(tableName).find(record => String(record[pk]) === String(id));
    }
}

window.DataStore = DataStore;

// ===========================
// Application State
// ===========================
let currentSection = 'dashboard';
let currentModal = { table: null, editId: null };

// ===========================
// Authentication
// ===========================
function showLoginOverlay(message = '') {
    const overlay = document.getElementById('loginOverlay');
    const errorEl = document.getElementById('loginError');
    if (errorEl) {
        if (message) {
            errorEl.textContent = message;
            errorEl.classList.remove('hidden');
        } else {
            errorEl.textContent = '';
            errorEl.classList.add('hidden');
        }
    }
    if (overlay) {
        overlay.classList.remove('hidden');
        const userInput = document.getElementById('loginUsername');
        if (userInput && document.getElementById('introOverlay')?.classList.contains('hidden')) {
            userInput.focus();
        }
    }
}

function hideLoginOverlay() {
    const overlay = document.getElementById('loginOverlay');
    if (overlay) overlay.classList.add('hidden');
}

async function checkSession() {
    const res = await fetch('/api/session');
    if (!res.ok) return { authenticated: false };
    return res.json();
}

function setupAuth() {
    const form = document.getElementById('loginForm');
    const logoutBtn = document.getElementById('logoutBtn');

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const usernameInput = document.getElementById('loginUsername');
            const passwordInput = document.getElementById('loginPassword');
            const submitBtn = document.getElementById('loginSubmitBtn');
            const username = usernameInput.value.trim();
            const password = passwordInput.value;

            if (!username || !password) {
                showLoginOverlay('Please enter both username and password.');
                return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = 'Signing in…';

            try {
                const res = await fetch('/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    showLoginOverlay(data.error || 'Invalid username or password.');
                    passwordInput.value = '';
                    passwordInput.focus();
                    return;
                }

                hideLoginOverlay();
                passwordInput.value = '';
                await DataStore.loadAll();
                showSection('dashboard');
                showToast(`Signed in as ${data.username}`, 'success');
            } catch (error) {
                showLoginOverlay(`Sign in failed: ${error.message}`);
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Sign In';
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            try {
                await fetch('/api/logout', { method: 'POST' });
            } catch (_) {
                // Ignore network failure during logout
            }
            DataStore.records = {};
            closeModal();
            closeDeleteModal();
            showLoginOverlay();
            showToast('Signed out', 'info');
        });
    }
}

// ===========================
// Initialization
// ===========================
document.addEventListener('DOMContentLoaded', async () => {
    setupNavigation();
    setupSidebarToggle();
    setupSearch();
    setupAuth();
    try {
        const session = await checkSession();
        if (!session.authenticated) {
            showLoginOverlay();
            return;
        }
        hideLoginOverlay();
        await DataStore.loadAll();
        showSection('dashboard');
    } catch (error) {
        showLoginOverlay();
        showToast(`Could not load book shop data: ${error.message}`, 'error');
    }
});

// ===========================
// Navigation
// ===========================
function setupNavigation() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            showSection(section);

            if (window.innerWidth <= 768) {
                document.getElementById('sidebar').classList.remove('mobile-open');
            }
        });
    });
}

function showSection(sectionName) {
    currentSection = sectionName;
    window.scrollTo(0, 0);

    document.querySelectorAll('.content-section').forEach(s => s.classList.add('hidden'));

    const target = document.getElementById(`section-${sectionName}`);
    if (target) {
        target.classList.remove('hidden');
    }

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.dataset.section === sectionName);
    });

    const titles = {
        dashboard: 'Dashboard',
        reports: 'Reports',
        Books: '📖 Books',
        Authors: '✍️ Authors',
        Categories: '🏷️ Categories',
        Publishers: '🏢 Publishers',
        Suppliers: '🚚 Suppliers',
        Purchases: '📦 Purchases',
        Purchase_Details: '📋 Purchase Details',
        Customers: '👥 Customers',
        Employees: '👨‍💼 Employees',
        Sales: '💰 Sales',
        Sales_Details: '🧾 Sales Details',
        Payments: '💳 Payments'
    };
    document.getElementById('pageTitle').textContent = titles[sectionName] || sectionName;

    if (sectionName === 'dashboard') {
        renderDashboard();
    } else if (sectionName === 'reports') {
        populateReportFilters();
    } else {
        renderTable(sectionName);
    }
}

// ===========================
// Sidebar Toggle
// ===========================
function setupSidebarToggle() {
    document.getElementById('sidebarToggle').addEventListener('click', () => {
        const sidebar = document.getElementById('sidebar');
        const main = document.getElementById('mainContent');

        if (window.innerWidth <= 768) {
            sidebar.classList.toggle('mobile-open');
        } else {
            sidebar.classList.toggle('collapsed');
            main.classList.toggle('expanded');
        }
    });
}

// ===========================
// Search
// ===========================
function setupSearch() {
    document.getElementById('globalSearch').addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        if (currentSection !== 'dashboard' && SCHEMA[currentSection]) {
            renderTable(currentSection, query);
        }
    });
}

// ===========================
// Dashboard Rendering
// ===========================
function renderDashboard() {
    document.getElementById('stat-books').textContent = DataStore.getAll('Books').length;
    document.getElementById('stat-authors').textContent = DataStore.getAll('Authors').length;
    document.getElementById('stat-customers').textContent = DataStore.getAll('Customers').length;
    document.getElementById('stat-sales').textContent = DataStore.getAll('Sales').length;
    document.getElementById('stat-employees').textContent = DataStore.getAll('Employees').length;
    document.getElementById('stat-suppliers').textContent = DataStore.getAll('Suppliers').length;

    // Recent Books
    const recentBooks = DataStore.getAll('Books').slice(-5).reverse();
    document.getElementById('recent-books').innerHTML = recentBooks.length
        ? recentBooks.map(b => `
            <div class="recent-item">
                <span class="recent-item-title">${escapeHtml(b.Title)}</span>
                <span class="recent-item-meta">₹${Number(b.Price).toFixed(2)}</span>
            </div>
        `).join('')
        : '<div class="recent-item"><span class="recent-item-title" style="color:var(--text-muted)">No books yet</span></div>';

    // Recent Sales
    const recentSales = DataStore.getAll('Sales').slice(-5).reverse();
    document.getElementById('recent-sales').innerHTML = recentSales.length
        ? recentSales.map(s => `
            <div class="recent-item">
                <span class="recent-item-title">Sale #${s.Sale_ID}</span>
                <span class="recent-item-meta">${s.Sale_Date} — ₹${Number(s.Total_Amount).toFixed(2)}</span>
            </div>
        `).join('')
        : '<div class="recent-item"><span class="recent-item-title" style="color:var(--text-muted)">No sales yet</span></div>';

    // Recent Purchases
    const recentPurchases = DataStore.getAll('Purchases').slice(-5).reverse();
    document.getElementById('recent-purchases').innerHTML = recentPurchases.length
        ? recentPurchases.map(p => `
            <div class="recent-item">
                <span class="recent-item-title">Purchase #${p.Purchase_ID}</span>
                <span class="recent-item-meta">${p.Purchase_Date} — ₹${Number(p.Total_Cost).toFixed(2)}</span>
            </div>
        `).join('')
        : '<div class="recent-item"><span class="recent-item-title" style="color:var(--text-muted)">No purchases yet</span></div>';

    // Recent Payments
    const recentPayments = DataStore.getAll('Payments').slice(-5).reverse();
    document.getElementById('recent-payments').innerHTML = recentPayments.length
        ? recentPayments.map(p => {
            const statusClass = p.Payment_Status === 'Completed' ? 'badge-success'
                : p.Payment_Status === 'Pending' ? 'badge-warning'
                : p.Payment_Status === 'Failed' ? 'badge-danger' : 'badge-info';
            return `
                <div class="recent-item">
                    <span class="recent-item-title">₹${Number(p.Amount).toFixed(2)} via ${escapeHtml(p.Payment_Method || 'N/A')}</span>
                    <span class="badge ${statusClass}">${escapeHtml(p.Payment_Status || 'Unknown')}</span>
                </div>
            `;
        }).join('')
        : '<div class="recent-item"><span class="recent-item-title" style="color:var(--text-muted)">No payments yet</span></div>';
}

// ===========================
// Table Rendering
// ===========================
function renderTable(tableName, searchQuery = '') {
    const table = document.getElementById(`table-${tableName}`);
    if (!table) return;

    const tbody = table.querySelector('tbody');
    let records = DataStore.getAll(tableName);
    const schema = SCHEMA[tableName];

    if (searchQuery) {
        records = records.filter(record =>
            schema.fields.some(field =>
                String(record[field.name]).toLowerCase().includes(searchQuery)
            )
        );
    }

    if (records.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="${schema.fields.length + 1}">
                    <div class="empty-state">
                        <div class="empty-state-icon">📭</div>
                        <div class="empty-state-text">${searchQuery ? 'No matching records found' : 'No records yet'}</div>
                        <div class="empty-state-sub">${searchQuery ? 'Try a different search term' : 'Click the button above to add one'}</div>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = records.map(record => {
        const cells = schema.fields.map(field => {
            const value = record[field.name];

            if (field.name === 'Payment_Status') {
                const statusClass = value === 'Completed' ? 'badge-success'
                    : value === 'Pending' ? 'badge-warning'
                    : value === 'Failed' ? 'badge-danger' : 'badge-info';
                return `<td><span class="badge ${statusClass}">${escapeHtml(String(value ?? ''))}</span></td>`;
            }

            if (field.type === 'number' && field.step === '0.01') {
                return `<td>₹${Number(value || 0).toFixed(2)}</td>`;
            }

            if (field.name === 'Salary') {
                return `<td>₹${Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>`;
            }

            return `<td>${escapeHtml(String(value ?? ''))}</td>`;
        }).join('');

        const pkValue = record[schema.primaryKey];
        return `
            <tr>
                ${cells}
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon edit" title="Edit" onclick="editRecord('${tableName}', ${pkValue})">✏️</button>
                        <button class="btn-icon delete" title="Delete" onclick="confirmDelete('${tableName}', ${pkValue})">🗑️</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// ===========================
// Modal - Create / Edit
// ===========================
function openModal(tableName, editId = null) {
    currentModal = { table: tableName, editId };
    const schema = SCHEMA[tableName];
    const record = editId ? DataStore.findById(tableName, editId) : null;

    const isEdit = !!record;
    document.getElementById('modalTitle').textContent = isEdit
        ? `Edit ${tableName.replace(/_/g, ' ')} Record`
        : `Add ${tableName.replace(/_/g, ' ')} Record`;

    const form = document.getElementById('modalForm');
    form.innerHTML = schema.fields.map(field => {
        const value = record ? (record[field.name] ?? '') : '';
        const isAutoField = field.auto && !isEdit;
        const isIdField = field.name === schema.primaryKey;

        if (field.type === 'select') {
            const options = field.reference
                ? DataStore.getAll(field.reference).map(option => ({
                    value: option[field.referenceKey],
                    label: option[field.referenceLabel]
                }))
                : field.options.map(option => ({ value: option, label: option }));
            return `
                <div class="form-group">
                    <label for="field-${field.name}">${field.label}</label>
                    <select id="field-${field.name}" name="${field.name}" ${field.required ? 'required' : ''}>
                        <option value="">Select ${field.label}</option>
                        ${options.map(option =>
                            `<option value="${escapeHtml(String(option.value))}" ${String(value) === String(option.value) ? 'selected' : ''}>${escapeHtml(String(option.label))}</option>`
                        ).join('')}
                    </select>
                </div>
            `;
        }

        return `
            <div class="form-group">
                <label for="field-${field.name}">${field.label}</label>
                <input
                    type="${field.type === 'number' ? 'number' : field.type}"
                    id="field-${field.name}"
                    name="${field.name}"
                    value="${isAutoField ? '' : escapeHtml(String(value))}"
                    ${field.required ? 'required' : ''}
                    ${field.step ? `step="${field.step}"` : ''}
                    ${isAutoField ? 'readonly class="readonly"' : ''}
                    ${isIdField && isEdit ? 'readonly class="readonly"' : ''}
                    placeholder="${isAutoField ? 'Generated by database' : `Enter ${field.label}`}"
                />
            </div>
        `;
    }).join('');

    document.getElementById('modalOverlay').classList.add('active');
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
    currentModal = { table: null, editId: null };
}

async function saveRecord() {
    const { table, editId } = currentModal;
    if (!table) return;

    const schema = SCHEMA[table];
    const record = {};
    let isValid = true;

    schema.fields.forEach(field => {
        const input = document.getElementById(`field-${field.name}`);
        if (!input) return;

        let value = input.value.trim();

        if (field.auto && !editId) {
            return;
        }

        if (field.name === schema.primaryKey && editId) {
            value = editId;
        }

        if (field.required && !value && !field.auto) {
            input.style.borderColor = 'var(--danger)';
            isValid = false;
        } else {
            input.style.borderColor = '';
        }

        if (field.type === 'number') {
            value = value === '' && !field.required ? null : Number(value);
        } else if (value === '' && !field.required) {
            value = null;
        }

        record[field.name] = value;
    });

    if (!isValid) {
        showToast('Please fill in all required fields', 'error');
        return;
    }

    try {
        if (editId) {
            delete record[schema.primaryKey];
            await DataStore.update(table, editId, record);
            showToast('Record updated successfully!', 'success');
        } else {
            await DataStore.add(table, record);
            showToast('Record added successfully!', 'success');
        }
    } catch (error) {
        showToast(`Could not save record: ${error.message}`, 'error');
        return;
    }

    closeModal();
    renderTable(table);

    if (currentSection === 'dashboard') {
        renderDashboard();
    }
}

function editRecord(tableName, id) {
    openModal(tableName, id);
}

// ===========================
// Delete Confirmation
// ===========================
let pendingDelete = { table: null, id: null };

function confirmDelete(tableName, id) {
    pendingDelete = { table: tableName, id };
    document.getElementById('deleteOverlay').classList.add('active');

    document.getElementById('confirmDeleteBtn').onclick = async () => {
        const { table, id } = pendingDelete;
        try {
            await DataStore.delete(table, id);
            showToast('Record deleted successfully!', 'success');
            closeDeleteModal();
            renderTable(table);

            if (currentSection === 'dashboard') {
                renderDashboard();
            }
        } catch (error) {
            showToast(`Could not delete record: ${error.message}`, 'error');
        }
    };
}

function closeDeleteModal() {
    document.getElementById('deleteOverlay').classList.remove('active');
    pendingDelete = { table: null, id: null };
}

// ===========================
// Toast Notifications
// ===========================
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${icons[type] || ''}</span> ${escapeHtml(message)}`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// ===========================
// Utility
// ===========================
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
        closeDeleteModal();
    }
});

document.getElementById('modalOverlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
});
document.getElementById('deleteOverlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeDeleteModal();
});

// ===========================
// Reports
// ===========================
const MONTH_NAMES = ['','January','February','March','April','May','June','July','August','September','October','November','December'];

function populateReportFilters() {
    const now = new Date();
    ['report-revenue-year', 'report-year', 'report-visit-year'].forEach(id => {
        const yearInput = document.getElementById(id);
        if (yearInput && !yearInput.value) yearInput.value = now.getFullYear();
    });
    const monthInput = document.getElementById('report-month');
    if (monthInput && !monthInput.dataset.initialized) {
        monthInput.value = String(now.getMonth() + 1);
        monthInput.dataset.initialized = 'true';
    }
    const period = document.getElementById('reports-period');
    if (period) period.textContent = 'Updated ' + now.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    const bookSel = document.getElementById('report-book-filter');
    const custSel = document.getElementById('report-customer');
    if (bookSel) {
        bookSel.innerHTML = '<option value="">All Books</option>' +
            DataStore.getAll('Books').map(b => '<option value="' + b.Book_ID + '">' + escapeHtml(b.Title) + '</option>').join('');
    }
    if (custSel) {
        custSel.innerHTML = '<option value="">Select Customer</option>' +
            DataStore.getAll('Customers').map(c => '<option value="' + c.Customer_ID + '">' + escapeHtml(c.Customer_Name) + '</option>').join('');
    }
    loadKPIs();
}

async function loadKPIs() {
    try {
        const res = await fetch('/api/reports/kpi');
        const d = await res.json();
        document.getElementById('kpi-total-revenue').textContent = '\u20b9' + Number(d.total_revenue).toLocaleString('en-IN', {minimumFractionDigits:2});
        document.getElementById('kpi-total-sales').textContent = d.total_sales;
        document.getElementById('kpi-books-sold').textContent = d.books_sold;
        document.getElementById('kpi-unique-customers').textContent = d.unique_customers;
        const averageSale = Number(d.total_sales) ? Number(d.total_revenue) / Number(d.total_sales) : 0;
        document.getElementById('kpi-average-sale').textContent = '\u20b9' + averageSale.toLocaleString('en-IN', { maximumFractionDigits: 2 });
        const revenueYear = document.getElementById('report-revenue-year');
        if (revenueYear) revenueYear.value = d.latest_sale_year || new Date().getFullYear();
        loadRevenueReport();
    } catch (_) {
        loadRevenueReport();
    }
}

async function loadRevenueReport() {
    const year = document.getElementById('report-revenue-year').value;
    const mode = document.getElementById('report-revenue-mode').value;
    const tbody = document.querySelector('#table-revenue tbody');
    const summary = document.getElementById('revenue-summary');
    tbody.innerHTML = '<tr><td colspan="3" class="report-placeholder">Loading...</td></tr>';
    summary.textContent = '';
    try {
        const params = new URLSearchParams({ mode });
        if (mode === 'monthly') params.set('year', year);
        const response = await fetch('/api/reports/revenue?' + params);
        const rows = await response.json();
        if (!response.ok) throw new Error(rows.error || 'Could not load revenue report.');
        if (!rows.length) { tbody.innerHTML = '<tr><td colspan="3" class="report-placeholder">No data found</td></tr>'; return; }
        tbody.innerHTML = rows.map(r => {
            const period = mode === 'monthly' ? (MONTH_NAMES[r.month] + ' ' + r.year) : r.year;
            return '<tr><td>' + period + '</td><td>' + r.total_sales + '</td><td>\u20b9' + Number(r.total_revenue).toFixed(2) + '</td></tr>';
        }).join('');
        const total = rows.reduce((s, r) => s + Number(r.total_revenue), 0);
        summary.innerHTML = 'Grand Total: <strong>\u20b9' + total.toFixed(2) + '</strong>';
    } catch (e) { tbody.innerHTML = '<tr><td colspan="3" style="color:var(--danger)">' + escapeHtml(e.message) + '</td></tr>'; }
}

async function loadMonthlySales() {
    const year = document.getElementById('report-year').value;
    const month = document.getElementById('report-month').value;
    const bookId = document.getElementById('report-book-filter').value;
    const tbody = document.querySelector('#table-monthly-sales tbody');
    tbody.innerHTML = '<tr><td colspan="3" class="report-placeholder">Loading...</td></tr>';
    try {
        const params = new URLSearchParams({ year, month });
        if (bookId) params.set('book_id', bookId);
        const rows = await fetch('/api/reports/monthly-sales?' + params).then(r => r.json());
        if (!rows.length) { tbody.innerHTML = '<tr><td colspan="3" class="report-placeholder">No sales found</td></tr>'; return; }
        tbody.innerHTML = rows.map(r =>
            '<tr><td>' + escapeHtml(r.title) + '</td><td>' + r.total_qty + '</td><td>\u20b9' + Number(r.total_revenue).toFixed(2) + '</td></tr>'
        ).join('');
    } catch (e) { tbody.innerHTML = '<tr><td colspan="3" style="color:var(--danger)">' + escapeHtml(e.message) + '</td></tr>'; }
}

async function loadBookPopularity() {
    const tbody = document.querySelector('#table-book-popularity tbody');
    tbody.innerHTML = '<tr><td colspan="4" class="report-placeholder">Loading...</td></tr>';
    try {
        const rows = await fetch('/api/reports/book-popularity').then(r => r.json());
        if (!rows.length) { tbody.innerHTML = '<tr><td colspan="4" class="report-placeholder">No data</td></tr>'; return; }
        const max = Number(rows[0].total_sold);
        tbody.innerHTML = rows.map((r, i) => {
            const rank = i === 0 ? '\ud83e\udd47' : i === 1 ? '\ud83e\udd48' : i === 2 ? '\ud83e\udd49' : (i + 1);
            const pct = max > 0 ? Math.round((Number(r.total_sold) / max) * 100) : 0;
            const badge = i === 0 ? '<span class="badge badge-success">Best Seller</span>'
                        : i === rows.length - 1 ? '<span class="badge badge-danger">Least Sold</span>' : '';
            return '<tr><td>' + rank + '</td><td>' + escapeHtml(r.title) + '</td><td>' + r.total_sold + '</td><td>' + badge + '</td></tr>';
        }).join('');
    } catch (e) { tbody.innerHTML = '<tr><td colspan="4" style="color:var(--danger)">' + escapeHtml(e.message) + '</td></tr>'; }
}

async function loadCustomerVisits() {
    const customerId = document.getElementById('report-customer').value;
    const year = document.getElementById('report-visit-year').value;
    const month = document.getElementById('report-visit-month').value;
    const resultEl = document.getElementById('customer-visits-result');
    if (!customerId) { resultEl.innerHTML = '<div class="report-placeholder">Please select a customer.</div>'; return; }
    resultEl.innerHTML = '<div class="report-placeholder">Loading...</div>';
    try {
        const params = new URLSearchParams({ customer_id: customerId, year });
        if (month) params.set('month', month);
        const rows = await fetch('/api/reports/customer-visits?' + params).then(r => r.json());
        if (!rows.length) { resultEl.innerHTML = '<div class="report-placeholder">No visits found for the selected period.</div>'; return; }
        const r = rows[0];
        const period = month ? (MONTH_NAMES[Number(month)] + ' ' + year) : year;
        resultEl.innerHTML =
            '<div class="report-visit-box">' +
            '<div class="report-visit-name">' + escapeHtml(r.customer_name) + '</div>' +
            '<div class="report-visit-count">' + r.visits + '</div>' +
            '<div class="report-visit-label">visit(s) in ' + period + '</div>' +
            '</div>';
    } catch (e) { resultEl.innerHTML = '<div style="color:var(--danger)">' + escapeHtml(e.message) + '</div>'; }
}

async function loadTopCustomers() {
    const tbody = document.querySelector('#table-top-customers tbody');
    tbody.innerHTML = '<tr><td colspan="4" class="report-placeholder">Loading...</td></tr>';
    try {
        const rows = await fetch('/api/reports/top-customers').then(r => r.json());
        if (!rows.length) { tbody.innerHTML = '<tr><td colspan="4" class="report-placeholder">No data</td></tr>'; return; }
        tbody.innerHTML = rows.map((r, i) => {
            const rank = i === 0 ? '\ud83e\udd47' : i === 1 ? '\ud83e\udd48' : i === 2 ? '\ud83e\udd49' : (i + 1);
            return '<tr><td>' + rank + '</td><td>' + escapeHtml(r.customer_name) + '</td><td>' + r.total_orders + '</td><td>\u20b9' + Number(r.total_spent).toFixed(2) + '</td></tr>';
        }).join('');
    } catch (e) { tbody.innerHTML = '<tr><td colspan="4" style="color:var(--danger)">' + escapeHtml(e.message) + '</td></tr>'; }
}

async function loadPaymentMethods() {
    const tbody = document.querySelector('#table-payment-methods tbody');
    tbody.innerHTML = '<tr><td colspan="4" class="report-placeholder">Loading...</td></tr>';
    try {
        const rows = await fetch('/api/reports/payment-methods').then(r => r.json());
        if (!rows.length) { tbody.innerHTML = '<tr><td colspan="4" class="report-placeholder">No data</td></tr>'; return; }
        const total = rows.reduce((s, r) => s + Number(r.total_amount), 0);
        tbody.innerHTML = rows.map(r => {
            const share = total > 0 ? ((Number(r.total_amount) / total) * 100).toFixed(1) : 0;
            return '<tr><td>' + escapeHtml(r.payment_method || 'N/A') + '</td><td>' + r.transactions + '</td><td>\u20b9' + Number(r.total_amount).toFixed(2) + '</td><td>' + share + '%</td></tr>';
        }).join('');
    } catch (e) { tbody.innerHTML = '<tr><td colspan="4" style="color:var(--danger)">' + escapeHtml(e.message) + '</td></tr>'; }
}

async function loadInventoryReport() {
    const tbody = document.querySelector('#table-inventory tbody');
    const summary = document.getElementById('inventory-summary');
    tbody.innerHTML = '<tr><td colspan="4" class="report-placeholder">Loading...</td></tr>';
    summary.textContent = '';
    try {
        const response = await fetch('/api/reports/inventory');
        const rows = await response.json();
        if (!response.ok) throw new Error(rows.error || 'Could not load inventory report.');
        if (!rows.length) {
            tbody.innerHTML = '<tr><td colspan="4" class="report-placeholder">No books found</td></tr>';
            return;
        }
        const totalUnits = rows.reduce((sum, row) => sum + Number(row.stock_quantity || 0), 0);
        const stockValue = rows.reduce((sum, row) => sum + Number(row.stock_cost_value || 0), 0);
        const lowStock = rows.filter(row => Number(row.stock_quantity || 0) <= 5).length;
        summary.innerHTML = '<span>' + totalUnits.toLocaleString('en-IN') + ' units in stock</span>' +
            '<span>Cost value: <strong>\u20b9' + stockValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</strong></span>' +
            '<span>' + lowStock + ' low or out of stock (5 or fewer)</span>';
        tbody.innerHTML = rows.map(row => {
            const qty = Number(row.stock_quantity || 0);
            const status = qty === 0 ? '<span class="badge badge-danger">Out of stock</span>'
                : qty <= 5 ? '<span class="badge badge-warning">Low stock</span>'
                : '<span class="badge badge-success">In stock</span>';
            return '<tr><td>' + escapeHtml(row.title) + '</td><td>' + qty + '</td><td>\u20b9' +
                Number(row.stock_cost_value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</td><td>' + status + '</td></tr>';
        }).join('');
    } catch (e) {
        tbody.innerHTML = '<tr><td colspan="4" style="color:var(--danger)">' + escapeHtml(e.message) + '</td></tr>';
    }
}

async function loadSupplierPurchasesReport() {
    const tbody = document.querySelector('#table-supplier-purchases tbody');
    tbody.innerHTML = '<tr><td colspan="5" class="report-placeholder">Loading...</td></tr>';
    try {
        const response = await fetch('/api/reports/supplier-purchases');
        const rows = await response.json();
        if (!response.ok) throw new Error(rows.error || 'Could not load supplier purchase report.');
        const suppliersWithPurchases = rows.filter(row => Number(row.purchase_count) > 0);
        if (!suppliersWithPurchases.length) {
            tbody.innerHTML = '<tr><td colspan="5" class="report-placeholder">No supplier purchases found</td></tr>';
            return;
        }
        tbody.innerHTML = suppliersWithPurchases.map(row => '<tr><td>' + escapeHtml(row.supplier_name) + '</td><td>' +
            Number(row.purchase_count) + '</td><td>' + Number(row.books_purchased).toLocaleString('en-IN') + '</td><td>\u20b9' +
            Number(row.total_spent || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</td><td>' +
            escapeHtml(row.last_purchase_date || '\u2014') + '</td></tr>').join('');
    } catch (e) {
        tbody.innerHTML = '<tr><td colspan="5" style="color:var(--danger)">' + escapeHtml(e.message) + '</td></tr>';
    }
}
