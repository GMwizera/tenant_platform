/**
 * Tenant Detail Page JavaScript
 * Handles tabs, interactions and dynamic features
 */

document.addEventListener('DOMContentLoaded', function() {
    initTabs();
    initProfileActions();
    initEditButtons();
    initMoreActionsDropdown();
    initPaymentItems();
    initComplaintItems();
    initTimelineItems();
    initActivityFilters();
    initTabTriggers();
    initQuickStatCards();
    initQuickInfoItems();
    initPropertyShowcase();
    initActionButtons();
    initMetaItems();
    initPaymentSummaryCards();
    initContractHeaderCard();
    initHeaderSearch();
    initHeaderButtons();
});

/**
 * Tab Navigation System
 */
function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const targetTab = this.dataset.tab;

            // Remove active class from all buttons and panels
            tabButtons.forEach(b => b.classList.remove('active'));
            tabPanels.forEach(p => p.classList.remove('active'));

            // Add active class to clicked button
            this.classList.add('active');

            // Show corresponding panel
            const targetPanel = document.getElementById(`${targetTab}-tab`);
            if (targetPanel) {
                targetPanel.classList.add('active');
            }
        });
    });
}

/**
 * Tab Trigger Buttons (View All links)
 */
function initTabTriggers() {
    const tabTriggers = document.querySelectorAll('[data-tab-trigger]');

    tabTriggers.forEach(trigger => {
        trigger.addEventListener('click', function(e) {
            e.preventDefault();
            const targetTab = this.dataset.tabTrigger;

            // Find and click the corresponding tab button
            const tabBtn = document.querySelector(`.tab-btn[data-tab="${targetTab}"]`);
            if (tabBtn) {
                tabBtn.click();

                // Smooth scroll to tabs
                const tabsContainer = document.querySelector('.tabs-container');
                if (tabsContainer) {
                    tabsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });
}

/**
 * Activity Filters
 */
function initActivityFilters() {
    const filterButtons = document.querySelectorAll('.activity-filter');
    const timelineItems = document.querySelectorAll('.timeline-full .timeline-item');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const filter = this.dataset.filter;

            // Update active filter button
            filterButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            // Filter timeline items
            timelineItems.forEach(item => {
                const itemType = item.dataset.type;

                if (filter === 'all' || itemType === filter) {
                    item.classList.remove('hidden');
                    item.style.animation = 'tabFadeIn 0.35s ease';
                } else {
                    item.classList.add('hidden');
                }
            });
        });
    });
}

/**
 * Quick Stat Cards - Click to navigate to relevant tab
 */
