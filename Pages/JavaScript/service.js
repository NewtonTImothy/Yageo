// Service Page Hero Slideshow Functionality
document.addEventListener('DOMContentLoaded', function() {
    // Note: Mobile menu functionality is handled by navigation.js
    
    // Service Dropdown Functionality
    initializeServiceDropdown();

    const slides = document.querySelectorAll('.hero-slide');
    const slideBtns = document.querySelectorAll('.slide-btn');
    let currentSlide = 0;
    let slideInterval;

    // Function to show a specific slide
    function showSlide(index) {
        if (!slides || slides.length === 0) return;
        // Remove active class from all slides
        slides.forEach(slide => slide.classList.remove('active'));
        // Normalize index and add active class if element exists
        const normalizedIndex = ((index % slides.length) + slides.length) % slides.length;
        const target = slides[normalizedIndex];
        if (target) target.classList.add('active');
        currentSlide = normalizedIndex;
    }

    // Function to go to next slide
    function nextSlide() {
        if (!slides || slides.length === 0) return;
        const next = (currentSlide + 1) % slides.length;
        showSlide(next);
    }

    // Function to go to previous slide
    function prevSlide() {
        if (!slides || slides.length === 0) return;
        const prev = (currentSlide - 1 + slides.length) % slides.length;
        showSlide(prev);
    }

    // Function to start automatic slideshow
    function startSlideshow() {
        if (!slides || slides.length <= 1) return;
        slideInterval = setInterval(nextSlide, 5000); // Change slide every 5 seconds
    }

    // Function to stop automatic slideshow
    function stopSlideshow() {
        clearInterval(slideInterval);
    }

    // Add click event listeners to slide buttons
    if (slideBtns && slideBtns.length > 0 && slides.length > 0) {
        slideBtns.forEach((btn, index) => {
            btn.addEventListener('click', () => {
                showSlide(index);
                stopSlideshow();
                startSlideshow(); // Restart automatic slideshow
            });
        });
    }

    // Start automatic slideshow
    if (slides && slides.length > 0) {
        showSlide(0);
        startSlideshow();
    }

    // Pause slideshow when hovering over hero section
    const heroSection = document.querySelector('.hero');
    if (heroSection) {
        heroSection.addEventListener('mouseenter', stopSlideshow);
        heroSection.addEventListener('mouseleave', startSlideshow);
    }
});

