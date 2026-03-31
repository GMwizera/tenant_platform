/**
 * Proof Review Page JavaScript
 * Handles payment proof submission review functionality
 */

document.addEventListener('DOMContentLoaded', function() {
    initFilterTabs();
    initStatCards();
    initViewToggle();
    initSubmissionCards();
    initReviewModal();
    initRejectModal();
    initSearch();
    initExport();
    initRefresh();
    initDateFilter();
});

// Store current filter state
let currentFilter = 'all';
let currentView = 'grid';

/**
 * Filter Tabs
 */
function initFilterTabs() {
    const filterTabs = document.querySelectorAll('.filter-tab');
    const submissionCards = document.querySelectorAll('.submission-card');

    filterTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const filter = this.dataset.filter;
            currentFilter = filter;

            // Update active tab
            filterTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');

            // Filter cards
            filterCards(filter);
        });
    });
}

function filterCards(filter) {
    const submissionCards = document.querySelectorAll('.submission-card');
    const emptyState = document.getElementById('emptyState');
    const grid = document.getElementById('submissionsGrid');
    let visibleCount = 0;

    submissionCards.forEach(card => {
        const status = card.dataset.status;

        if (filter === 'all' || status === filter) {
            card.style.display = '';
            card.style.animation = 'fadeInUp 0.3s ease forwards';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });

    // Show/hide empty state
    if (visibleCount === 0) {
        emptyState.classList.remove('hidden');
        grid.style.display = 'none';
    } else {
        emptyState.classList.add('hidden');
        grid.style.display = '';
    }
}

/**
 * Stat Cards - Click to filter
 */
function initStatCards() {
    const statCards = document.querySelectorAll('.stat-card');

    statCards.forEach(card => {
        card.addEventListener('click', function() {
            const filter = this.dataset.filter;
            if (filter) {
                // Find and click corresponding filter tab
                const filterTab = document.querySelector(`.filter-tab[data-filter="${filter}"]`);
                if (filterTab) {
                    filterTab.click();
                }
            }
        });
    });
}

/**
 * View Toggle (Grid/List)
 */
function initViewToggle() {
    const viewBtns = document.querySelectorAll('.view-btn');
    const submissionsGrid = document.getElementById('submissionsGrid');

    viewBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const view = this.dataset.view;
            currentView = view;

            // Update active button
            viewBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            // Update grid class
            if (view === 'list') {
                submissionsGrid.classList.add('list-view');
            } else {
                submissionsGrid.classList.remove('list-view');
            }
        });
    });
}

/**
 * Submission Cards Interactivity
 */
function initSubmissionCards() {
    const submissionCards = document.querySelectorAll('.submission-card');

    submissionCards.forEach(card => {
        // Review button
        const reviewBtn = card.querySelector('.btn-review');
        if (reviewBtn) {
            reviewBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                openReviewModal(card);
            });
        }

        // Quick approve button
        const quickApproveBtn = card.querySelector('.btn-quick-approve');
        if (quickApproveBtn) {
            quickApproveBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                quickApprove(card);
            });
        }

        // Quick reject button
        const quickRejectBtn = card.querySelector('.btn-quick-reject');
        if (quickRejectBtn) {
            quickRejectBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                openRejectModal(card);
            });
        }

        // Proof preview click
        const proofPreview = card.querySelector('.proof-preview');
        if (proofPreview) {
            proofPreview.addEventListener('click', function(e) {
                e.stopPropagation();
                openReviewModal(card);
            });
        }

        // Card click (for approved/rejected - view details)
        card.addEventListener('click', function() {
            if (card.dataset.status !== 'pending') {
                openReviewModal(card);
            }
        });
    });
}

/**
 * Quick Approve
 */
