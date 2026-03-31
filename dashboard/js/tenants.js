/**
 * TMS Tenant List JavaScript
 * Handles search, filtering, sorting, and interactions
 */

document.addEventListener('DOMContentLoaded', function() {
    initSearch();
    initFilters();
    initSelectAll();
    initSorting();
    initPagination();
    initActions();
    initRowClickNavigation();
});

/**
 * Search functionality
 */
function initSearch() {
    const searchInput = document.getElementById('tenantSearch');

    if (searchInput) {
        let debounceTimer;

        searchInput.addEventListener('input', function(e) {
            clearTimeout(debounceTimer);

            debounceTimer = setTimeout(() => {
                const query = e.target.value.trim().toLowerCase();
                filterTable(query);
            }, 300);
        });
    }
}

function filterTable(query) {
    const rows = document.querySelectorAll('.data-table tbody tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        if (query === '' || text.includes(query)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });

    updateResultsCount();
}

function updateResultsCount() {
    const visibleRows = document.querySelectorAll('.data-table tbody tr:not([style*="display: none"])');
    const totalRows = document.querySelectorAll('.data-table tbody tr');
    const paginationInfo = document.querySelector('.pagination-info');

    if (paginationInfo) {
        paginationInfo.innerHTML = `Showing <strong>1-${visibleRows.length}</strong> of <strong>${totalRows.length}</strong> tenants`;
    }
}

/**
 * Filter dropdowns
 */
function initFilters() {
    const propertyFilter = document.getElementById('propertyFilter');
    const statusFilter = document.getElementById('statusFilter');
    const paymentFilter = document.getElementById('paymentFilter');

    [propertyFilter, statusFilter, paymentFilter].forEach(filter => {
        if (filter) {
            filter.addEventListener('change', applyFilters);
        }
    });
}

function applyFilters() {
    const propertyValue = document.getElementById('propertyFilter')?.value.toLowerCase() || '';
    const statusValue = document.getElementById('statusFilter')?.value.toLowerCase() || '';
    const paymentValue = document.getElementById('paymentFilter')?.value.toLowerCase() || '';

    const rows = document.querySelectorAll('.data-table tbody tr');

    rows.forEach(row => {
        const propertyCell = row.querySelector('.property-info .property-name')?.textContent.toLowerCase() || '';
        const statusCell = row.querySelector('.status-badge.status-active, .status-badge.status-pending, .status-badge.status-inactive')?.textContent.toLowerCase() || '';
        const paymentCell = row.querySelector('.status-badge.status-paid, .status-badge.status-pending, .status-badge.status-overdue')?.textContent.toLowerCase() || '';

        let show = true;

        if (propertyValue && !propertyCell.includes(propertyValue.replace('-', ' '))) {
            show = false;
        }

        if (statusValue && !statusCell.includes(statusValue)) {
            show = false;
        }

        if (paymentValue && !paymentCell.includes(paymentValue)) {
            show = false;
        }

        row.style.display = show ? '' : 'none';
    });

    updateResultsCount();
}

/**
 * Select all checkbox
 */
function initSelectAll() {
    const selectAllCheckbox = document.getElementById('selectAll');
    const rowCheckboxes = document.querySelectorAll('.data-table tbody .checkbox-wrapper input');

    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', function() {
            rowCheckboxes.forEach(checkbox => {
                checkbox.checked = this.checked;
            });
            updateBulkActions();
        });
    }

    rowCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const allChecked = Array.from(rowCheckboxes).every(cb => cb.checked);
            const someChecked = Array.from(rowCheckboxes).some(cb => cb.checked);

            if (selectAllCheckbox) {
                selectAllCheckbox.checked = allChecked;
                selectAllCheckbox.indeterminate = someChecked && !allChecked;
            }

            updateBulkActions();
        });
    });
}

function updateBulkActions() {
    const checkedBoxes = document.querySelectorAll('.data-table tbody .checkbox-wrapper input:checked');
    // Could show/hide bulk action buttons based on selection
    console.log(`${checkedBoxes.length} tenant(s) selected`);
}

/**
 * Sorting functionality
 */
