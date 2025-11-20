// Book Us Now JavaScript

// DOM Elements
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanes = document.querySelectorAll('.tab-pane');
const trainingForm = document.getElementById('trainingForm');
const servicesForm = document.getElementById('servicesForm');

// Tab Switching Functionality
function switchTab(tabName) {
    console.log('Switching to tab:', tabName);
    
    // Remove active class from all tabs and panes
    tabButtons.forEach(btn => {
        btn.classList.remove('active');
        console.log('Removed active from button:', btn.textContent.trim());
    });
    
    tabPanes.forEach(pane => {
        pane.classList.remove('active');
        console.log('Removed active from pane:', pane.id);
    });
    
    // Add active class to selected tab and pane
    const activeTab = document.querySelector(`[data-tab="${tabName}"]`);
    const activePane = document.getElementById(`${tabName}-tab`);
    
    console.log('Active tab element:', activeTab);
    console.log('Active pane element:', activePane);
    
    if (activeTab && activePane) {
        activeTab.classList.add('active');
        activePane.classList.add('active');
        console.log('Successfully switched to tab:', tabName);
        
        // Trigger a custom event for any additional functionality
        const event = new CustomEvent('tabChanged', { detail: { tabName } });
        document.dispatchEvent(event);
    } else {
        console.error('Tab or pane not found:', { tabName, activeTab, activePane });
    }
}

// Form Validation Functions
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
    const formGroup = field.closest('.form-group');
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
    const formGroup = field.closest('.form-group');
    formGroup.classList.remove('error');
    
    const errorText = formGroup.querySelector('.error-text');
    if (errorText) {
        errorText.remove();
    }
}

// Training Form Validation
function validateTrainingForm() {
    let isValid = true;
    const requiredFields = [
        { field: document.getElementById('trainingType'), name: 'Training Type' },
        { field: document.getElementById('preferredDate'), name: 'Preferred Date' },
        { field: document.getElementById('participantCount'), name: 'Number of Participants' },
        { field: document.getElementById('fullName'), name: 'Full Name' },
        { field: document.getElementById('email'), name: 'Email Address' },
        { field: document.getElementById('phone'), name: 'Phone Number' },
        { field: document.getElementById('province'), name: 'Province' }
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
    
    // Validate phone
    const phoneField = document.getElementById('phone');
    if (phoneField && phoneField.value && !validatePhone(phoneField.value)) {
        showFieldError(phoneField, 'Please enter a valid phone number');
        isValid = false;
    }
    
    // Validate date (must be future date)
    const dateField = document.getElementById('preferredDate');
    if (dateField && dateField.value) {
        const selectedDate = new Date(dateField.value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (selectedDate < today) {
            showFieldError(dateField, 'Please select a future date');
            isValid = false;
        }
    }
    
    return isValid;
}

// Services Form Validation
function validateServicesForm() {
    let isValid = true;
    const requiredFields = [
        { field: document.getElementById('serviceType'), name: 'Service Type' },
        { field: document.getElementById('serviceDescription'), name: 'Service Requirements' },
        { field: document.getElementById('businessNameService'), name: 'Business Name' },
        { field: document.getElementById('businessTypeService'), name: 'Business Type' },
        { field: document.getElementById('contactName'), name: 'Contact Person Name' },
        { field: document.getElementById('contactEmail'), name: 'Email Address' },
        { field: document.getElementById('contactPhone'), name: 'Phone Number' }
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
    const emailField = document.getElementById('contactEmail');
    if (emailField && emailField.value && !validateEmail(emailField.value)) {
        showFieldError(emailField, 'Please enter a valid email address');
        isValid = false;
    }
    
    // Validate phone
    const phoneField = document.getElementById('contactPhone');
    if (phoneField && phoneField.value && !validatePhone(phoneField.value)) {
        showFieldError(phoneField, 'Please enter a valid phone number');
        isValid = false;
    }
    
    return isValid;
}

// Show Success Modal for Training Form
function showTrainingSuccessModal(bookingData) {
    // Populate modal with booking data
    document.getElementById('trainingTypeSuccess').textContent = bookingData.trainingType || 'Not specified';
    document.getElementById('trainingDateSuccess').textContent = bookingData.date || 'Not specified';
    document.getElementById('participantsSuccess').textContent = bookingData.participants || 'Not specified';
    document.getElementById('trainingContactSuccess').textContent = `We will contact you at ${bookingData.email} or ${bookingData.phone}`;
    
    // Show the modal
    const modal = document.getElementById('trainingSuccessModal');
    modal.classList.add('show');
    
    // Add event listener for OK button
    const okBtn = document.getElementById('trainingSuccessOkBtn');
    okBtn.addEventListener('click', function() {
        modal.classList.remove('show');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    });
    
    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.classList.remove('show');
            setTimeout(() => {
                modal.style.display = 'none';
            }, 300);
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', function closeModal(e) {
        if (e.key === 'Escape') {
            modal.classList.remove('show');
            setTimeout(() => {
                modal.style.display = 'none';
            }, 300);
            document.removeEventListener('keydown', closeModal);
        }
    });
}

// Show Success Modal for Services Form
function showServicesSuccessModal(bookingData) {
    // Populate modal with booking data
    document.getElementById('serviceTypeSuccess').textContent = bookingData.serviceType || 'Not specified';
    document.getElementById('businessNameSuccess').textContent = bookingData.businessName || 'Not specified';
    document.getElementById('servicesContactSuccess').textContent = `We will contact you at ${bookingData.contactEmail} or ${bookingData.contactPhone}`;
    
    // Show the modal
    const modal = document.getElementById('servicesSuccessModal');
    modal.classList.add('show');
    
    // Add event listener for OK button
    const okBtn = document.getElementById('servicesSuccessOkBtn');
    okBtn.addEventListener('click', function() {
        modal.classList.remove('show');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    });
    
    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.classList.remove('show');
            setTimeout(() => {
                modal.style.display = 'none';
            }, 300);
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', function closeModal(e) {
        if (e.key === 'Escape') {
            modal.classList.remove('show');
            setTimeout(() => {
                modal.style.display = 'none';
            }, 300);
            document.removeEventListener('keydown', closeModal);
        }
    });
}