// Service booking functionality with synchronization
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('bookingModal');
    const bookNowBtn = document.getElementById('bookNowBtn');
    const closeBtn = document.querySelector('.close');
    const bookingForm = document.getElementById('bookingForm');
    const serviceCategorySelect = document.getElementById('serviceCategory');
    const servicesCheckboxesContainer = document.getElementById('servicesCheckboxes');
    
    // Initialize public sync system for services
    if (window.publicSync) {
        // Listen for service updates
        window.publicSync.onDataUpdate('services', async () => {
            console.log('Services updated, refreshing display...');
            await refreshServices();
        });
        
        // Load initial services
        loadServices();
    }

    // Service data structure
    const services = {
        'Core SME Services': [
            'IPA & IRC Registration',
            'Business Plan Writing',
            'Import/Export Guidance',
            'Ticketing & Passport Lodging',
            'Facebook Marketing',
            'Logo Design'
        ],
        'Business Development': [
            'Strategic Planning',
            'Financial Consulting',
            'Branding & Scaling'
        ],
        'Training Programs': [
            '2-Day SME Workshops',
            'Online Registration Tutorials',
            'Importing from China',
            'Loan Applications'
        ]
    };

    // Open modal
    bookNowBtn.addEventListener('click', function() {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    });

    // Close modal
    closeBtn.addEventListener('click', function() {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        resetForm();
    });

    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
            resetForm();
        }
    });

    // Handle service category change
    serviceCategorySelect.addEventListener('change', function() {
        const selectedCategory = this.value;
        renderServiceCheckboxes(selectedCategory);
    });

    // Render service checkboxes based on selected category
    function renderServiceCheckboxes(category) {
        servicesCheckboxesContainer.innerHTML = '';
        
        if (!category || !services[category]) {
            servicesCheckboxesContainer.innerHTML = '<p class="no-category-selected">Please select a service category first</p>';
            return;
        }

        // Create select all container
        const selectAllContainer = document.createElement('div');
        selectAllContainer.className = 'select-all-container';
        
        const selectAllBtn = document.createElement('button');
        selectAllBtn.type = 'button';
        selectAllBtn.className = 'select-all-btn';
        selectAllBtn.textContent = 'Select All';
        selectAllBtn.addEventListener('click', toggleSelectAll);
        
        const selectedCount = document.createElement('span');
        selectedCount.className = 'selected-count';
        selectedCount.textContent = '0 selected';
        
        selectAllContainer.appendChild(selectAllBtn);
        selectAllContainer.appendChild(selectedCount);
        servicesCheckboxesContainer.appendChild(selectAllContainer);

        // Create checkboxes for each service
        services[category].forEach(service => {
            const checkboxItem = document.createElement('div');
            checkboxItem.className = 'service-checkbox-item';
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = `service-${service.replace(/\s+/g, '-').toLowerCase()}`;
            checkbox.value = service;
            checkbox.addEventListener('change', updateSelectedCount);
            
            const label = document.createElement('label');
            label.htmlFor = checkbox.id;
            label.textContent = service;
            
            checkboxItem.appendChild(checkbox);
            checkboxItem.appendChild(label);
            
            // Add click event to the entire item
            checkboxItem.addEventListener('click', function(e) {
                if (e.target !== checkbox) {
                    checkbox.checked = !checkbox.checked;
                    updateSelectedCount();
                }
            });
            
            servicesCheckboxesContainer.appendChild(checkboxItem);
        });
    }

    // Toggle select all functionality
    function toggleSelectAll() {
        const checkboxes = servicesCheckboxesContainer.querySelectorAll('input[type="checkbox"]');
        const selectAllBtn = servicesCheckboxesContainer.querySelector('.select-all-btn');
        const allChecked = Array.from(checkboxes).every(cb => cb.checked);
        
        checkboxes.forEach(checkbox => {
            checkbox.checked = !allChecked;
        });
        
        updateSelectedCount();
    }

    // Update selected count and visual feedback
    function updateSelectedCount() {
        const checkboxes = servicesCheckboxesContainer.querySelectorAll('input[type="checkbox"]');
        const selectedCount = servicesCheckboxesContainer.querySelector('.selected-count');
        const selectAllBtn = servicesCheckboxesContainer.querySelector('.select-all-btn');
        const checkboxItems = servicesCheckboxesContainer.querySelectorAll('.service-checkbox-item');
        
        let checkedCount = 0;
        checkboxes.forEach((checkbox, index) => {
            if (checkbox.checked) {
                checkedCount++;
                checkboxItems[index].classList.add('selected');
            } else {
                checkboxItems[index].classList.remove('selected');
            }
        });
        
        selectedCount.textContent = `${checkedCount} selected`;
        
        // Update select all button text
        if (checkedCount === checkboxes.length && checkboxes.length > 0) {
            selectAllBtn.textContent = 'Deselect All';
        } else {
            selectAllBtn.textContent = 'Select All';
        }
    }

    // Handle form submission
    bookingForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const selectedServices = getSelectedServices();
        
        const formData = {
            serviceCategory: serviceCategorySelect.value,
            selectedServices: selectedServices,
            clientName: document.getElementById('clientName').value,
            clientEmail: document.getElementById('clientEmail').value,
            clientPhone: document.getElementById('clientPhone').value,
            clientLocation: document.getElementById('clientLocation').value,
            preferredDate: document.getElementById('preferredDate').value,
            additionalNotes: document.getElementById('additionalNotes').value
        };

        console.log('Form data collected:', formData);

        // Validate form
        if (!validateForm(formData)) {
            return;
        }

        // Submit booking
        submitBooking(formData);
    });

    // Get selected services
    function getSelectedServices() {
        const checkboxes = servicesCheckboxesContainer.querySelectorAll('input[type="checkbox"]:checked');
        return Array.from(checkboxes).map(cb => cb.value).join(', ');
    }

    // Form validation
    function validateForm(data) {
        if (!data.serviceCategory) {
            alert('Please select a service category');
            return false;
        }
        if (!data.selectedServices || data.selectedServices.trim() === '') {
            alert('Please select at least one service');
            return false;
        }
        if (!data.clientName.trim()) {
            alert('Please enter your full name');
            return false;
        }
        if (!data.clientEmail.trim()) {
            alert('Please enter your email address');
            return false;
        }
        if (!data.clientPhone.trim()) {
            alert('Please enter your phone number');
            return false;
        }
        if (!data.clientLocation.trim()) {
            alert('Please enter your location');
            return false;
        }
        if (!data.preferredDate) {
            alert('Please select a preferred date');
            return false;
        }
        return true;
    }

    // Submit booking function
    async function submitBooking(data) {
        // Show loading state
        const submitBtn = document.querySelector('.submit-booking-btn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Submitting...';
        submitBtn.disabled = true;

        try {
            // Send to backend API using the API class
            const api = new API();
            console.log('API instance created:', api);
            console.log('API base URL:', api.baseUrl);
            console.log('Submitting data:', data);
            const result = await api.submitServicesPageBooking(data);
            console.log('API response:', result);
            
            if (result.success) {
                // Create services list for display
                const servicesList = data.selectedServices;
                
                // Show custom success modal
                showSuccessModal(data.serviceCategory, servicesList, data.clientEmail, data.clientPhone);

                // Close booking modal and reset form
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
                resetForm();
            } else {
                // Show error message
                alert('Error: ' + (result.message || 'Failed to submit booking. Please try again.'));
            }
        } catch (error) {
            console.error('Error submitting booking:', error);
            console.error('Error details:', error.message);
            if (error.message.includes('fetch')) {
                alert('Network error. Please check your connection and try again.');
            } else {
                alert('Error: ' + error.message);
            }
        } finally {
            // Reset button
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    }

    // Reset form function
    function resetForm() {
        bookingForm.reset();
        servicesCheckboxesContainer.innerHTML = '<p class="no-category-selected">Please select a service category first</p>';
    }

    // Show success modal function
    function showSuccessModal(category, services, email, phone) {
        // Create success modal HTML
        const successModalHTML = `
            <div id="successModal" class="success-modal">
                <div class="success-modal-content">
                    <div class="success-icon">
                        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                            <polyline points="22,4 12,14.01 9,11.01"/>
                        </svg>
                    </div>
                    <h2>Booking Request Submitted!</h2>
                    <div class="success-details">
                        <div class="detail-item">
                            <strong>Service Category:</strong> ${category}
                        </div>
                        <div class="detail-item">
                            <strong>Selected Services:</strong> ${services}
                        </div>
                        <div class="detail-item">
                            <strong>Contact Method:</strong> We will contact you at ${email} or ${phone}
                        </div>
                    </div>
                    <p class="success-message">
                        Thank you for choosing Yage-O Veins Trading! We will review your request and contact you within 24 hours to discuss your specific needs and provide a personalized quote.
                    </p>
                    <button id="successOkBtn" class="success-ok-btn">OK</button>
                </div>
            </div>
        `;

        // Add modal to page
        document.body.insertAdjacentHTML('beforeend', successModalHTML);

        // Get modal elements
        const successModal = document.getElementById('successModal');
        const successOkBtn = document.getElementById('successOkBtn');

        // Show modal with animation
        setTimeout(() => {
            successModal.classList.add('show');
        }, 100);

        // Close modal when OK button is clicked
        successOkBtn.addEventListener('click', function() {
            successModal.classList.remove('show');
            setTimeout(() => {
                successModal.remove();
            }, 300);
        });

        // Close modal when clicking outside
        successModal.addEventListener('click', function(e) {
            if (e.target === successModal) {
                successModal.classList.remove('show');
                setTimeout(() => {
                    successModal.remove();
                }, 300);
            }
        });

        // Close modal with Escape key
        document.addEventListener('keydown', function closeSuccessModal(e) {
            if (e.key === 'Escape') {
                successModal.classList.remove('show');
                setTimeout(() => {
                    successModal.remove();
                }, 300);
                document.removeEventListener('keydown', closeSuccessModal);
            }
        });
    }

    // Add smooth scrolling for better UX
    bookNowBtn.addEventListener('click', function() {
        // Smooth scroll to modal if needed
        setTimeout(() => {
            modal.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
    });

    // Test API connection on page load
    window.addEventListener('load', async function() {
        try {
            const api = new API();
            console.log('Testing API connection...');
            const testResult = await api.testConnection();
            console.log('API test result:', testResult);
        } catch (error) {
            console.error('API test failed:', error);
        }
    });

    // Add keyboard support for modal
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.style.display === 'block') {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
            resetForm();
        }
    });

    // Add form field animations
    const formInputs = document.querySelectorAll('.form-group input, .form-group textarea, .form-group select');
    formInputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.style.transform = 'scale(1.02)';
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.style.transform = 'scale(1)';
        });
    });
});