function initSorting() {
    const sortButtons = document.querySelectorAll('.th-sort');

    sortButtons.forEach((button, index) => {
        button.addEventListener('click', function() {
            const table = document.querySelector('.data-table');
            const tbody = table.querySelector('tbody');
            const rows = Array.from(tbody.querySelectorAll('tr'));

            // Get current sort direction
            const isAsc = this.classList.contains('sort-asc');

            // Remove sort classes from all buttons
            sortButtons.forEach(btn => {
                btn.classList.remove('sort-asc', 'sort-desc');
            });

            // Add sort class to clicked button
            this.classList.add(isAsc ? 'sort-desc' : 'sort-asc');

            // Sort rows
            const columnIndex = index + 1; // +1 because of checkbox column
            rows.sort((a, b) => {
                const aValue = a.cells[columnIndex]?.textContent.trim() || '';
                const bValue = b.cells[columnIndex]?.textContent.trim() || '';

                if (isAsc) {
                    return bValue.localeCompare(aValue);
                }
                return aValue.localeCompare(bValue);
            });

            // Reorder rows
            rows.forEach(row => tbody.appendChild(row));
        });
    });
}

/**
 * Pagination
 */
function initPagination() {
    const paginationButtons = document.querySelectorAll('.pagination-btn:not(:disabled)');

    paginationButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (this.querySelector('svg')) {
                // Navigation button (prev/next)
                return;
            }

            // Remove active class from all buttons
            document.querySelectorAll('.pagination-btn').forEach(btn => {
                btn.classList.remove('active');
            });

            // Add active class to clicked button
            this.classList.add('active');

            // In production, this would load the appropriate page
            showToast('Navigation', `Loading page ${this.textContent}...`, 'info');
        });
    });

    // Rows per page
    const rowsPerPage = document.querySelector('.pagination-per-page select');
    if (rowsPerPage) {
        rowsPerPage.addEventListener('change', function() {
            showToast('Settings', `Showing ${this.value} rows per page`, 'info');
        });
    }
}

/**
 * Action buttons
 */
function initActions() {
    // Register Tenant button
    const registerBtn = document.querySelector('.btn-primary');
    if (registerBtn) {
        registerBtn.addEventListener('click', function() {
            showModal('Register New Tenant', getRegisterTenantForm());
        });
    }

    // Export button
    const exportBtn = document.querySelector('.btn-icon[title="Export"]');
    if (exportBtn) {
        exportBtn.addEventListener('click', function() {
            showToast('Export', 'Preparing tenant data for export...', 'info');
        });
    }

    // Row action buttons
    document.querySelectorAll('.action-btn-sm').forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const action = this.getAttribute('title');
            const row = this.closest('tr');
            const tenantName = row.querySelector('.tenant-name')?.textContent || 'Unknown';

            switch(action) {
                case 'View Details':
                    window.location.href = 'tenant-detail.html';
                    break;
                case 'Edit':
                    showToast('Edit', `Editing ${tenantName}...`, 'info');
                    break;
                case 'More':
                    showContextMenu(this, tenantName);
                    break;
            }
        });
    });
}

function getRegisterTenantForm() {
    return `
        <form class="tenant-form">
            <div class="form-group">
                <label>Full Name</label>
                <input type="text" placeholder="Enter tenant's full name">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Phone Number</label>
                    <input type="tel" placeholder="+250 7XX XXX XXX">
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" placeholder="tenant@email.com">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Property</label>
                    <select>
                        <option value="">Select property</option>
                        <option value="kigali-heights">Kigali Heights</option>
                        <option value="green-valley">Green Valley Apartments</option>
                        <option value="nyarutarama">Nyarutarama Plaza</option>
                        <option value="remera">Remera Business Center</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Unit</label>
                    <select>
                        <option value="">Select unit</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label>ID Number (National ID)</label>
                <input type="text" placeholder="1 XXXX X XXXXXXX X XX">
            </div>
            <div class="form-group">
                <label>Emergency Contact</label>
                <input type="text" placeholder="Name and phone number">
            </div>
        </form>
    `;
}