// Show Loading State
function showLoading(form) {
    form.classList.add('loading');
    const submitBtn = form.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Processing...';
    submitBtn.disabled = true;
    
    return { submitBtn, originalText };
}

function hideLoading(form, { submitBtn, originalText }) {
    form.classList.remove('loading');
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
}

// Handle Training Form Submission
async function handleTrainingFormSubmit(event) {
    event.preventDefault();
    
    if (!validateTrainingForm()) {
        return;
    }
    
    const form = event.target;
    const loadingState = showLoading(form);
    
    try {
        const formData = new FormData(form);
        
        // Map form data to match backend API expectations
        const bookingData = {
            trainingType: formData.get('trainingType'),
            preferredDate: formData.get('preferredDate'),
            participantCount: formData.get('participantCount'),
            fullName: formData.get('fullName'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            province: formData.get('province'),
            trainingVenue: formData.get('trainingVenue') || '',
            trainingRequirements: formData.get('trainingRequirements') || '',
            businessName: formData.get('businessName') || '',
            city: formData.get('city') || '',
            experienceLevel: formData.get('experienceLevel') || '',
            businessType: formData.get('businessType') || '',
            additionalNotes: formData.get('additionalNotes') || ''
        };
        
        console.log('Training Booking Data:', bookingData);
        
        // Send to backend API using the API class
        const api = new API();
        console.log('API instance created:', api);
        console.log('API base URL:', api.baseURL);
        console.log('Sending training booking to API...');
        
        const result = await api.submitTrainingBooking(bookingData);
        console.log('Training Booking API Response:', result);
        
        if (result.success) {
            // Unified success modal
            UI.showSuccess({
                title: 'Booking Submitted',
                message: `We will contact you at ${bookingData.email} or ${bookingData.phone}`
            });
            
            // Reset form
            form.reset();
            
            // Clear localStorage
            localStorage.removeItem('trainingForm');
        } else {
            UI.showError({ title: 'Submission Error', message: result.message || 'Failed to create booking. Please try again.' });
        }
        
    } catch (error) {
        console.error('Error submitting training booking:', error);
        console.error('Error details:', error.message);
        
        // Show more specific error messages
        if (error.message.includes('fetch')) {
            UI.showError({ title: 'Network Error', message: 'Please check your connection and try again.' });
        } else if (error.message.includes('Failed to fetch')) {
            UI.showError({ title: 'Connection Error', message: 'Unable to connect to server. Please ensure you are accessing the page via localhost.' });
        } else {
            UI.showError({ title: 'Error', message: 'Error: ' + error.message });
        }
    } finally {
        hideLoading(form, loadingState);
    }
}

// Handle Services Form Submission
async function handleServicesFormSubmit(event) {
    event.preventDefault();
    
    if (!validateServicesForm()) {
        return;
    }
    
    const form = event.target;
    const loadingState = showLoading(form);
    
    try {
        const formData = new FormData(form);
        
        // Map form data to match backend API expectations
        const serviceData = {
            serviceType: formData.get('serviceType'),
            serviceDescription: formData.get('serviceDescription'),
            businessName: formData.get('businessNameService'),
            businessTypeService: formData.get('businessTypeService'),
            contactName: formData.get('contactName'),
            contactEmail: formData.get('contactEmail'),
            contactPhone: formData.get('contactPhone'),
            serviceDuration: formData.get('serviceDuration') || '',
            urgency: formData.get('urgency') || '',
            businessAge: formData.get('businessAge') || '',
            employeeCount: formData.get('employeeCount') || '',
            businessAddress: formData.get('businessAddress') || '',
            contactPosition: formData.get('contactPosition') || '',
            preferredContact: formData.get('preferredContact') || '',
            bestTime: formData.get('bestTime') || '',
            budgetRange: formData.get('budgetRange') || '',
            startDate: formData.get('startDate') || '',
            additionalInfo: formData.get('additionalInfo') || ''
        };
        
        console.log('Service Booking Data:', serviceData);
        
        // Send to service booking API using the API class
        const api = new API();
        console.log('API instance created:', api);
        console.log('API base URL:', api.baseURL);
        console.log('Sending service booking to API...');
        
        const result = await api.submitServiceBooking(serviceData);
        console.log('Service Booking API Response:', result);
        
        if (result.success) {
            UI.showSuccess({
                title: 'Request Submitted',
                message: `We will contact you at ${serviceData.contactEmail} or ${serviceData.contactPhone}`
            });
            
            // Reset form
            form.reset();
            
            // Clear localStorage
            localStorage.removeItem('servicesForm');
        } else {
            UI.showError({ title: 'Submission Error', message: result.message || 'Failed to submit service request. Please try again.' });
        }
        
    } catch (error) {
        console.error('Error submitting service request:', error);
        console.error('Error details:', error.message);
        
        // Show more specific error messages
        if (error.message.includes('fetch')) {
            UI.showError({ title: 'Network Error', message: 'Please check your connection and try again.' });
        } else if (error.message.includes('Failed to fetch')) {
            UI.showError({ title: 'Connection Error', message: 'Unable to connect to server. Please ensure you are accessing the page via localhost.' });
        } else {
            UI.showError({ title: 'Error', message: 'Error: ' + error.message });
        }
    } finally {
        hideLoading(form, loadingState);
    }
}

// Real-time validation
function setupRealTimeValidation() {
    const inputs = document.querySelectorAll('input, select, textarea');
    
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            // Clear error when user starts typing
            clearFieldError(this);
            
            // Validate on blur
            if (this.hasAttribute('required') && !validateRequiredField(this.value)) {
                showFieldError(this, 'This field is required');
            }
            
            // Email validation
            if (this.type === 'email' && this.value && !validateEmail(this.value)) {
                showFieldError(this, 'Please enter a valid email address');
            }
            
            // Phone validation
            if (this.type === 'tel' && this.value && !validatePhone(this.value)) {
                showFieldError(this, 'Please enter a valid phone number');
            }
        });
        
        input.addEventListener('input', function() {
            // Clear error when user starts typing
            clearFieldError(this);
        });
    });
}