function initQuickStatCards() {
    const statCards = document.querySelectorAll('.quick-stat-card');
    const tabMappings = ['payments', 'payments', 'payments', 'contract'];

    statCards.forEach((card, index) => {
        card.style.cursor = 'pointer';
        card.addEventListener('click', function() {
            const targetTab = tabMappings[index];
            const tabBtn = document.querySelector(`.tab-btn[data-tab="${targetTab}"]`);
            if (tabBtn) {
                tabBtn.click();
                const tabsContainer = document.querySelector('.tabs-container');
                if (tabsContainer) {
                    tabsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });

        // Add hover effect
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-6px)';
        });
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

/**
 * Quick Info Items - Make clickable
 */
function initQuickInfoItems() {
    const quickInfoItems = document.querySelectorAll('.quick-info-item');

    quickInfoItems.forEach((item, index) => {
        item.style.cursor = 'pointer';
        item.addEventListener('click', function() {
            const label = this.querySelector('.quick-info-label').textContent;
            const value = this.querySelector('.quick-info-value').textContent;

            if (label === 'Phone') {
                window.location.href = `tel:${value.replace(/\s/g, '')}`;
            } else if (label === 'Email') {
                window.location.href = `mailto:${value}`;
            } else if (label === 'Lease Period') {
                const tabBtn = document.querySelector('.tab-btn[data-tab="contract"]');
                if (tabBtn) tabBtn.click();
            }
        });

        // Add hover effect
        item.addEventListener('mouseenter', function() {
            this.style.background = 'rgba(97, 124, 108, 0.06)';
            this.style.marginLeft = '-8px';
            this.style.paddingLeft = '8px';
            this.style.marginRight = '-8px';
            this.style.paddingRight = '8px';
            this.style.borderRadius = '8px';
        });
        item.addEventListener('mouseleave', function() {
            this.style.background = 'transparent';
            this.style.marginLeft = '0';
            this.style.paddingLeft = '0';
            this.style.marginRight = '0';
            this.style.paddingRight = '0';
        });
    });
}

/**
 * Property Showcase - Click to view property details
 */
function initPropertyShowcase() {
    const propertyShowcase = document.querySelector('.property-showcase');

    if (propertyShowcase) {
        propertyShowcase.style.cursor = 'pointer';
        propertyShowcase.addEventListener('click', function() {
            showToast('Property Details', 'Opening property details for Kigali Heights...', 'info');
        });

        propertyShowcase.addEventListener('mouseenter', function() {
            this.style.background = 'rgba(97, 124, 108, 0.04)';
            this.style.borderRadius = '12px';
            this.style.margin = '-12px';
            this.style.padding = '12px';
        });
        propertyShowcase.addEventListener('mouseleave', function() {
            this.style.background = 'transparent';
            this.style.margin = '0';
            this.style.padding = '0';
        });
    }
}

/**
 * Action Buttons (Export, New Complaint, View Full Contract)
 */
function initActionButtons() {
    // Export button in payments tab
    const exportBtn = document.querySelector('#payments-tab .btn-primary-sm');
    if (exportBtn) {
        exportBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            showToast('Export', 'Exporting payment history to PDF...', 'info');

            // Simulate export progress
            setTimeout(() => {
                showToast('Success', 'Payment history exported successfully!', 'success');
            }, 1500);
        });
    }

    // New Complaint button
    const newComplaintBtn = document.querySelector('#complaints-tab .btn-primary-sm');
    if (newComplaintBtn) {
        newComplaintBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            showNewComplaintModal();
        });
    }

    // View Full Contract button
    const viewContractBtn = document.querySelector('#contract-tab .btn-link');
    if (viewContractBtn) {
        viewContractBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showToast('Contract', 'Opening full contract document...', 'info');
        });
    }
}

/**
 * Meta Items in Profile Header
 */
function initMetaItems() {
    const metaItems = document.querySelectorAll('.meta-item');

    metaItems.forEach((item, index) => {
        item.style.cursor = 'pointer';
        item.addEventListener('click', function() {
            if (index === 0) {
                // Property meta item
                const tabBtn = document.querySelector('.tab-btn[data-tab="contract"]');
                if (tabBtn) {
                    tabBtn.click();
                    const tabsContainer = document.querySelector('.tabs-container');
                    if (tabsContainer) {
                        tabsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                }
            } else {
                // Member since meta item
                const tabBtn = document.querySelector('.tab-btn[data-tab="activity"]');
                if (tabBtn) {
                    tabBtn.click();
                    const tabsContainer = document.querySelector('.tabs-container');
                    if (tabsContainer) {
                        tabsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                }
            }
        });
    });
}

/**
 * Payment Summary Cards
 */
function initPaymentSummaryCards() {
    const summaryCards = document.querySelectorAll('.payment-summary-card');

    summaryCards.forEach(card => {
        card.style.cursor = 'pointer';
        card.addEventListener('click', function() {
            const label = this.querySelector('.payment-summary-label').textContent;
            showToast('Payment Stats', `Viewing details for ${label}...`, 'info');
        });
    });
}

/**
 * Contract Header Card
 */
function initContractHeaderCard() {
    const contractCard = document.querySelector('.contract-header-card');

    if (contractCard) {
        contractCard.style.cursor = 'pointer';
        contractCard.addEventListener('click', function() {
            showToast('Contract', 'Opening contract document CON-2023-0045...', 'info');
        });

        contractCard.addEventListener('mouseenter', function() {
            this.style.boxShadow = '0 8px 28px rgba(0, 0, 0, 0.08)';
        });
        contractCard.addEventListener('mouseleave', function() {
            this.style.boxShadow = '0 2px 12px rgba(0, 0, 0, 0.04)';
        });
    }
}

/**
 * Header Search
 */
function initHeaderSearch() {
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.search-btn');

    if (searchInput) {
        let debounceTimer;

        searchInput.addEventListener('input', function(e) {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                const query = e.target.value.trim();
                if (query.length >= 2) {
                    showToast('Search', `Searching for "${query}"...`, 'info');
                }
            }, 500);
        });

        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const query = e.target.value.trim();
                if (query.length >= 2) {
                    showToast('Search', `Searching for "${query}"...`, 'info');
                }
            }
        });
    }

    if (searchBtn) {
        searchBtn.addEventListener('click', function() {
            const query = searchInput?.value.trim();
            if (query && query.length >= 2) {
                showToast('Search', `Searching for "${query}"...`, 'info');
            } else {
                searchInput?.focus();
            }
        });
    }
}