function showContextMenu(button, tenantName) {
    // Remove existing context menu
    const existingMenu = document.querySelector('.context-menu');
    if (existingMenu) {
        existingMenu.remove();
    }

    const menu = document.createElement('div');
    menu.className = 'context-menu';
    menu.innerHTML = `
        <button class="context-menu-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
            </svg>
            View Contract
        </button>
        <button class="context-menu-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="1" y="4" width="22" height="16" rx="2"/>
                <line x1="1" y1="10" x2="23" y2="10"/>
            </svg>
            Payment History
        </button>
        <button class="context-menu-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 17H2a3 3 0 0 0 3-3V9a7 7 0 0 1 14 0v5a3 3 0 0 0 3 3z"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            Send Reminder
        </button>
        <div class="context-menu-divider"></div>
        <button class="context-menu-item danger">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
            Deactivate Tenant
        </button>
    `;

    // Position menu
    const rect = button.getBoundingClientRect();
    menu.style.position = 'fixed';
    menu.style.top = `${rect.bottom + 4}px`;
    menu.style.right = `${window.innerWidth - rect.right}px`;

    document.body.appendChild(menu);

    // Add context menu styles if not present
    if (!document.querySelector('#context-menu-styles')) {
        const styles = document.createElement('style');
        styles.id = 'context-menu-styles';
        styles.textContent = `
            .context-menu {
                background: var(--bg-card);
                border-radius: var(--radius-lg);
                box-shadow: var(--shadow-lg);
                padding: var(--spacing-xs);
                min-width: 180px;
                z-index: 1000;
                animation: fadeIn 0.15s ease;
            }

            .context-menu-item {
                display: flex;
                align-items: center;
                gap: var(--spacing-sm);
                width: 100%;
                padding: var(--spacing-sm) var(--spacing-md);
                background: none;
                border: none;
                border-radius: var(--radius-md);
                font-size: var(--body-4);
                font-family: var(--font-family);
                color: var(--grey-300);
                cursor: pointer;
                transition: all var(--transition-fast);
                text-align: left;
            }

            .context-menu-item svg {
                width: 16px;
                height: 16px;
            }

            .context-menu-item:hover {
                background: var(--bg-page);
                color: var(--black-300);
            }

            .context-menu-item.danger {
                color: var(--danger);
            }

            .context-menu-item.danger:hover {
                background: rgba(136, 20, 8, 0.08);
            }

            .context-menu-divider {
                height: 1px;
                background: #E5E7EB;
                margin: var(--spacing-xs) 0;
            }
        `;
        document.head.appendChild(styles);
    }

    // Close on click outside
    const closeMenu = (e) => {
        if (!menu.contains(e.target) && e.target !== button) {
            menu.remove();
            document.removeEventListener('click', closeMenu);
        }
    };

    setTimeout(() => {
        document.addEventListener('click', closeMenu);
    }, 0);

    // Handle menu item clicks
    menu.querySelectorAll('.context-menu-item').forEach(item => {
        item.addEventListener('click', function() {
            const action = this.textContent.trim();
            showToast('Action', `${action} for ${tenantName}`, 'info');
            menu.remove();
        });
    });
}

/**
 * Toast notification (reuse from dashboard)
 */
