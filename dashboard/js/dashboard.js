/**
 * TMS Dashboard JavaScript
 * Handles interactivity and dynamic features
 */

document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    initQuickActions();
    initSearchFunctionality();
    initNotifications();
    initStatCards();
    initActivityFeed();
});

/**
 * Navigation handling
 */
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');

    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            // Remove active class from all items
            navItems.forEach(nav => nav.classList.remove('active'));
            // Add active class to clicked item
            this.classList.add('active');
        });
    });
}

/**
 * Quick action buttons
 */
function initQuickActions() {
    const registerTenantBtn = document.querySelector('.action-btn.primary');
    const sendReminderBtn = document.querySelector('.action-btn.secondary');
    const viewOverdueBtn = document.querySelector('.action-btn.danger');

    if (registerTenantBtn) {
        registerTenantBtn.addEventListener('click', function() {
            showModal('Register New Tenant', 'Tenant registration form would appear here.');
        });
    }

    if (sendReminderBtn) {
        sendReminderBtn.addEventListener('click', function() {
            window.location.href = 'reminders.html';
        });
    }

    if (viewOverdueBtn) {
        viewOverdueBtn.addEventListener('click', function() {
            // Simulate navigation to overdue payments
            showToast('Navigating', 'Opening overdue payments view...', 'info');
        });
    }
}

/**
 * Search functionality
 */
function initSearchFunctionality() {
    const searchInput = document.querySelector('.search-input');

    if (searchInput) {
        let debounceTimer;

        searchInput.addEventListener('input', function(e) {
            clearTimeout(debounceTimer);

            debounceTimer = setTimeout(() => {
                const query = e.target.value.trim();
                if (query.length >= 2) {
                    performSearch(query);
                }
            }, 300);
        });

        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const query = e.target.value.trim();
                if (query.length >= 2) {
                    performSearch(query);
                }
            }
        });
    }
}

function performSearch(query) {
    console.log('Searching for:', query);
    // In production, this would call an API
    showToast('Search', `Searching for "${query}"...`, 'info');
}

/**
 * Notification bell
 */
function initNotifications() {
    const notificationBtn = document.querySelector('.notification-btn');

    if (notificationBtn) {
        notificationBtn.addEventListener('click', function() {
            showNotificationPanel();
        });
    }
}

function showNotificationPanel() {
    // Mock notifications
    const notifications = [
        { text: 'New payment proof submitted by Marie Uwimana', time: '5 min ago', type: 'payment' },
        { text: 'Complaint #234 requires attention', time: '1 hour ago', type: 'complaint' },
        { text: '3 contracts expiring this week', time: '2 hours ago', type: 'contract' }
    ];

    showToast('Notifications', `You have ${notifications.length} new notifications`, 'info');
}

/**
 * Stat cards animation on scroll
 */
function initStatCards() {
    const statCards = document.querySelectorAll('.stat-card');

    // Add hover effect enhancement
    statCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-4px)';
        });

        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

    // Animate stat values on load
    animateStatValues();
}

function animateStatValues() {
    const statValues = document.querySelectorAll('.stat-value');

    statValues.forEach(stat => {
        const finalValue = parseInt(stat.textContent);
        if (!isNaN(finalValue)) {
            animateNumber(stat, 0, finalValue, 1000);
        }
    });
}

function animateNumber(element, start, end, duration) {
    const range = end - start;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease out cubic
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(start + (range * easeProgress));

        element.textContent = current.toLocaleString();

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

/**
 * Activity feed interactions
 */
function initActivityFeed() {
    const activityItems = document.querySelectorAll('.activity-item');

    activityItems.forEach(item => {
        item.addEventListener('click', function() {
            const activityText = this.querySelector('.activity-text').textContent;
            showToast('Activity Details', 'Opening details for this activity...', 'info');
        });

        // Add cursor pointer style
        item.style.cursor = 'pointer';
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

    // Add toast styles if not already present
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
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }

            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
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

            .toast-success .toast-icon { background: rgba(76, 108, 90, 0.1); color: #4C6C5A; }
            .toast-info .toast-icon { background: rgba(97, 124, 140, 0.1); color: #617C8C; }
            .toast-warning .toast-icon { background: rgba(163, 145, 112, 0.1); color: #A39170; }
            .toast-error .toast-icon { background: rgba(136, 20, 8, 0.1); color: #881408; }

            .toast-text {
                flex: 1;
            }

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

            .toast-close:hover {
                color: #121212;
            }
        `;
        document.head.appendChild(styles);
    }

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
        success: '✓',
        info: 'ℹ',
        warning: '⚠',
        error: '✕'
    };
    return icons[type] || icons.info;
}

/**
 * Modal system
 */
function showModal(title, content) {
    // Remove existing modal
    const existingModal = document.querySelector('.modal-overlay');
    if (existingModal) {
        existingModal.remove();
    }

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-container">
            <div class="modal-header">
                <h3 class="modal-title">${title}</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">
                <p>${content}</p>
            </div>
            <div class="modal-footer">
                <button class="modal-btn secondary">Cancel</button>
                <button class="modal-btn primary">Continue</button>
            </div>
        </div>
    `;

    // Add modal styles if not already present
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

            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }

            .modal-container {
                background: #fff;
                border-radius: 16px;
                width: 90%;
                max-width: 500px;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
                animation: scaleIn 0.3s ease;
            }

            @keyframes scaleIn {
                from {
                    transform: scale(0.95);
                    opacity: 0;
                }
                to {
                    transform: scale(1);
                    opacity: 1;
                }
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

            .modal-close:hover {
                color: #121212;
            }

            .modal-body {
                padding: 24px;
                color: #45515C;
                line-height: 1.6;
            }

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
                background: #617C8C;
                color: #fff;
                border: none;
            }

            .modal-btn.primary:hover {
                background: #4C6C5A;
            }

            .modal-btn.secondary {
                background: #fff;
                color: #45515C;
                border: 1px solid #E5E7EB;
            }

            .modal-btn.secondary:hover {
                background: #F8F9FA;
            }
        `;
        document.head.appendChild(styles);
    }

    document.body.appendChild(modal);

    // Close handlers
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
        showToast('Action', 'This action would be processed...', 'success');
        closeModal();
    });
}

/**
 * Format currency (RWF)
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-RW', {
        style: 'currency',
        currency: 'RWF',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

/**
 * Format relative time
 */
function formatRelativeTime(date) {
    const now = new Date();
    const diff = now - new Date(date);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;

    return new Date(date).toLocaleDateString('en-RW', {
        month: 'short',
        day: 'numeric'
    });
}

// Export functions for potential external use
window.TMS = {
    showToast,
    showModal,
    formatCurrency,
    formatRelativeTime
};