/**
 * Header Icon Buttons (Messages, Notifications)
 */
function initHeaderButtons() {
    const headerButtons = document.querySelectorAll('.header-icon-btn');

    headerButtons.forEach((btn, index) => {
        btn.addEventListener('click', function() {
            if (index === 0) {
                // Messages button
                showToast('Messages', 'Opening messages...', 'info');
            } else {
                // Notifications button
                showNotificationPanel();
            }
        });
    });
}

/**
 * Show Notification Panel
 */
function showNotificationPanel() {
    const notifications = [
        { text: 'Payment reminder scheduled for tomorrow', time: '2 hours ago', type: 'reminder' },
        { text: 'Contract renewal coming up in 11 months', time: '1 day ago', type: 'contract' },
        { text: 'Last payment verified successfully', time: '2 days ago', type: 'payment' }
    ];

    showToast('Notifications', `You have ${notifications.length} new notifications`, 'info');
}

/**
 * Profile action buttons
 */
function initProfileActions() {
    const sendReminderBtn = document.getElementById('sendReminderBtn');
    const editTenantBtn = document.getElementById('editTenantBtn');

    if (sendReminderBtn) {
        sendReminderBtn.addEventListener('click', function() {
            window.location.href = 'reminders.html';
        });
    }

    if (editTenantBtn) {
        editTenantBtn.addEventListener('click', function() {
            showEditTenantModal();
        });
    }
}

/**
 * Edit buttons on cards
 */
function initEditButtons() {
    const editButtons = document.querySelectorAll('.btn-edit');

    editButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const cardTitle = this.closest('.detail-card').querySelector('.card-title').textContent;
            showToast('Edit', `Opening editor for ${cardTitle}...`, 'info');
        });
    });
}

/**
 * More actions dropdown
 */