function quickApprove(card) {
    const tenantName = card.querySelector('.tenant-name').textContent;
    const submissionId = card.dataset.id;

    showConfirmDialog(
        'Approve Payment',
        `Are you sure you want to approve the payment submission from ${tenantName}?`,
        () => {
            // Update card status
            card.dataset.status = 'approved';
            card.classList.remove('pending');
            card.classList.add('approved');

            // Update status badge
            const statusBadge = card.querySelector('.submission-status');
            statusBadge.className = 'submission-status approved';
            statusBadge.innerHTML = '<span class="status-dot"></span>Approved';

            // Remove quick action buttons
            const quickActions = card.querySelectorAll('.btn-quick-approve, .btn-quick-reject');
            quickActions.forEach(btn => btn.remove());

            // Update review button text
            const reviewBtn = card.querySelector('.btn-review');
            if (reviewBtn) {
                reviewBtn.innerHTML = `
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                    </svg>
                    View Details
                `;
            }

            // Add approval info
            const approvalInfo = document.createElement('div');
            approvalInfo.className = 'approval-info';
            approvalInfo.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20 6 9 17 4 12"/>
                </svg>
                Approved by Jean Claude
            `;
            card.appendChild(approvalInfo);

            // Update counts
            updateCounts();

            // Re-filter if needed
            if (currentFilter === 'pending') {
                filterCards(currentFilter);
            }

            showToast('success', 'Payment Approved', `Payment from ${tenantName} has been approved successfully.`);
        }
    );
}

/**
 * Review Modal
 */
let currentReviewCard = null;

function initReviewModal() {
    const modal = document.getElementById('reviewModal');
    const closeBtn = document.getElementById('closeReviewModal');
    const approveBtn = document.getElementById('approveBtn');
    const rejectBtn = document.getElementById('rejectBtn');

    // Close modal
    closeBtn.addEventListener('click', closeReviewModal);
    modal.addEventListener('click', function(e) {
        if (e.target === modal) closeReviewModal();
    });

    // Approve button
    approveBtn.addEventListener('click', function() {
        if (currentReviewCard) {
            const notes = document.getElementById('reviewNotes').value;
            approveSubmission(currentReviewCard, notes);
        }
    });

    // Reject button
    rejectBtn.addEventListener('click', function() {
        closeReviewModal();
        if (currentReviewCard) {
            openRejectModal(currentReviewCard);
        }
    });

    // Proof action buttons
    document.getElementById('downloadProofBtn').addEventListener('click', function() {
        showToast('info', 'Downloading', 'Downloading proof document...');
    });

    document.getElementById('fullscreenBtn').addEventListener('click', function() {
        showToast('info', 'Fullscreen', 'Opening document in fullscreen...');
    });

    document.getElementById('zoomInBtn').addEventListener('click', function() {
        showToast('info', 'Zoom In', 'Zooming in...');
    });

    document.getElementById('zoomOutBtn').addEventListener('click', function() {
        showToast('info', 'Zoom Out', 'Zooming out...');
    });
}

function openReviewModal(card) {
    currentReviewCard = card;
    const modal = document.getElementById('reviewModal');
    const isApprovedOrRejected = card.dataset.status !== 'pending';

    // Populate modal with card data
    const tenantName = card.querySelector('.tenant-name').textContent;
    const tenantUnit = card.querySelector('.tenant-unit').textContent;
    const tenantInitials = card.querySelector('.tenant-avatar').textContent;
    const submissionId = card.dataset.id;

    // Update modal content
    modal.querySelector('.review-id').textContent = submissionId;
    modal.querySelector('.review-tenant .tenant-avatar').textContent = tenantInitials;
    modal.querySelector('.review-tenant .tenant-name').textContent = tenantName;
    modal.querySelector('.review-tenant .tenant-unit').textContent = tenantUnit;

    // Get payment details from card
    const detailRows = card.querySelectorAll('.detail-row');
    let paymentFor = '', amount = '', method = '';
    detailRows.forEach(row => {
        const label = row.querySelector('.detail-label').textContent;
        const value = row.querySelector('.detail-value').textContent;
        if (label === 'Payment For') paymentFor = value;
        if (label === 'Amount') amount = value;
        if (label === 'Method') method = value;
    });

    // Update payment details in modal
    const reviewDetails = modal.querySelectorAll('.review-detail-row');
    reviewDetails[0].querySelector('.value').textContent = paymentFor;
    reviewDetails[2].querySelector('.value').textContent = amount;
    reviewDetails[4].querySelector('.value').textContent = method;

    // Show/hide action buttons based on status
    const actionsFooter = modal.querySelector('.review-actions-footer');
    if (isApprovedOrRejected) {
        actionsFooter.style.display = 'none';
        modal.querySelector('.review-notes').disabled = true;
        modal.querySelector('.review-notes').placeholder = 'No notes available';
    } else {
        actionsFooter.style.display = 'flex';
        modal.querySelector('.review-notes').disabled = false;
        modal.querySelector('.review-notes').placeholder = 'Add notes about this submission (optional)...';
    }

    // Show modal
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeReviewModal() {
    const modal = document.getElementById('reviewModal');
    modal.classList.add('hidden');
    document.body.style.overflow = '';
    document.getElementById('reviewNotes').value = '';
    currentReviewCard = null;
}

function approveSubmission(card, notes) {
    const tenantName = card.querySelector('.tenant-name').textContent;

    // Update card status
    card.dataset.status = 'approved';
    card.classList.remove('pending');
    card.classList.add('approved');

    // Update status badge
    const statusBadge = card.querySelector('.submission-status');
    statusBadge.className = 'submission-status approved';
    statusBadge.innerHTML = '<span class="status-dot"></span>Approved';

    // Remove quick action buttons
    const quickActions = card.querySelectorAll('.btn-quick-approve, .btn-quick-reject');
    quickActions.forEach(btn => btn.remove());

    // Update review button text
    const reviewBtn = card.querySelector('.btn-review');
    if (reviewBtn) {
        reviewBtn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
            </svg>
            View Details
        `;
    }

    // Add approval info
    if (!card.querySelector('.approval-info')) {
        const approvalInfo = document.createElement('div');
        approvalInfo.className = 'approval-info';
        approvalInfo.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"/>
            </svg>
            Approved by Jean Claude
        `;
        card.appendChild(approvalInfo);
    }

    // Update counts
    updateCounts();

    // Re-filter if needed
    if (currentFilter === 'pending') {
        filterCards(currentFilter);
    }

    closeReviewModal();
    showToast('success', 'Payment Approved', `Payment from ${tenantName} has been approved successfully.`);
}

/**
 * Reject Modal
 */
let cardToReject = null;

function initRejectModal() {
    const modal = document.getElementById('rejectModal');
    const closeBtn = document.getElementById('closeRejectModal');
    const cancelBtn = document.getElementById('cancelReject');
    const confirmBtn = document.getElementById('confirmReject');

    closeBtn.addEventListener('click', closeRejectModal);
    cancelBtn.addEventListener('click', closeRejectModal);
    modal.addEventListener('click', function(e) {
        if (e.target === modal) closeRejectModal();
    });

    confirmBtn.addEventListener('click', function() {
        if (cardToReject) {
            const selectedReason = document.querySelector('input[name="rejectReason"]:checked');
            const additionalNote = document.getElementById('rejectionNote').value;

            if (!selectedReason) {
                showToast('error', 'Error', 'Please select a rejection reason.');
                return;
            }

            rejectSubmission(cardToReject, selectedReason.value, additionalNote);
        }
    });
}

function openRejectModal(card) {
    cardToReject = card;
    const modal = document.getElementById('rejectModal');

    // Reset form
    const radios = modal.querySelectorAll('input[name="rejectReason"]');
    radios.forEach(r => r.checked = false);
    document.getElementById('rejectionNote').value = '';

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeRejectModal() {
    const modal = document.getElementById('rejectModal');
    modal.classList.add('hidden');
    document.body.style.overflow = '';
    cardToReject = null;
}

function rejectSubmission(card, reason, note) {
    const tenantName = card.querySelector('.tenant-name').textContent;

    // Get reason text
    const reasonTexts = {
        'amount_mismatch': 'Amount mismatch',
        'unclear_image': 'Unclear image/document',
        'wrong_account': 'Wrong account',
        'duplicate': 'Duplicate submission',
        'other': 'Other reason'
    };

    // Update card status
    card.dataset.status = 'rejected';
    card.classList.remove('pending');
    card.classList.add('rejected');

    // Update status badge
    const statusBadge = card.querySelector('.submission-status');
    statusBadge.className = 'submission-status rejected';
    statusBadge.innerHTML = '<span class="status-dot"></span>Rejected';

    // Remove quick action buttons
    const quickActions = card.querySelectorAll('.btn-quick-approve, .btn-quick-reject');
    quickActions.forEach(btn => btn.remove());

    // Update review button text
    const reviewBtn = card.querySelector('.btn-review');
    if (reviewBtn) {
        reviewBtn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
            </svg>
            View Details
        `;
    }

    // Add rejection info
    if (!card.querySelector('.rejection-info')) {
        const rejectionInfo = document.createElement('div');
        rejectionInfo.className = 'rejection-info';
        rejectionInfo.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            Reason: ${reasonTexts[reason]}${note ? ' - ' + note : ''}
        `;
        card.appendChild(rejectionInfo);
    }

    // Update counts
    updateCounts();

    // Re-filter if needed
    if (currentFilter === 'pending') {
        filterCards(currentFilter);
    }

    closeRejectModal();
    showToast('error', 'Payment Rejected', `Payment from ${tenantName} has been rejected.`);
}

/**
 * Update Counts
 */
function updateCounts() {
    const allCards = document.querySelectorAll('.submission-card');
    const pendingCards = document.querySelectorAll('.submission-card[data-status="pending"]');
    const approvedCards = document.querySelectorAll('.submission-card[data-status="approved"]');
    const rejectedCards = document.querySelectorAll('.submission-card[data-status="rejected"]');

    // Update stat card values
    document.querySelector('.stat-card[data-filter="all"] .stat-card-value').textContent = allCards.length;
    document.querySelector('.stat-card[data-filter="pending"] .stat-card-value').textContent = pendingCards.length;
    document.querySelector('.stat-card[data-filter="approved"] .stat-card-value').textContent = approvedCards.length;
    document.querySelector('.stat-card[data-filter="rejected"] .stat-card-value').textContent = rejectedCards.length;

    // Update filter tab counts
    document.querySelector('.filter-tab[data-filter="all"] .filter-count').textContent = allCards.length;
    document.querySelector('.filter-tab[data-filter="pending"] .filter-count').textContent = pendingCards.length;
    document.querySelector('.filter-tab[data-filter="approved"] .filter-count').textContent = approvedCards.length;
    document.querySelector('.filter-tab[data-filter="rejected"] .filter-count').textContent = rejectedCards.length;

    // Update pending highlight
    const pendingBadge = document.querySelector('.stat-card[data-filter="pending"] .stat-card-badge');
    if (pendingCards.length === 0 && pendingBadge) {
        pendingBadge.textContent = 'All Clear!';
        pendingBadge.style.background = 'linear-gradient(135deg, rgba(76, 108, 90, 0.15) 0%, rgba(76, 108, 90, 0.08) 100%)';
        pendingBadge.style.color = '#4C6C5A';
    }
}

/**
 * Search Functionality
 */
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    let debounceTimer;

    searchInput.addEventListener('input', function(e) {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            const query = e.target.value.toLowerCase().trim();
            searchSubmissions(query);
        }, 300);
    });
}

function searchSubmissions(query) {
    const submissionCards = document.querySelectorAll('.submission-card');
    const emptyState = document.getElementById('emptyState');
    const grid = document.getElementById('submissionsGrid');
    let visibleCount = 0;

    submissionCards.forEach(card => {
        const tenantName = card.querySelector('.tenant-name').textContent.toLowerCase();
        const tenantUnit = card.querySelector('.tenant-unit').textContent.toLowerCase();
        const submissionId = card.dataset.id.toLowerCase();
        const status = card.dataset.status;

        const matchesSearch = query === '' ||
            tenantName.includes(query) ||
            tenantUnit.includes(query) ||
            submissionId.includes(query);

        const matchesFilter = currentFilter === 'all' || status === currentFilter;

        if (matchesSearch && matchesFilter) {
            card.style.display = '';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });

    // Show/hide empty state
    if (visibleCount === 0) {
        emptyState.classList.remove('hidden');
        grid.style.display = 'none';
    } else {
        emptyState.classList.add('hidden');
        grid.style.display = '';
    }
}

/**
 * Export Functionality
 */
function initExport() {
    const exportBtn = document.getElementById('exportBtn');

    exportBtn.addEventListener('click', function() {
        showToast('info', 'Exporting', 'Preparing export file...');

        setTimeout(() => {
            showToast('success', 'Export Complete', 'Submissions have been exported to CSV.');
        }, 1500);
    });
}

/**
 * Refresh Functionality
 */
function initRefresh() {
    const refreshBtn = document.getElementById('refreshBtn');

    refreshBtn.addEventListener('click', function() {
        // Add spinning animation
        this.querySelector('svg').style.animation = 'spin 1s linear';

        showToast('info', 'Refreshing', 'Checking for new submissions...');

        setTimeout(() => {
            this.querySelector('svg').style.animation = '';
            showToast('success', 'Updated', 'Submission list is up to date.');
        }, 1000);
    });
}

/**
 * Date Filter
 */
function initDateFilter() {
    const dateFilter = document.getElementById('dateFilter');

    dateFilter.addEventListener('change', function() {
        const value = this.value;
        showToast('info', 'Filter Applied', `Showing submissions from ${this.options[this.selectedIndex].text.toLowerCase()}.`);
        // In a real app, this would filter submissions by date
    });
}

/**
 * Toast Notifications
 */
function showToast(type, title, message) {
    const container = document.getElementById('toastContainer');

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-icon">
            ${getToastIcon(type)}
        </div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close">&times;</button>
    `;

    container.appendChild(toast);

    // Close button
    toast.querySelector('.toast-close').addEventListener('click', () => {
        removeToast(toast);
    });

    // Auto remove after 4 seconds
    setTimeout(() => {
        removeToast(toast);
    }, 4000);
}

function removeToast(toast) {
    if (toast.parentNode) {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }
}

function getToastIcon(type) {
    const icons = {
        success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>',
        error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
        info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };
    return icons[type] || icons.info;
}

/**
 * Confirm Dialog
 */
function showConfirmDialog(title, message, onConfirm) {
    const existingModal = document.querySelector('.confirm-modal-overlay');
    if (existingModal) existingModal.remove();

    const modal = document.createElement('div');
    modal.className = 'modal-overlay confirm-modal-overlay';
    modal.innerHTML = `
        <div class="modal-container" style="max-width: 420px;">
            <div class="modal-header">
                <h3 class="modal-title">${title}</h3>
                <button class="modal-close confirm-close">&times;</button>
            </div>
            <div class="modal-body">
                <p style="margin: 0; color: #45515C;">${message}</p>
            </div>
            <div class="modal-footer">
                <button class="modal-btn secondary confirm-cancel">Cancel</button>
                <button class="modal-btn" style="background: linear-gradient(135deg, #4C6C5A 0%, #3D5A49 100%); color: #fff; border: none;">Confirm</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    const closeModal = () => {
        modal.style.animation = 'fadeOut 0.2s ease forwards';
        setTimeout(() => modal.remove(), 200);
    };

    modal.querySelector('.confirm-close').addEventListener('click', closeModal);
    modal.querySelector('.confirm-cancel').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    modal.querySelector('.modal-btn:not(.secondary)').addEventListener('click', () => {
        closeModal();
        if (onConfirm) onConfirm();
    });
}

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
    @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
`;
document.head.appendChild(style);

// Export for external use
window.ProofReview = {
    showToast,
    filterCards,
    updateCounts
};
