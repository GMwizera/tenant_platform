/**
 * TMS Send Reminder Page JavaScript
 * Handles multi-step form, recipient selection, preview, and sending
 */

document.addEventListener('DOMContentLoaded', function() {
    initStepNavigation();
    initRecipientSelection();
    initTemplateSelection();
    initMessageEditor();
    initScheduleOptions();
    initPreview();
    initVariableTags();
});

// State
let currentStep = 1;
const totalSteps = 3;

/**
 * Step Navigation
 */
function initStepNavigation() {
    const nextBtn = document.getElementById('nextStep');
    const prevBtn = document.getElementById('prevStep');
    const panelBadge = document.querySelector('.panel-badge');

    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            if (currentStep < totalSteps) {
                goToStep(currentStep + 1);
            } else {
                sendReminders();
            }
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            if (currentStep > 1) {
                goToStep(currentStep - 1);
            }
        });
    }
}

function goToStep(step) {
    // Hide all steps
    document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));

    // Show target step
    const targetStep = document.getElementById(`step${step}`);
    if (targetStep) {
        targetStep.classList.add('active');
    }

    // Update current step
    currentStep = step;

    // Update UI
    updateStepUI();
    updateSummary();
}

function updateStepUI() {
    const nextBtn = document.getElementById('nextStep');
    const prevBtn = document.getElementById('prevStep');
    const panelBadge = document.querySelector('.panel-badge');

    // Update badge
    if (panelBadge) {
        panelBadge.textContent = `Step ${currentStep} of ${totalSteps}`;
    }

    // Update prev button
    if (prevBtn) {
        prevBtn.disabled = currentStep === 1;
    }

    // Update next button
    if (nextBtn) {
        if (currentStep === totalSteps) {
            nextBtn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="22" y1="2" x2="11" y2="13"/>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
                Send Reminders
            `;
        } else {
            nextBtn.innerHTML = `
                Next
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="9 18 15 12 9 6"/>
                </svg>
            `;
        }
    }
}

/**
 * Recipient Selection
 */
function initRecipientSelection() {
    const recipientOptions = document.querySelectorAll('input[name="recipientType"]');
    const propertySelector = document.getElementById('propertySelector');
    const tenantSelector = document.getElementById('tenantSelector');

    recipientOptions.forEach(option => {
        option.addEventListener('change', function() {
            // Hide all selectors
            if (propertySelector) propertySelector.classList.add('hidden');
            if (tenantSelector) tenantSelector.classList.add('hidden');

            // Show appropriate selector
            if (this.value === 'property' && propertySelector) {
                propertySelector.classList.remove('hidden');
            } else if (this.value === 'selected' && tenantSelector) {
                tenantSelector.classList.remove('hidden');
            }

            updateSelectedCount();
            updatePreview();
        });
    });

    // Property checkboxes
    document.querySelectorAll('.property-checkbox input').forEach(checkbox => {
        checkbox.addEventListener('change', updateSelectedCount);
    });

    // Tenant checkboxes
    document.querySelectorAll('.tenant-checkbox input').forEach(checkbox => {
        checkbox.addEventListener('change', updateSelectedCount);
    });

    // Tenant search
    const tenantSearchInput = document.getElementById('tenantSearchInput');
    if (tenantSearchInput) {
        tenantSearchInput.addEventListener('input', function() {
            const query = this.value.toLowerCase();
            document.querySelectorAll('.tenant-checkbox').forEach(item => {
                const name = item.querySelector('.tenant-name').textContent.toLowerCase();
                const unit = item.querySelector('.tenant-unit').textContent.toLowerCase();
                if (name.includes(query) || unit.includes(query)) {
                    item.style.display = '';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    }
}

function updateSelectedCount() {
    const selectedType = document.querySelector('input[name="recipientType"]:checked')?.value;
    let count = 0;
    let label = '';

    switch (selectedType) {
        case 'upcoming':
            count = 23;
            label = 'Upcoming due dates';
            break;
        case 'overdue':
            count = 15;
            label = 'Overdue payments';
            break;
        case 'property':
            const selectedProperties = document.querySelectorAll('.property-checkbox input:checked');
            count = 0;
            selectedProperties.forEach(prop => {
                const countText = prop.closest('.property-checkbox').querySelector('.property-count').textContent;
                count += parseInt(countText) || 0;
            });
            label = 'By property';
            // Update the option count display
            const propertyOptionCount = document.querySelector('input[value="property"]').closest('.recipient-option').querySelector('.option-count');
            if (propertyOptionCount) {
                propertyOptionCount.textContent = count > 0 ? `${count} tenants selected` : 'Select property below';
            }
            break;
        case 'selected':
            const selectedTenants = document.querySelectorAll('.tenant-checkbox input:checked');
            count = selectedTenants.length;
            label = 'Selected tenants';
            // Update the option count display
            const selectedOptionCount = document.querySelector('input[value="selected"]').closest('.recipient-option').querySelector('.option-count');
            if (selectedOptionCount) {
                selectedOptionCount.textContent = `${count} selected`;
            }
            break;
        case 'all':
            count = 198;
            label = 'All tenants';
            break;
    }

    // Update summary
    const summaryRecipients = document.getElementById('summaryRecipients');
    if (summaryRecipients) {
        summaryRecipients.textContent = `${count} tenants (${label})`;
    }
}

/**
 * Template Selection
 */
function initTemplateSelection() {
    const templateSelect = document.getElementById('templateSelect');
    const subjectInput = document.getElementById('reminderSubject');
    const messageTextarea = document.getElementById('reminderMessage');

    const templates = {
        standard: {
            subject: 'Payment Reminder - {{month}} Rent',
            message: `Dear {{tenant_name}},

This is a friendly reminder that your rent payment of {{amount}} for {{property_name}}, Unit {{unit_name}} is due on {{due_date}}.

Please ensure payment is made by the due date to avoid any late fees.

To submit your payment proof, please click the link below:
{{payment_link}}

If you have already made your payment, please disregard this message.

Thank you for your cooperation.

Best regards,
{{organization_name}}`
        },
        friendly: {
            subject: 'Quick Reminder: {{month}} Rent Payment',
            message: `Hi {{tenant_name}},

Just a quick reminder that your rent payment of {{amount}} is coming up on {{due_date}}.

You can easily submit your payment proof here:
{{payment_link}}

Let us know if you have any questions!

Best,
{{organization_name}}`
        },
        urgent: {
            subject: 'URGENT: Payment Due Tomorrow - {{month}} Rent',
            message: `Dear {{tenant_name}},

This is an urgent reminder that your rent payment of {{amount}} for {{property_name}}, Unit {{unit_name}} is due TOMORROW ({{due_date}}).

Please make your payment immediately to avoid late fees and potential service interruptions.

Submit your payment proof here:
{{payment_link}}

If you have any questions or concerns, please contact us immediately.

Thank you,
{{organization_name}}`
        },
        overdue: {
            subject: 'OVERDUE: Immediate Payment Required - {{month}} Rent',
            message: `Dear {{tenant_name}},

Your rent payment of {{amount}} for {{property_name}}, Unit {{unit_name}} was due on {{due_date}} and is now OVERDUE.

Please make your payment immediately to avoid additional late fees and further action.

Total amount due: {{amount}}
Late fee: As per your contract terms

Submit your payment proof here:
{{payment_link}}

If you have already made this payment, please submit your proof immediately. If you are experiencing financial difficulties, please contact us to discuss payment arrangements.

Regards,
{{organization_name}}`
        },
        custom: {
            subject: '',
            message: ''
        }
    };

    if (templateSelect) {
        templateSelect.addEventListener('change', function() {
            const template = templates[this.value];
            if (template && this.value !== 'custom') {
                if (subjectInput) subjectInput.value = template.subject;
                if (messageTextarea) messageTextarea.value = template.message;
            }
            updatePreview();
            updateSummary();
        });
    }

    // Update preview on input
    if (subjectInput) {
        subjectInput.addEventListener('input', updatePreview);
    }

    if (messageTextarea) {
        messageTextarea.addEventListener('input', updatePreview);
    }
}

/**
 * Message Editor
 */
function initMessageEditor() {
    const boldBtn = document.querySelector('.toolbar-btn[title="Bold"]');
    const italicBtn = document.querySelector('.toolbar-btn[title="Italic"]');
    const messageTextarea = document.getElementById('reminderMessage');

    if (boldBtn && messageTextarea) {
        boldBtn.addEventListener('click', function() {
            wrapSelection(messageTextarea, '**', '**');
        });
    }

    if (italicBtn && messageTextarea) {
        italicBtn.addEventListener('click', function() {
            wrapSelection(messageTextarea, '_', '_');
        });
    }
}

function wrapSelection(textarea, before, after) {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selected = text.substring(start, end);

    textarea.value = text.substring(0, start) + before + selected + after + text.substring(end);
    textarea.focus();
    textarea.setSelectionRange(start + before.length, end + before.length);
}

/**
 * Variable Tags
 */
function initVariableTags() {
    const variableTags = document.querySelectorAll('.variable-tag');
    const messageTextarea = document.getElementById('reminderMessage');

    variableTags.forEach(tag => {
        tag.addEventListener('click', function() {
            const variable = this.getAttribute('data-var');
            if (messageTextarea && variable) {
                const start = messageTextarea.selectionStart;
                const text = messageTextarea.value;
                messageTextarea.value = text.substring(0, start) + variable + text.substring(start);
                messageTextarea.focus();
                messageTextarea.setSelectionRange(start + variable.length, start + variable.length);
                updatePreview();
            }
        });
    });
}

/**
 * Schedule Options
 */
function initScheduleOptions() {
    const sendTimeOptions = document.querySelectorAll('input[name="sendTime"]');
    const schedulePicker = document.getElementById('schedulePicker');

    sendTimeOptions.forEach(option => {
        option.addEventListener('change', function() {
            if (this.value === 'scheduled' && schedulePicker) {
                schedulePicker.classList.remove('hidden');
            } else if (schedulePicker) {
                schedulePicker.classList.add('hidden');
            }
            updateSummary();
        });
    });

    // Set default date to tomorrow
    const scheduleDate = document.getElementById('scheduleDate');
    if (scheduleDate) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        scheduleDate.value = tomorrow.toISOString().split('T')[0];
        scheduleDate.addEventListener('change', updateSummary);
    }

    const scheduleTime = document.getElementById('scheduleTime');
    if (scheduleTime) {
        scheduleTime.addEventListener('change', updateSummary);
    }
}

/**
 * Preview
 */
function initPreview() {
    updatePreview();
}

function updatePreview() {
    const subjectInput = document.getElementById('reminderSubject');
    const messageTextarea = document.getElementById('reminderMessage');
    const previewSubject = document.getElementById('previewSubject');
    const previewBody = document.getElementById('previewBody');

    // Sample data for preview
    const sampleData = {
        '{{tenant_name}}': 'Marie Uwimana',
        '{{amount}}': 'RWF 450,000',
        '{{property_name}}': 'Kigali Heights',
        '{{unit_name}}': 'F3-02',
        '{{due_date}}': 'March 28, 2024',
        '{{month}}': 'March',
        '{{organization_name}}': 'Kigali Properties Ltd',
        '{{payment_link}}': '#'
    };

    if (subjectInput && previewSubject) {
        let subject = subjectInput.value;
        Object.keys(sampleData).forEach(key => {
            subject = subject.replace(new RegExp(key.replace(/[{}]/g, '\\$&'), 'g'), sampleData[key]);
        });
        previewSubject.textContent = subject;
    }

    if (messageTextarea && previewBody) {
        let message = messageTextarea.value;
        Object.keys(sampleData).forEach(key => {
            message = message.replace(new RegExp(key.replace(/[{}]/g, '\\$&'), 'g'), sampleData[key]);
        });

        // Convert to HTML
        message = message
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/_(.*?)_/g, '<em>$1</em>')
            .replace(/{{payment_link}}/g, '<a href="#" class="payment-link-preview">Submit Payment Proof</a>')
            .split('\n\n').map(p => `<p>${p}</p>`).join('');

        previewBody.innerHTML = message;
    }
}

/**
 * Update Summary
 */
function updateSummary() {
    // Recipients (already handled in updateSelectedCount)
    updateSelectedCount();

    // Template
    const templateSelect = document.getElementById('templateSelect');
    const summaryTemplate = document.getElementById('summaryTemplate');
    if (templateSelect && summaryTemplate) {
        const selectedOption = templateSelect.options[templateSelect.selectedIndex];
        summaryTemplate.textContent = selectedOption.text;
    }

    // Language
    const selectedLanguage = document.querySelector('input[name="language"]:checked');
    const summaryLanguage = document.getElementById('summaryLanguage');
    if (selectedLanguage && summaryLanguage) {
        const languages = { en: 'English', fr: 'Fran??ais', rw: 'Kinyarwanda' };
        summaryLanguage.textContent = languages[selectedLanguage.value] || 'English';
    }

    // Delivery
    const sendTime = document.querySelector('input[name="sendTime"]:checked');
    const summaryDelivery = document.getElementById('summaryDelivery');
    if (sendTime && summaryDelivery) {
        if (sendTime.value === 'now') {
            summaryDelivery.textContent = 'Send immediately';
        } else {
            const date = document.getElementById('scheduleDate')?.value;
            const time = document.getElementById('scheduleTime')?.value;
            if (date && time) {
                const dateObj = new Date(`${date}T${time}`);
                summaryDelivery.textContent = `Scheduled for ${dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at ${time}`;
            }
        }
    }
}

/**
 * Send Reminders
 */
function sendReminders() {
    const selectedType = document.querySelector('input[name="recipientType"]:checked')?.value;
    let recipientCount = 0;

    switch (selectedType) {
        case 'upcoming': recipientCount = 23; break;
        case 'overdue': recipientCount = 15; break;
        case 'property':
            document.querySelectorAll('.property-checkbox input:checked').forEach(prop => {
                const countText = prop.closest('.property-checkbox').querySelector('.property-count').textContent;
                recipientCount += parseInt(countText) || 0;
            });
            break;
        case 'selected':
            recipientCount = document.querySelectorAll('.tenant-checkbox input:checked').length;
            break;
        case 'all': recipientCount = 198; break;
    }

    if (recipientCount === 0) {
        showToast('Error', 'Please select at least one recipient', 'error');
        return;
    }

    // Show sending state
    const nextBtn = document.getElementById('nextStep');
    if (nextBtn) {
        nextBtn.disabled = true;
        nextBtn.innerHTML = `
            <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10" stroke-dasharray="60" stroke-dashoffset="20"/>
            </svg>
            Sending...
        `;
    }

    // Simulate sending
    setTimeout(() => {
        showToast('Success', `Payment reminders sent to ${recipientCount} tenants successfully!`, 'success');

        // Reset button
        if (nextBtn) {
            nextBtn.disabled = false;
            nextBtn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="22" y1="2" x2="11" y2="13"/>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
                Send Reminders
            `;
        }

        // Optionally redirect or reset form
        // window.location.href = 'index.html';
    }, 2000);
}

/**
 * Toast notification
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
            .spinner { animation: spin 1s linear infinite; }
            @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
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
    const icons = { success: '???', info: '???', warning: '???', error: '??' };
    return icons[type] || icons.info;
}