// Set minimum date for date inputs
function setupDateValidation() {
    const dateInputs = document.querySelectorAll('input[type="date"]');
    const today = new Date().toISOString().split('T')[0];
    
    dateInputs.forEach(input => {
        input.setAttribute('min', today);
    });
}

// Auto-fill venue based on province selection
function setupVenueAutoFill() {
    const provinceSelect = document.getElementById('province');
    const venueSelect = document.getElementById('trainingVenue');
    
    if (provinceSelect && venueSelect) {
        provinceSelect.addEventListener('change', function() {
            const province = this.value;
            const venueOptions = venueSelect.options;
            
            // Reset venue selection
            venueSelect.value = '';
            
            // Show/hide venue options based on province
            for (let i = 0; i < venueOptions.length; i++) {
                const option = venueOptions[i];
                if (option.value === '' || option.value === 'other') {
                    continue; // Keep default and "other" options
                }
                
                const venueText = option.textContent.toLowerCase();
                const provinceText = province.toLowerCase();
                
                if (venueText.includes(provinceText) || province === '') {
                    option.style.display = '';
                } else {
                    option.style.display = 'none';
                }
            }
        });
    }
}

// Show Reset Confirmation Modal
function showResetConfirmationModal(form) {
    // Create modal overlay
    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'reset-confirmation-modal';
    modalOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        backdrop-filter: blur(5px);
    `;

    // Create modal content
    const modalContent = document.createElement('div');
    modalContent.className = 'reset-confirmation-content';
    modalContent.style.cssText = `
        background: white;
        border-radius: 15px;
        padding: 30px;
        max-width: 450px;
        width: 90%;
        text-align: center;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        border: 3px solid #ffd600;
        position: relative;
        animation: modalSlideIn 0.3s ease-out;
    `;

    // Create warning icon
    const warningIcon = document.createElement('div');
    warningIcon.innerHTML = '⚠️';
    warningIcon.style.cssText = `
        font-size: 3rem;
        margin-bottom: 20px;
        animation: pulse 2s infinite;
    `;

    // Create title
    const title = document.createElement('h3');
    title.textContent = 'Reset Form';
    title.style.cssText = `
        color: #0a3970;
        font-family: 'Playfair Display', serif;
        font-size: 1.8rem;
        font-weight: 700;
        margin-bottom: 15px;
        margin-top: 0;
    `;

    // Create message
    const message = document.createElement('p');
    message.textContent = 'Are you sure you want to reset this form? All entered data will be permanently lost and cannot be recovered.';
    message.style.cssText = `
        color: #666;
        font-size: 1.1rem;
        line-height: 1.5;
        margin-bottom: 25px;
        margin-top: 0;
    `;

    // Create button container
    const buttonContainer = document.createElement('div');
    buttonContainer.style.cssText = `
        display: flex;
        gap: 15px;
        justify-content: center;
        flex-wrap: wrap;
    `;

    // Create Cancel button
    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = 'Cancel';
    cancelBtn.style.cssText = `
        background: #6c757d;
        color: white;
        border: none;
        padding: 12px 25px;
        border-radius: 8px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        min-width: 100px;
    `;

    // Create Reset button
    const resetBtn = document.createElement('button');
    resetBtn.textContent = 'Reset Form';
    resetBtn.style.cssText = `
        background: #dc3545;
        color: white;
        border: none;
        padding: 12px 25px;
        border-radius: 8px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        min-width: 100px;
    `;

    // Add hover effects
    cancelBtn.addEventListener('mouseenter', () => {
        cancelBtn.style.background = '#5a6268';
        cancelBtn.style.transform = 'translateY(-2px)';
    });
    cancelBtn.addEventListener('mouseleave', () => {
        cancelBtn.style.background = '#6c757d';
        cancelBtn.style.transform = 'translateY(0)';
    });

    resetBtn.addEventListener('mouseenter', () => {
        resetBtn.style.background = '#c82333';
        resetBtn.style.transform = 'translateY(-2px)';
    });
    resetBtn.addEventListener('mouseleave', () => {
        resetBtn.style.background = '#dc3545';
        resetBtn.style.transform = 'translateY(0)';
    });

    // Add click handlers
    cancelBtn.addEventListener('click', () => {
        closeResetModal();
    });

    resetBtn.addEventListener('click', () => {
        form.reset();
        closeResetModal();
        showResetSuccessMessage();
    });

    // Close modal when clicking outside
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            closeResetModal();
        }
    });

    // Close modal with Escape key
    const handleEscape = (e) => {
        if (e.key === 'Escape') {
            closeResetModal();
            document.removeEventListener('keydown', handleEscape);
        }
    };
    document.addEventListener('keydown', handleEscape);

    // Function to close modal
    function closeResetModal() {
        modalOverlay.style.animation = 'modalSlideOut 0.3s ease-in';
        setTimeout(() => {
            if (modalOverlay.parentNode) {
                modalOverlay.parentNode.removeChild(modalOverlay);
            }
        }, 300);
    }

    // Function to show reset success message
    function showResetSuccessMessage() {
        const successMessage = document.createElement('div');
        successMessage.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #28a745;
            color: white;
            padding: 15px 25px;
            border-radius: 8px;
            font-weight: 600;
            z-index: 10001;
            animation: slideInRight 0.5s ease-out;
            box-shadow: 0 4px 15px rgba(40, 167, 69, 0.3);
        `;
        successMessage.textContent = '✓ Form has been reset successfully';
        document.body.appendChild(successMessage);

        setTimeout(() => {
            successMessage.style.animation = 'slideOutRight 0.5s ease-in';
            setTimeout(() => {
                if (successMessage.parentNode) {
                    successMessage.parentNode.removeChild(successMessage);
                }
            }, 500);
        }, 3000);
    }

    // Assemble modal
    buttonContainer.appendChild(cancelBtn);
    buttonContainer.appendChild(resetBtn);
    modalContent.appendChild(warningIcon);
    modalContent.appendChild(title);
    modalContent.appendChild(message);
    modalContent.appendChild(buttonContainer);
    modalOverlay.appendChild(modalContent);

    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes modalSlideIn {
            from {
                opacity: 0;
                transform: scale(0.8) translateY(-50px);
            }
            to {
                opacity: 1;
                transform: scale(1) translateY(0);
            }
        }
        
        @keyframes modalSlideOut {
            from {
                opacity: 1;
                transform: scale(1) translateY(0);
            }
            to {
                opacity: 0;
                transform: scale(0.8) translateY(-50px);
            }
        }
        
        @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.1); }
        }
        
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);

    // Add modal to page
    document.body.appendChild(modalOverlay);
}