function showToast(title, message, type = 'info') {
    const existingToast = document.querySelector('.toast-notification');
    if (existingToast) {
        existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <div class="toast-icon">${getToastIcon(type)}</div>
            <div class="toast-text">
                <strong class="toast-title">${title}</strong>
                <p class="toast-message">${message}</p>
            </div>
            <button class="toast-close">&times;</button>
        </div>
    `;

    if (!document.querySelector('#toast-styles')) {
        const styles = document.createElement('style');
        styles.id = 'toast-styles';
        styles.textContent = `
            .toast-notification {
                position: fixed;
                top: 24px;
                right: 24px;
                background: #fff;
                border-radius: 12px;
                box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
                z-index: 9999;
                animation: slideIn 0.3s ease;
                max-width: 400px;
            }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
            .toast-content {
                display: flex;
                align-items: flex-start;
                gap: 12px;
                padding: 16px;
            }
            .toast-icon {
                width: 24px;
                height: 24px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
                font-size: 14px;
            }
            .toast-success .toast-icon { background: rgba(97, 124, 108, 0.1); color: #617C6C; }
            .toast-info .toast-icon { background: rgba(97, 124, 108, 0.1); color: #617C6C; }
            .toast-warning .toast-icon { background: rgba(163, 145, 112, 0.1); color: #A39170; }
            .toast-error .toast-icon { background: rgba(136, 20, 8, 0.1); color: #881408; }
            .toast-text { flex: 1; }
            .toast-title { display: block; font-size: 14px; font-weight: 600; color: #121212; margin-bottom: 4px; }
            .toast-message { font-size: 13px; color: #596268; margin: 0; line-height: 1.4; }
            .toast-close { background: none; border: none; font-size: 20px; color: #596268; cursor: pointer; padding: 0; line-height: 1; }
            .toast-close:hover { color: #121212; }
        `;
        document.head.appendChild(styles);
    }

    document.body.appendChild(toast);

    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    });

    setTimeout(() => {
        if (toast.parentNode) {
            toast.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }
    }, 4000);
}

function getToastIcon(type) {
    const icons = { success: '✓', info: 'ℹ', warning: '⚠', error: '✕' };
    return icons[type] || icons.info;
}

/**
 * Modal (reuse from dashboard)
 */
function showModal(title, content) {
    const existingModal = document.querySelector('.modal-overlay');
    if (existingModal) {
        existingModal.remove();
    }

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-container modal-lg">
            <div class="modal-header">
                <h3 class="modal-title">${title}</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">${content}</div>
            <div class="modal-footer">
                <button class="modal-btn secondary">Cancel</button>
                <button class="modal-btn primary">Save Tenant</button>
            </div>
        </div>
    `;

    if (!document.querySelector('#modal-styles')) {
        const styles = document.createElement('style');
        styles.id = 'modal-styles';
        styles.textContent = `
            .modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                animation: fadeIn 0.2s ease;
            }
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            .modal-container {
                background: #fff;
                border-radius: 16px;
                width: 90%;
                max-width: 500px;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
                animation: scaleIn 0.3s ease;
            }
            .modal-container.modal-lg { max-width: 600px; }
            @keyframes scaleIn {
                from { transform: scale(0.95); opacity: 0; }
                to { transform: scale(1); opacity: 1; }
            }
            .modal-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 20px 24px;
                border-bottom: 1px solid #E5E7EB;
            }
            .modal-title { font-size: 18px; font-weight: 600; color: #121212; margin: 0; }
            .modal-close { background: none; border: none; font-size: 24px; color: #596268; cursor: pointer; padding: 0; line-height: 1; }
            .modal-close:hover { color: #121212; }
            .modal-body { padding: 24px; color: #45515C; line-height: 1.6; }
            .modal-footer {
                display: flex;
                justify-content: flex-end;
                gap: 12px;
                padding: 16px 24px;
                border-top: 1px solid #E5E7EB;
            }
            .modal-btn {
                padding: 10px 20px;
                border-radius: 8px;
                font-size: 14px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.15s ease;
                font-family: 'Roboto', sans-serif;
            }
            .modal-btn.primary { background: #617C6C; color: #fff; border: none; }
            .modal-btn.primary:hover { background: #4C6358; }
            .modal-btn.secondary { background: #fff; color: #45515C; border: 1px solid #E5E7EB; }
            .modal-btn.secondary:hover { background: #F8F9FA; }

            /* Form styles */
            .tenant-form { display: flex; flex-direction: column; gap: 16px; }
            .form-group { display: flex; flex-direction: column; gap: 6px; }
            .form-group label { font-size: 13px; font-weight: 500; color: #45515C; }
            .form-group input,
            .form-group select {
                padding: 10px 14px;
                border: 1px solid #E5E7EB;
                border-radius: 8px;
                font-size: 14px;
                font-family: 'Roboto', sans-serif;
                transition: all 0.15s ease;
            }
            .form-group input:focus,
            .form-group select:focus {
                outline: none;
                border-color: #617C6C;
                box-shadow: 0 0 0 3px rgba(97, 124, 108, 0.1);
            }
            .form-group input::placeholder { color: #9CA3AF; }
            .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
            @media (max-width: 480px) {
                .form-row { grid-template-columns: 1fr; }
            }
        `;
        document.head.appendChild(styles);
    }

    document.body.appendChild(modal);

    const closeModal = () => {
        modal.style.animation = 'fadeOut 0.2s ease forwards';
        setTimeout(() => modal.remove(), 200);
    };

    modal.querySelector('.modal-close').addEventListener('click', closeModal);
    modal.querySelector('.modal-btn.secondary').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    modal.querySelector('.modal-btn.primary').addEventListener('click', () => {
        showToast('Success', 'Tenant registered successfully!', 'success');
        closeModal();
    });
}

/**
 * Row click navigation to tenant detail
 */
function initRowClickNavigation() {
    const tableRows = document.querySelectorAll('.data-table tbody tr');

    tableRows.forEach(row => {
        // Make the row look clickable
        row.style.cursor = 'pointer';

        row.addEventListener('click', function(e) {
            // Don't navigate if clicking on checkbox, actions, or links
            if (e.target.closest('.checkbox-wrapper') ||
                e.target.closest('.action-btn-sm') ||
                e.target.closest('a')) {
                return;
            }

            // Navigate to tenant detail page
            // In production, this would include the tenant ID
            window.location.href = 'tenant-detail.html';
        });

        // Add hover effect
        row.addEventListener('mouseenter', function() {
            this.style.background = '#FAFBFC';
        });

        row.addEventListener('mouseleave', function() {
            this.style.background = '';
        });
    });
}