// Load services from API
async function loadServices() {
    try {
        if (!window.publicSync) {
            console.warn('Public sync not available');
            return;
        }
        
        const services = await window.publicSync.getData('services');
        console.log('Loaded services:', services);
        
        // Update the services display with dynamic data
        updateServicesDisplay(services);
        
    } catch (error) {
        console.error('Failed to load services:', error);
    }
}

// Refresh services (called when data is updated)
async function refreshServices() {
    try {
        await loadServices();
        console.log('Services refreshed');
    } catch (error) {
        console.error('Failed to refresh services:', error);
    }
}

// Update services display with dynamic data
function updateServicesDisplay(services) {
    // Find the services container
    const servicesContainer = document.querySelector('.services-grid') || document.querySelector('.services-list');
    if (!servicesContainer) {
        console.warn('Services container not found');
        return;
    }
    
    // Clear existing dynamic content
    const existingServices = servicesContainer.querySelectorAll('.service-item[data-dynamic="true"]');
    existingServices.forEach(service => service.remove());
    
    // Group services by category
    const servicesByCategory = {};
    services.forEach(service => {
        if (service.is_active) {
            if (!servicesByCategory[service.category]) {
                servicesByCategory[service.category] = [];
            }
            servicesByCategory[service.category].push(service);
        }
    });
    
    // Add new service items
    Object.entries(servicesByCategory).forEach(([category, categoryServices]) => {
        categoryServices.forEach(service => {
            const serviceElement = createServiceElement(service);
            servicesContainer.appendChild(serviceElement);
        });
    });
    
    console.log(`Updated services display with ${services.length} services`);
}