function initMoreActionsDropdown() {
    const moreActionsBtn = document.getElementById('moreActionsBtn');

    if (moreActionsBtn) {
        // Create dropdown menu
        const dropdown = document.createElement('div');
        dropdown.className = 'dropdown-menu';
        dropdown.innerHTML = `
            <div class="dropdown-item" data-action="download">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/>
                    <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Download Contract
            </div>
            <div class="dropdown-item" data-action="print">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="6 9 6 2 18 2 18 9"/>
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
                    <rect x="6" y="14" width="12" height="8"/>
                </svg>
                Print Details
            </div>
            <div class="dropdown-item" data-action="export">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                    <line x1="16" y1="13" x2="8" y2="13"/>
                    <line x1="16" y1="17" x2="8" y2="17"/>
                </svg>
                Export to PDF
            </div>
            <div class="dropdown-item" data-action="archive">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="21 8 21 21 3 21 3 8"/>
                    <rect x="1" y="3" width="22" height="5"/>
                    <line x1="10" y1="12" x2="14" y2="12"/>
                </svg>
                Archive Tenant
            </div>
            <div class="dropdown-item danger" data-action="delete">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
                Delete Tenant
            </div>
        `;

        moreActionsBtn.parentElement.appendChild(dropdown);

        // Toggle dropdown
        moreActionsBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            dropdown.classList.toggle('show');
        });

        // Handle dropdown items
        dropdown.querySelectorAll('.dropdown-item').forEach(item => {
            item.addEventListener('click', function() {
                const action = this.dataset.action;
                dropdown.classList.remove('show');

                switch (action) {
                    case 'download':
                        showToast('Download', 'Downloading contract document...', 'info');
                        setTimeout(() => {
                            showToast('Success', 'Contract downloaded successfully!', 'success');
                        }, 1500);
                        break;
                    case 'print':
                        showToast('Print', 'Preparing document for printing...', 'info');
                        setTimeout(() => window.print(), 500);
                        break;
                    case 'export':
                        showToast('Export', 'Exporting tenant details to PDF...', 'info');
                        setTimeout(() => {
                            showToast('Success', 'Export completed successfully!', 'success');
                        }, 1500);
                        break;
                    case 'archive':
                        showConfirmModal(
                            'Archive Tenant',
                            'Are you sure you want to archive this tenant? They will be moved to the archived tenants list.',
                            () => {
                                showToast('Archived', 'Tenant has been archived successfully.', 'success');
                                setTimeout(() => {
                                    window.location.href = 'tenants.html';
                                }, 1500);
                            }
                        );
                        break;
                    case 'delete':
                        showConfirmModal(
                            'Delete Tenant',
                            'Are you sure you want to delete this tenant? This action cannot be undone and all associated data will be permanently removed.',
                            () => {
                                showToast('Deleted', 'Tenant has been deleted.', 'success');
                                setTimeout(() => {
                                    window.location.href = 'tenants.html';
                                }, 1500);
                            },
                            true
                        );
                        break;
                }
            });
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', function() {
            dropdown.classList.remove('show');
        });
    }
}

/**
 * Payment items interactions
 */
function initPaymentItems() {
    // Mini payment items in overview
    const miniPaymentItems = document.querySelectorAll('.mini-payment-item');
    miniPaymentItems.forEach(item => {
        item.addEventListener('click', function() {
            const month = this.querySelector('.mini-payment-month').textContent;
            showPaymentDetailModal(month);
        });
    });

    // Full payment items in payments tab
    const paymentItems = document.querySelectorAll('.payment-item');
    paymentItems.forEach(item => {
        item.addEventListener('click', function() {
            const month = this.querySelector('.payment-month').textContent;
            showPaymentDetailModal(month);
        });
    });
}

/**
 * Show Payment Detail Modal
 */
function showPaymentDetailModal(month) {
    const existingModal = document.querySelector('.modal-overlay');
    if (existingModal) existingModal.remove();

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-container" style="max-width: 500px;">
            <div class="modal-header">
                <h3 class="modal-title">Payment Details - ${month}</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">
                <div style="display: flex; flex-direction: column; gap: 16px;">
                    <div style="display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px dashed #E5E7EB;">
                        <span style="color: #596268;">Amount</span>
                        <span style="font-weight: 600; color: #121212;">RWF 450,000</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px dashed #E5E7EB;">
                        <span style="color: #596268;">Status</span>
                        <span style="background: rgba(76, 108, 90, 0.12); color: #4C6C5A; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600;">Paid</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px dashed #E5E7EB;">
                        <span style="color: #596268;">Payment Method</span>
                        <span style="font-weight: 500; color: #121212;">Bank Transfer</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px dashed #E5E7EB;">
                        <span style="color: #596268;">Reference</span>
                        <span style="font-weight: 500; color: #121212; font-family: monospace;">PAY-2024-${Math.random().toString(36).substr(2, 6).toUpperCase()}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; padding: 12px 0;">
                        <span style="color: #596268;">Receipt</span>
                        <a href="#" style="color: #617C6C; font-weight: 500; text-decoration: none;">Download PDF</a>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="modal-btn secondary">Close</button>
                <button class="modal-btn primary">View Receipt</button>
            </div>
        </div>
    `;

    addModalStyles();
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
        closeModal();
        showToast('Receipt', 'Opening payment receipt...', 'info');
    });
}

/**
 * Complaint items interactions
 */
function initComplaintItems() {
    const complaintCards = document.querySelectorAll('.complaint-card');

    complaintCards.forEach(card => {
        card.addEventListener('click', function() {
            const subject = this.querySelector('h4').textContent;
            const status = this.querySelector('.status-badge').textContent;
            const description = this.querySelector('.complaint-card-body p').textContent;
            showComplaintDetailModal(subject, status, description);
        });
    });
}

/**
 * Show Complaint Detail Modal
 */
function showComplaintDetailModal(subject, status, description) {
    const existingModal = document.querySelector('.modal-overlay');
    if (existingModal) existingModal.remove();

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-container" style="max-width: 550px;">
            <div class="modal-header">
                <h3 class="modal-title">${subject}</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">
                <div style="margin-bottom: 16px;">
                    <span style="background: rgba(76, 108, 90, 0.12); color: #4C6C5A; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600;">${status}</span>
                </div>
                <p style="color: #45515C; line-height: 1.6; margin-bottom: 20px;">${description}</p>
                <div style="background: #F8FAF9; border-radius: 8px; padding: 16px;">
                    <h4 style="font-size: 13px; color: #596268; margin: 0 0 8px 0;">Resolution Notes</h4>
                    <p style="font-size: 14px; color: #121212; margin: 0;">Issue was inspected and resolved by the maintenance team. No further action required.</p>
                </div>
            </div>
            <div class="modal-footer">
                <button class="modal-btn secondary">Close</button>
                <button class="modal-btn primary">Reopen Complaint</button>
            </div>
        </div>
    `;

    addModalStyles();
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
        closeModal();
        showConfirmModal(
            'Reopen Complaint',
            'Are you sure you want to reopen this complaint? A new ticket will be created.',
            () => showToast('Complaint Reopened', 'A new ticket has been created.', 'success')
        );
    });
}

