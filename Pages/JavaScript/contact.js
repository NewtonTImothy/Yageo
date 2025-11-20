// Contact Form JavaScript
// Handles contact form submissions and connects to backend API

document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.querySelector('.contact-form');
    
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactFormSubmit);
        setupContactFormValidation();
    }
});

// Form validation functions
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePhone(phone) {
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{8,}$/;
    return phoneRegex.test(phone);
}

function validateRequiredField(value) {
    return value.trim() !== '';
}

function showFieldError(field, message) {
    const formGroup = field.closest('.form-group') || field.parentElement;
    formGroup.classList.add('error');
    
    // Remove existing error message
    const existingError = formGroup.querySelector('.error-text');
    if (existingError) {
        existingError.remove();
    }
    
    // Add new error message
    const errorText = document.createElement('span');
    errorText.className = 'error-text';
    errorText.textContent = message;
    formGroup.appendChild(errorText);
}

function clearFieldError(field) {
    const formGroup = field.closest('.form-group') || field.parentElement;
    formGroup.classList.remove('error');
    
    const errorText = formGroup.querySelector('.error-text');
    if (errorText) {
        errorText.remove();
    }
}

// Contact form validation
function validateContactForm() {
    let isValid = true;
    const requiredFields = [
        { field: document.getElementById('name'), name: 'Name' },
        { field: document.getElementById('email'), name: 'Email' },
        { field: document.getElementById('subject'), name: 'Subject' },
        { field: document.getElementById('message'), name: 'Message' }
    ];
    
    // Clear all previous errors
    requiredFields.forEach(({ field }) => {
        if (field) clearFieldError(field);
    });
    
    // Validate required fields
    requiredFields.forEach(({ field, name }) => {
        if (!field || !validateRequiredField(field.value)) {
            showFieldError(field, `${name} is required`);
            isValid = false;
        }
    });
    
    // Validate email
    const emailField = document.getElementById('email');
    if (emailField && emailField.value && !validateEmail(emailField.value)) {
        showFieldError(emailField, 'Please enter a valid email address');
        isValid = false;
    }
    
    return isValid;
}

// Setup real-time validation
function setupContactFormValidation() {
    const fields = ['name', 'email', 'subject', 'message'];
    
    fields.forEach(fieldName => {
        const field = document.getElementById(fieldName);
        if (field) {
            field.addEventListener('blur', function() {
                if (this.value.trim() === '') {
                    showFieldError(this, `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`);
                } else {
                    clearFieldError(this);
                }
            });
            
            field.addEventListener('input', function() {
                if (this.value.trim() !== '') {
                    clearFieldError(this);
                }
            });
            
            // Special validation for email
            if (fieldName === 'email') {
                field.addEventListener('blur', function() {
                    if (this.value && !validateEmail(this.value)) {
                        showFieldError(this, 'Please enter a valid email address');
                    }
                });
            }
        }
    });
}

// Show loading state
function showLoading(form) {
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading-spinner"></span> Sending...';
}

// Hide loading state
function hideLoading(form, originalText = 'Send Message') {
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
}

// Show success message
function showSuccessMessage(message) {
    // Create success message element
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
        <div class="success-content">
            <span class="success-icon">✓</span>
            <h3>Message Sent Successfully!</h3>
            <p>${message}</p>
            <button class="close-success" onclick="this.parentElement.parentElement.remove()">Close</button>
        </div>
    `;
    
    // Add to page
    document.body.appendChild(successDiv);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (successDiv.parentElement) {
            successDiv.remove();
        }
    }, 5000);
}

// Show error message
function showErrorMessage(message) {
    // Create error message element
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `
        <div class="error-content">
            <span class="error-icon">✗</span>
            <h3>Error</h3>
            <p>${message}</p>
            <button class="close-error" onclick="this.parentElement.parentElement.remove()">Close</button>
        </div>
    `;
    
    // Add to page
    document.body.appendChild(errorDiv);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentElement) {
            errorDiv.remove();
        }
    }, 5000);
}

// Handle contact form submission
async function handleContactFormSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    
    // Validate form
    if (!validateContactForm()) {
        showErrorMessage('Please correct the errors in the form.');
        return;
    }
    
    // Show loading state
    showLoading(form);
    
    // Collect form data
    const formData = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone')?.value.trim() || '',
        subject: document.getElementById('subject').value.trim(),
        message: document.getElementById('message').value.trim(),
        source_page: 'contact.html'
    };
    
    try {
        // Send to PHP handler using API class
        const api = new API();
        const result = await api.submitContactForm(formData);
        
        if (result.success) {
            // Show consistent success modal
            UI.showSuccess({
                title: 'Message Sent Successfully',
                message: result.message || 'Thank you for your message. We will get back to you soon!'
            });
            
            // Reset form
            form.reset();
            
            // Clear any error states
            const fields = ['name', 'email', 'subject', 'message'];
            fields.forEach(fieldName => {
                const field = document.getElementById(fieldName);
                if (field) clearFieldError(field);
            });
            
        } else {
            UI.showError({
                title: 'Submission Error',
                message: result.error || 'Failed to send message. Please try again.'
            });
        }
        
    } catch (error) {
        console.error('Error submitting contact form:', error);
        UI.showError({
            title: 'Network Error',
            message: 'Please check your connection and try again.'
        });
    } finally {
        // Hide loading state
        hideLoading(form);
    }
}

// Add CSS for success/error messages
const style = document.createElement('style');
style.textContent = `
    .success-message, .error-message {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 1000;
        max-width: 400px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideIn 0.3s ease-out;
    }
    
    .success-message {
        background: #d4edda;
        border: 1px solid #c3e6cb;
        color: #155724;
    }
    
    .error-message {
        background: #f8d7da;
        border: 1px solid #f5c6cb;
        color: #721c24;
    }
    
    .success-content, .error-content {
        padding: 20px;
        text-align: center;
    }
    
    .success-icon, .error-icon {
        font-size: 24px;
        font-weight: bold;
        display: block;
        margin-bottom: 10px;
    }
    
    .success-content h3, .error-content h3 {
        margin: 0 0 10px 0;
        font-size: 18px;
    }
    
    .success-content p, .error-content p {
        margin: 0 0 15px 0;
        line-height: 1.4;
    }
    
    .close-success, .close-error {
        background: none;
        border: 1px solid currentColor;
        color: inherit;
        padding: 8px 16px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 14px;
    }
    
    .close-success:hover, .close-error:hover {
        background: rgba(0,0,0,0.1);
    }
    
    .loading-spinner {
        display: inline-block;
        width: 16px;
        height: 16px;
        border: 2px solid #ffffff;
        border-radius: 50%;
        border-top-color: transparent;
        animation: spin 1s ease-in-out infinite;
        margin-right: 8px;
    }
    
    @keyframes spin {
        to { transform: rotate(360deg); }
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
    
    .error-text {
        color: #dc3545;
        font-size: 12px;
        margin-top: 4px;
        display: block;
    }
    
    .form-group.error input,
    .form-group.error textarea {
        border-color: #dc3545;
    }
`;
document.head.appendChild(style);