// Create a service element from service data
function createServiceElement(service) {
    const serviceDiv = document.createElement('div');
    serviceDiv.className = 'service-item';
    serviceDiv.setAttribute('data-dynamic', 'true');
    serviceDiv.setAttribute('data-category', service.category);
    
    serviceDiv.innerHTML = `
        <div class="service-card">
            <div class="service-header">
                <h3>${service.name}</h3>
                <div class="service-category">${service.category}</div>
            </div>
            <div class="service-body">
                <p class="service-description">${service.description}</p>
                <div class="service-price">
                    <span class="price-label">Price:</span>
                    <span class="price-value">K${service.price}</span>
                </div>
            </div>
            <div class="service-footer">
                <button class="service-btn" onclick="selectService('${service.name}', '${service.category}')">
                    <i class="fas fa-plus"></i> Add to Booking
                </button>
            </div>
        </div>
    `;
    
    return serviceDiv;
}

// Select service for booking
function selectService(serviceName, category) {
    // Update the service category select
    const serviceCategorySelect = document.getElementById('serviceCategory');
    if (serviceCategorySelect) {
        serviceCategorySelect.value = category;
        
        // Trigger change event to update checkboxes
        const changeEvent = new Event('change');
        serviceCategorySelect.dispatchEvent(changeEvent);
        
        // Find and check the corresponding service checkbox
        setTimeout(() => {
            const checkboxes = document.querySelectorAll('#servicesCheckboxes input[type="checkbox"]');
            checkboxes.forEach(checkbox => {
                if (checkbox.value === serviceName) {
                    checkbox.checked = true;
                    updateSelectedCount();
                }
            });
        }, 100);
    }
    
    // Show success message
    if (window.UI && window.UI.showSuccess) {
        window.UI.showSuccess({ 
            title: 'Service Added', 
            message: `${serviceName} has been added to your booking` 
        });
    } else {
        alert(`${serviceName} has been added to your booking`);
    }
}