/**
 * Show New Complaint Modal
 */
function showNewComplaintModal() {
    const existingModal = document.querySelector('.modal-overlay');
    if (existingModal) existingModal.remove();

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-container" style="max-width: 550px;">
            <div class="modal-header">
                <h3 class="modal-title">New Complaint</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">
                <form id="complaintForm" style="display: flex; flex-direction: column; gap: 20px;">
                    <div style="display: flex; flex-direction: column; gap: 6px;">
                        <label style="font-size: 13px; font-weight: 600; color: #45515C;">Category</label>
                        <select style="padding: 12px; border: 1.5px solid #E5E7EB; border-radius: 10px; font-size: 14px; color: #121212; background: #fff;">
                            <option value="">Select category...</option>
                            <option value="plumbing">Plumbing</option>
                            <option value="electrical">Electrical</option>
                            <option value="appliances">Appliances</option>
                            <option value="structural">Structural</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 6px;">
                        <label style="font-size: 13px; font-weight: 600; color: #45515C;">Subject</label>
                        <input type="text" placeholder="Brief description of the issue" style="padding: 12px; border: 1.5px solid #E5E7EB; border-radius: 10px; font-size: 14px;">
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 6px;">
                        <label style="font-size: 13px; font-weight: 600; color: #45515C;">Description</label>
                        <textarea rows="4" placeholder="Provide details about the issue..." style="padding: 12px; border: 1.5px solid #E5E7EB; border-radius: 10px; font-size: 14px; resize: vertical; font-family: inherit;"></textarea>
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 6px;">
                        <label style="font-size: 13px; font-weight: 600; color: #45515C;">Priority</label>
                        <div style="display: flex; gap: 12px;">
                            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                <input type="radio" name="priority" value="low" style="accent-color: #617C6C;">
                                <span style="font-size: 14px;">Low</span>
                            </label>
                            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                <input type="radio" name="priority" value="medium" checked style="accent-color: #617C6C;">
                                <span style="font-size: 14px;">Medium</span>
                            </label>
                            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
                                <input type="radio" name="priority" value="high" style="accent-color: #617C6C;">
                                <span style="font-size: 14px;">High</span>
                            </label>
                        </div>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="modal-btn secondary">Cancel</button>
                <button class="modal-btn primary">Submit Complaint</button>
            </div>
        </div>
    `;

    addModalStyles();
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
        closeModal();
        showToast('Complaint Submitted', 'Your complaint has been submitted successfully. Ticket #CMP-2024-003 created.', 'success');
    });
}

/**
 * Show Edit Tenant Modal
 */
function showEditTenantModal() {
    const existingModal = document.querySelector('.modal-overlay');
    if (existingModal) existingModal.remove();

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-container" style="max-width: 550px;">
            <div class="modal-header">
                <h3 class="modal-title">Edit Tenant Profile</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">
                <form id="editTenantForm" style="display: flex; flex-direction: column; gap: 20px;">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                        <div style="display: flex; flex-direction: column; gap: 6px;">
                            <label style="font-size: 13px; font-weight: 600; color: #45515C;">First Name</label>
                            <input type="text" value="Marie" style="padding: 12px; border: 1.5px solid #E5E7EB; border-radius: 10px; font-size: 14px;">
                        </div>
                        <div style="display: flex; flex-direction: column; gap: 6px;">
                            <label style="font-size: 13px; font-weight: 600; color: #45515C;">Last Name</label>
                            <input type="text" value="Uwimana" style="padding: 12px; border: 1.5px solid #E5E7EB; border-radius: 10px; font-size: 14px;">
                        </div>
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 6px;">
                        <label style="font-size: 13px; font-weight: 600; color: #45515C;">Email Address</label>
                        <input type="email" value="marie.u@email.com" style="padding: 12px; border: 1.5px solid #E5E7EB; border-radius: 10px; font-size: 14px;">
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 6px;">
                        <label style="font-size: 13px; font-weight: 600; color: #45515C;">Phone Number</label>
                        <input type="tel" value="+250 788 123 456" style="padding: 12px; border: 1.5px solid #E5E7EB; border-radius: 10px; font-size: 14px;">
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 6px;">
                        <label style="font-size: 13px; font-weight: 600; color: #45515C;">Preferred Language</label>
                        <select style="padding: 12px; border: 1.5px solid #E5E7EB; border-radius: 10px; font-size: 14px; color: #121212; background: #fff;">
                            <option value="en" selected>English</option>
                            <option value="fr">French</option>
                            <option value="rw">Kinyarwanda</option>
                        </select>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="modal-btn secondary">Cancel</button>
                <button class="modal-btn primary">Save Changes</button>
            </div>
        </div>
    `;

    addModalStyles();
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
        closeModal();
        showToast('Profile Updated', 'Tenant profile has been updated successfully.', 'success');
    });
}