// Show Network Error Modal
function showNetworkErrorModal(formType) {
    // Create modal overlay
    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'network-error-modal';
    modalOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        backdrop-filter: blur(5px);
    `;

    // Create modal content
    const modalContent = document.createElement('div');
    modalContent.className = 'network-error-content';
    modalContent.style.cssText = `
        background: white;
        border-radius: 15px;
        padding: 30px;
        max-width: 500px;
        width: 90%;
        text-align: center;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        border: 3px solid #dc3545;
        position: relative;
        animation: modalSlideIn 0.3s ease-out;
    `;

    // Create error icon
    const errorIcon = document.createElement('div');
    errorIcon.innerHTML = '❌';
    errorIcon.style.cssText = `
        font-size: 3rem;
        margin-bottom: 20px;
        animation: shake 0.5s ease-in-out;
    `;

    // Create title
    const title = document.createElement('h3');
    title.textContent = 'Connection Error';
    title.style.cssText = `
        color: #dc3545;
        font-family: 'Playfair Display', serif;
        font-size: 1.8rem;
        font-weight: 700;
        margin-bottom: 15px;
        margin-top: 0;
    `;

    // Create message
    const message = document.createElement('p');
    message.textContent = 'We encountered a network connection issue while processing your request. Please check your internet connection and try again.';
    message.style.cssText = `
        color: #666;
        font-size: 1.1rem;
        line-height: 1.5;
        margin-bottom: 20px;
        margin-top: 0;
    `;

    // Create additional info
    const additionalInfo = document.createElement('div');
    additionalInfo.style.cssText = `
        background: #f8f9fa;
        border-radius: 8px;
        padding: 15px;
        margin-bottom: 25px;
        border-left: 4px solid #dc3545;
    `;
    
    const infoTitle = document.createElement('h4');
    infoTitle.textContent = 'What you can try:';
    infoTitle.style.cssText = `
        color: #333;
        font-size: 1rem;
        font-weight: 600;
        margin: 0 0 10px 0;
    `;
    
    const infoList = document.createElement('ul');
    infoList.style.cssText = `
        color: #666;
        font-size: 0.95rem;
        line-height: 1.4;
        margin: 0;
        padding-left: 20px;
        text-align: left;
    `;
    infoList.innerHTML = `
        <li>Check your internet connection</li>
        <li>Refresh the page and try again</li>
        <li>Contact us directly if the issue persists</li>
    `;
    
    additionalInfo.appendChild(infoTitle);
    additionalInfo.appendChild(infoList);

    // Create button container
    const buttonContainer = document.createElement('div');
    buttonContainer.style.cssText = `
        display: flex;
        gap: 15px;
        justify-content: center;
        flex-wrap: wrap;
    `;

    // Create Try Again button
    const tryAgainBtn = document.createElement('button');
    tryAgainBtn.textContent = 'Try Again';
    tryAgainBtn.style.cssText = `
        background: #007bff;
        color: white;
        border: none;
        padding: 12px 25px;
        border-radius: 8px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        min-width: 120px;
    `;

    // Create Contact Us button
    const contactBtn = document.createElement('button');
    contactBtn.textContent = 'Contact Us';
    contactBtn.style.cssText = `
        background: #6c757d;
        color: white;
        border: none;
        padding: 12px 25px;
        border-radius: 8px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        min-width: 120px;
    `;

    // Create Close button
    const closeBtn = document.createElement('button');
    closeBtn.textContent = 'Close';
    closeBtn.style.cssText = `
        background: #dc3545;
        color: white;
        border: none;
        padding: 12px 25px;
        border-radius: 8px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        min-width: 100px;
    `;

    // Add hover effects
    tryAgainBtn.addEventListener('mouseenter', () => {
        tryAgainBtn.style.background = '#0056b3';
        tryAgainBtn.style.transform = 'translateY(-2px)';
    });
    tryAgainBtn.addEventListener('mouseleave', () => {
        tryAgainBtn.style.background = '#007bff';
        tryAgainBtn.style.transform = 'translateY(0)';
    });

    contactBtn.addEventListener('mouseenter', () => {
        contactBtn.style.background = '#5a6268';
        contactBtn.style.transform = 'translateY(-2px)';
    });
    contactBtn.addEventListener('mouseleave', () => {
        contactBtn.style.background = '#6c757d';
        contactBtn.style.transform = 'translateY(0)';
    });

    closeBtn.addEventListener('mouseenter', () => {
        closeBtn.style.background = '#c82333';
        closeBtn.style.transform = 'translateY(-2px)';
    });
    closeBtn.addEventListener('mouseleave', () => {
        closeBtn.style.background = '#dc3545';
        closeBtn.style.transform = 'translateY(0)';
    });

    // Add click handlers
    tryAgainBtn.addEventListener('click', () => {
        closeNetworkErrorModal();
        // Retry the form submission
        setTimeout(() => {
            const form = formType === 'training' ? trainingForm : servicesForm;
            if (form) {
                form.dispatchEvent(new Event('submit', { bubbles: true }));
            }
        }, 500);
    });

    contactBtn.addEventListener('click', () => {
        closeNetworkErrorModal();
        // Redirect to contact page
        setTimeout(() => {
            window.location.href = 'contact.html';
        }, 300);
    });

    closeBtn.addEventListener('click', () => {
        closeNetworkErrorModal();
    });

    // Close modal when clicking outside
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            closeNetworkErrorModal();
        }
    });

    // Close modal with Escape key
    const handleEscape = (e) => {
        if (e.key === 'Escape') {
            closeNetworkErrorModal();
            document.removeEventListener('keydown', handleEscape);
        }
    };
    document.addEventListener('keydown', handleEscape);

    // Function to close modal
    function closeNetworkErrorModal() {
        modalOverlay.style.animation = 'modalSlideOut 0.3s ease-in';
        setTimeout(() => {
            if (modalOverlay.parentNode) {
                modalOverlay.parentNode.removeChild(modalOverlay);
            }
        }, 300);
    }

    // Assemble modal
    buttonContainer.appendChild(tryAgainBtn);
    buttonContainer.appendChild(contactBtn);
    buttonContainer.appendChild(closeBtn);
    modalContent.appendChild(errorIcon);
    modalContent.appendChild(title);
    modalContent.appendChild(message);
    modalContent.appendChild(additionalInfo);
    modalContent.appendChild(buttonContainer);
    modalOverlay.appendChild(modalContent);

    // Add CSS animations if not already present
    if (!document.querySelector('#network-error-animations')) {
        const style = document.createElement('style');
        style.id = 'network-error-animations';
        style.textContent = `
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-5px); }
                75% { transform: translateX(5px); }
            }
            
            @keyframes modalSlideIn {
                from {
                    opacity: 0;
                    transform: scale(0.8) translateY(-50px);
                }
                to {
                    opacity: 1;
                    transform: scale(1) translateY(0);
                }
            }
            
            @keyframes modalSlideOut {
                from {
                    opacity: 1;
                    transform: scale(1) translateY(0);
                }
                to {
                    opacity: 0;
                    transform: scale(0.8) translateY(-50px);
                }
            }
        `;
        document.head.appendChild(style);
    }

    // Add modal to page
    document.body.appendChild(modalOverlay);
}

// Show Custom Error Modal
function showCustomErrorModal(formType, errorMessage) {
    // Create modal overlay
    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'custom-error-modal';
    modalOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        backdrop-filter: blur(5px);
    `;

    // Create modal content
    const modalContent = document.createElement('div');
    modalContent.className = 'custom-error-content';
    modalContent.style.cssText = `
        background: white;
        border-radius: 15px;
        padding: 30px;
        max-width: 500px;
        width: 90%;
        text-align: center;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        border: 3px solid #dc3545;
        position: relative;
        animation: modalSlideIn 0.3s ease-out;
    `;

    // Create error icon
    const errorIcon = document.createElement('div');
    errorIcon.innerHTML = '❌';
    errorIcon.style.cssText = `
        font-size: 3rem;
        margin-bottom: 20px;
        animation: shake 0.5s ease-in-out;
    `;

    // Create title
    const title = document.createElement('h3');
    title.textContent = 'Submission Error';
    title.style.cssText = `
        color: #dc3545;
        font-family: 'Playfair Display', serif;
        font-size: 1.8rem;
        font-weight: 700;
        margin-bottom: 15px;
        margin-top: 0;
    `;

    // Create message
    const message = document.createElement('p');
    message.textContent = errorMessage;
    message.style.cssText = `
        color: #666;
        font-size: 1.1rem;
        line-height: 1.5;
        margin-bottom: 25px;
        margin-top: 0;
    `;

    // Create button container
    const buttonContainer = document.createElement('div');
    buttonContainer.style.cssText = `
        display: flex;
        gap: 15px;
        justify-content: center;
        flex-wrap: wrap;
    `;

    // Create Try Again button
    const tryAgainBtn = document.createElement('button');
    tryAgainBtn.textContent = 'Try Again';
    tryAgainBtn.style.cssText = `
        background: #007bff;
        color: white;
        border: none;
        padding: 12px 25px;
        border-radius: 8px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        min-width: 120px;
    `;

    // Create Contact Us button
    const contactBtn = document.createElement('button');
    contactBtn.textContent = 'Contact Us';
    contactBtn.style.cssText = `
        background: #6c757d;
        color: white;
        border: none;
        padding: 12px 25px;
        border-radius: 8px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        min-width: 120px;
    `;

    // Create Close button
    const closeBtn = document.createElement('button');
    closeBtn.textContent = 'Close';
    closeBtn.style.cssText = `
        background: #dc3545;
        color: white;
        border: none;
        padding: 12px 25px;
        border-radius: 8px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        min-width: 100px;
    `;

    // Add hover effects
    tryAgainBtn.addEventListener('mouseenter', () => {
        tryAgainBtn.style.background = '#0056b3';
        tryAgainBtn.style.transform = 'translateY(-2px)';
    });
    tryAgainBtn.addEventListener('mouseleave', () => {
        tryAgainBtn.style.background = '#007bff';
        tryAgainBtn.style.transform = 'translateY(0)';
    });

    contactBtn.addEventListener('mouseenter', () => {
        contactBtn.style.background = '#5a6268';
        contactBtn.style.transform = 'translateY(-2px)';
    });
    contactBtn.addEventListener('mouseleave', () => {
        contactBtn.style.background = '#6c757d';
        contactBtn.style.transform = 'translateY(0)';
    });

    closeBtn.addEventListener('mouseenter', () => {
        closeBtn.style.background = '#c82333';
        closeBtn.style.transform = 'translateY(-2px)';
    });
    closeBtn.addEventListener('mouseleave', () => {
        closeBtn.style.background = '#dc3545';
        closeBtn.style.transform = 'translateY(0)';
    });

    // Add click handlers
    tryAgainBtn.addEventListener('click', () => {
        closeCustomErrorModal();
        // Retry the form submission
        setTimeout(() => {
            const form = formType === 'training' ? trainingForm : servicesForm;
            if (form) {
                form.dispatchEvent(new Event('submit', { bubbles: true }));
            }
        }, 500);
    });

    contactBtn.addEventListener('click', () => {
        closeCustomErrorModal();
        // Redirect to contact page
        setTimeout(() => {
            window.location.href = 'contact.html';
        }, 300);
    });

    closeBtn.addEventListener('click', () => {
        closeCustomErrorModal();
    });

    // Close modal when clicking outside
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            closeCustomErrorModal();
        }
    });

    // Close modal with Escape key
    const handleEscape = (e) => {
        if (e.key === 'Escape') {
            closeCustomErrorModal();
            document.removeEventListener('keydown', handleEscape);
        }
    };
    document.addEventListener('keydown', handleEscape);

    // Function to close modal
    function closeCustomErrorModal() {
        modalOverlay.style.animation = 'modalSlideOut 0.3s ease-in';
        setTimeout(() => {
            if (modalOverlay.parentNode) {
                modalOverlay.parentNode.removeChild(modalOverlay);
            }
        }, 300);
    }

    // Assemble modal
    buttonContainer.appendChild(tryAgainBtn);
    buttonContainer.appendChild(contactBtn);
    buttonContainer.appendChild(closeBtn);
    modalContent.appendChild(errorIcon);
    modalContent.appendChild(title);
    modalContent.appendChild(message);
    modalContent.appendChild(buttonContainer);
    modalOverlay.appendChild(modalContent);

    // Add CSS animations if not already present
    if (!document.querySelector('#custom-error-animations')) {
        const style = document.createElement('style');
        style.id = 'custom-error-animations';
        style.textContent = `
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-5px); }
                75% { transform: translateX(5px); }
            }
            
            @keyframes modalSlideIn {
                from {
                    opacity: 0;
                    transform: scale(0.8) translateY(-50px);
                }
                to {
                    opacity: 1;
                    transform: scale(1) translateY(0);
                }
            }
            
            @keyframes modalSlideOut {
                from {
                    opacity: 1;
                    transform: scale(1) translateY(0);
                }
                to {
                    opacity: 0;
                    transform: scale(0.8) translateY(-50px);
                }
            }
        `;
        document.head.appendChild(style);
    }

    // Add modal to page
    document.body.appendChild(modalOverlay);
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded - Initializing Book Us Now page');
    
    // Test API connection
    async function testAPIConnection() {
        try {
            const api = new API();
            const result = await api.testConnection();
            console.log('API Connection Test:', result);
        } catch (error) {
            console.error('API Connection Test Failed:', error);
        }
    }
    
    // Run API test
    testAPIConnection();
    
    // Check if tab elements exist
    console.log('Tab buttons found:', tabButtons.length);
    console.log('Tab panes found:', tabPanes.length);
    
    // Tab switching event listeners
    tabButtons.forEach((button, index) => {
        console.log(`Setting up tab button ${index + 1}:`, button.textContent.trim());
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const tabName = this.getAttribute('data-tab');
            console.log('Tab button clicked:', tabName);
            switchTab(tabName);
        });
    });
    
    // Ensure the first tab is active by default
    if (tabButtons.length > 0 && tabPanes.length > 0) {
        const firstTab = tabButtons[0];
        const firstTabName = firstTab.getAttribute('data-tab');
        console.log('Setting default active tab:', firstTabName);
        switchTab(firstTabName);
    } else {
        console.error('No tab buttons or panes found!');
    }
    
    // Fallback: If tabs don't work, show all content
    setTimeout(() => {
        const activePanes = document.querySelectorAll('.tab-pane.active');
        if (activePanes.length === 0) {
            console.warn('No active tab panes found, showing all content as fallback');
            tabPanes.forEach(pane => {
                pane.style.display = 'block';
                pane.classList.add('active');
            });
        }
    }, 1000);
    
    // Form submission event listeners
    if (trainingForm) {
        trainingForm.addEventListener('submit', handleTrainingFormSubmit);
    }
    
    if (servicesForm) {
        servicesForm.addEventListener('submit', handleServicesFormSubmit);
    }
    
    // Setup real-time validation
    setupRealTimeValidation();
    
    // Setup date validation
    setupDateValidation();
    
    // Setup venue auto-fill
    setupVenueAutoFill();
    
    // Mobile menu functionality
    const hamburger = document.getElementById('hamburger-menu');
    const navLinks = document.querySelector('.nav-links');
    const closeMenu = document.getElementById('close-menu');
    
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', function() {
            navLinks.classList.add('active');
        });
        
        if (closeMenu) {
            closeMenu.addEventListener('click', function() {
                navLinks.classList.remove('active');
            });
        }
    }
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', function(event) {
        if (!event.target.closest('.navbar') && navLinks.classList.contains('active')) {
            navLinks.classList.remove('active');
        }
    });
    
    // Keyboard navigation for tabs
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Tab' && event.target.classList.contains('tab-btn')) {
            event.preventDefault();
            const tabName = event.target.getAttribute('data-tab');
            switchTab(tabName);
        }
    });
    
    // Form reset confirmation
    const resetButtons = document.querySelectorAll('.reset-btn');
    resetButtons.forEach(button => {
        button.addEventListener('click', function(event) {
            event.preventDefault();
            showResetConfirmationModal(this.closest('form'));
        });
    });
    
    // Auto-save form data to localStorage (optional feature)
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        const formId = form.id;
        
        // Load saved data
        const savedData = localStorage.getItem(formId);
        if (savedData) {
            try {
                const data = JSON.parse(savedData);
                Object.keys(data).forEach(key => {
                    const field = form.querySelector(`[name="${key}"]`);
                    if (field) {
                        field.value = data[key];
                    }
                });
            } catch (e) {
                console.log('Could not load saved form data');
            }
        }
        
        // Save data on input
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('input', function() {
                const formData = new FormData(form);
                const data = {};
                for (let [key, value] of formData.entries()) {
                    data[key] = value;
                }
                localStorage.setItem(formId, JSON.stringify(data));
            });
        });
    });
});

// Export functions for potential external use
window.BookUsNow = {
    switchTab,
    validateTrainingForm,
    validateServicesForm,
    showTrainingSuccessModal,
    showServicesSuccessModal
}; 