// Service Dropdown Functionality
function initializeServiceDropdown() {
    const dropdownBtn = document.getElementById('serviceDropdownBtn');
    const dropdownMenu = document.getElementById('serviceDropdownMenu');
    const dropdownItems = document.querySelectorAll('.dropdown-item');
    const dropdownText = document.querySelector('.dropdown-text');
    
    if (!dropdownBtn || !dropdownMenu) {
        console.warn('Service dropdown elements not found');
        return;
    }
    
    // Toggle dropdown menu
    dropdownBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        const isOpen = dropdownMenu.classList.contains('show');
        
        if (isOpen) {
            closeDropdown();
        } else {
            openDropdown();
        }
    });
    
    // Handle dropdown item clicks
    dropdownItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            const category = this.getAttribute('data-category');
            const categoryName = this.querySelector('h4').textContent;
            
            // Update dropdown button text
            dropdownText.textContent = categoryName;
            
            // Close dropdown
            closeDropdown();
            
            // Scroll to the selected category
            scrollToCategory(category);
            
            // Add visual feedback
            highlightCategory(category);
        });
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!dropdownBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
            closeDropdown();
        }
    });
    
    // Close dropdown on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && dropdownMenu.classList.contains('show')) {
            closeDropdown();
        }
    });
    
    // Handle URL hash navigation
    if (window.location.hash) {
        const hash = window.location.hash.substring(1);
        const validCategories = ['core-sme', 'business-dev', 'training-prog'];
        
        if (validCategories.includes(hash)) {
            // Wait for page to load, then scroll to category
            setTimeout(() => {
                scrollToCategory(hash);
                highlightCategory(hash);
                
                // Update dropdown text
                const categoryItem = document.querySelector(`[data-category="${hash}"]`);
                if (categoryItem) {
                    const categoryName = categoryItem.querySelector('h4').textContent;
                    dropdownText.textContent = categoryName;
                }
            }, 500);
        }
    }
    
    function openDropdown() {
        dropdownMenu.classList.add('show');
        dropdownBtn.classList.add('active');
        
        // Add body scroll lock on mobile
        if (window.innerWidth <= 768) {
            document.body.style.overflow = 'hidden';
        }
    }
    
    function closeDropdown() {
        dropdownMenu.classList.remove('show');
        dropdownBtn.classList.remove('active');
        
        // Restore body scroll
        document.body.style.overflow = '';
    }
    
    function scrollToCategory(category) {
        const targetElement = document.getElementById(category);
        if (targetElement) {
            const headerHeight = 80; // Account for fixed header
            const elementPosition = targetElement.offsetTop - headerHeight;
            
            window.scrollTo({
                top: elementPosition,
                behavior: 'smooth'
            });
            
            // Update URL hash
            history.pushState(null, null, `#${category}`);
        }
    }
    
    function highlightCategory(category) {
        // Remove previous highlights
        document.querySelectorAll('.service-category').forEach(cat => {
            cat.classList.remove('highlighted');
        });
        
        // Add highlight to selected category
        const targetCategory = document.getElementById(category);
        if (targetCategory) {
            targetCategory.classList.add('highlighted');
            
            // Remove highlight after animation
            setTimeout(() => {
                targetCategory.classList.remove('highlighted');
            }, 3000);
        }
    }
} 