/**
 * Timeline items interactions
 */
function initTimelineItems() {
    // Mini timeline in overview
    const miniTimelineItems = document.querySelectorAll('.mini-timeline-item');
    miniTimelineItems.forEach(item => {
        item.addEventListener('click', function() {
            const text = this.querySelector('.mini-timeline-text').textContent;
            showToast('Activity', text, 'info');
        });
    });

    // Full timeline cards
    const timelineCards = document.querySelectorAll('.timeline-card');
    timelineCards.forEach(card => {
        card.addEventListener('click', function() {
            const title = this.querySelector('.timeline-title').textContent;
            const desc = this.querySelector('.timeline-desc').textContent;
            const date = this.querySelector('.timeline-date').textContent;
            showActivityDetailModal(title, desc, date);
        });
    });
}

/**
 * Show Activity Detail Modal
 */
function showActivityDetailModal(title, description, date) {
    const existingModal = document.querySelector('.modal-overlay');
    if (existingModal) existingModal.remove();

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-container" style="max-width: 450px;">
            <div class="modal-header">
                <h3 class="modal-title">Activity Details</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">
                <h4 style="font-size: 16px; font-weight: 600; color: #121212; margin: 0 0 8px 0;">${title}</h4>
                <p style="font-size: 13px; color: #596268; margin: 0 0 16px 0;">${date}</p>
                <p style="color: #45515C; line-height: 1.6; margin: 0;">${description}</p>
            </div>
            <div class="modal-footer">
                <button class="modal-btn secondary">Close</button>
            </div>
        </div>
    `;

    addModalStyles();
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
}

/**
 * Toast notification system
 */
function showToast(title, message, type = 'info') {
    // Remove existing toasts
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

    addToastStyles();
    document.body.appendChild(toast);

    // Close button handler
    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    });

    // Auto dismiss after 4 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }
    }, 4000);
}

function getToastIcon(type) {
    const icons = {
        success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;"><polyline points="20 6 9 17 4 12"/></svg>',
        info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
        warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
        error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'
    };
    return icons[type] || icons.info;
}

function addToastStyles() {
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
                width: 32px;
                height: 32px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            }

            .toast-success .toast-icon { background: rgba(76, 108, 90, 0.1); color: #4C6C5A; }
            .toast-info .toast-icon { background: rgba(97, 124, 140, 0.1); color: #617C8C; }
            .toast-warning .toast-icon { background: rgba(163, 145, 112, 0.1); color: #A39170; }
            .toast-error .toast-icon { background: rgba(136, 20, 8, 0.1); color: #881408; }

            .toast-text { flex: 1; }

            .toast-title {
                display: block;
                font-size: 14px;
                font-weight: 600;
                color: #121212;
                margin-bottom: 4px;
            }

            .toast-message {
                font-size: 13px;
                color: #596268;
                margin: 0;
                line-height: 1.4;
            }

            .toast-close {
                background: none;
                border: none;
                font-size: 20px;
                color: #596268;
                cursor: pointer;
                padding: 0;
                line-height: 1;
            }

            .toast-close:hover { color: #121212; }
        `;
        document.head.appendChild(styles);
    }
}

/**
 * Confirmation Modal
 */
function showConfirmModal(title, message, onConfirm, isDanger = false) {
    const existingModal = document.querySelector('.modal-overlay');
    if (existingModal) existingModal.remove();

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-container">
            <div class="modal-header">
                <h3 class="modal-title">${title}</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">
                <p>${message}</p>
            </div>
            <div class="modal-footer">
                <button class="modal-btn secondary">Cancel</button>
                <button class="modal-btn ${isDanger ? 'danger' : 'primary'}">Confirm</button>
            </div>
        </div>
    `;

    addModalStyles();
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

    const confirmBtn = modal.querySelector('.modal-btn.primary, .modal-btn.danger');
    confirmBtn.addEventListener('click', () => {
        closeModal();
        if (onConfirm) onConfirm();
    });
}

function addModalStyles() {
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
            @keyframes fadeOut { from { opacity: 1; } to { opacity: 0; } }

            .modal-container {
                background: #fff;
                border-radius: 16px;
                width: 90%;
                max-width: 450px;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
                animation: scaleIn 0.3s ease;
            }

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

            .modal-title {
                font-size: 18px;
                font-weight: 600;
                color: #121212;
                margin: 0;
            }

            .modal-close {
                background: none;
                border: none;
                font-size: 24px;
                color: #596268;
                cursor: pointer;
                padding: 0;
                line-height: 1;
            }

            .modal-close:hover { color: #121212; }

            .modal-body {
                padding: 24px;
                color: #45515C;
                line-height: 1.6;
            }

            .modal-body p { margin: 0; }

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

            .modal-btn.primary {
                background: linear-gradient(135deg, #617C6C 0%, #4C6358 100%);
                color: #fff;
                border: none;
            }

            .modal-btn.primary:hover {
                box-shadow: 0 4px 12px rgba(97, 124, 108, 0.3);
                transform: translateY(-1px);
            }

            .modal-btn.secondary {
                background: #fff;
                color: #45515C;
                border: 1px solid #E5E7EB;
            }

            .modal-btn.secondary:hover { background: #F8F9FA; }

            .modal-btn.danger {
                background: linear-gradient(135deg, #881408 0%, #6B100A 100%);
                color: #fff;
                border: none;
            }

            .modal-btn.danger:hover {
                box-shadow: 0 4px 12px rgba(136, 20, 8, 0.3);
                transform: translateY(-1px);
            }
        `;
        document.head.appendChild(styles);
    }
}

// Export functions for potential external use
window.TenantDetail = {
    showToast,
    showConfirmModal,
    switchTab: function(tabName) {
        const tabBtn = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
        if (tabBtn) tabBtn.click();
    }
};
