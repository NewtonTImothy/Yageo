// Training Schedule JavaScript - Pure HTML/CSS/JS Version

// DOM Elements
const searchInput = document.getElementById('searchInput');
const provinceFilter = document.getElementById('provinceFilter');
const monthFilter = document.getElementById('monthFilter');
const resetFiltersBtn = document.getElementById('resetFilters');
const trainingGrid = document.getElementById('trainingGrid');
const bookingModal = document.getElementById('bookingModal');
const bookingForm = document.getElementById('bookingForm');
const closeModalBtn = document.querySelector('.close');

// Global variables
let currentSessionId = null;

// Filter training cards
function filterTrainingCards() {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedProvince = provinceFilter.value;
    const selectedMonth = monthFilter.value;
    
    const cards = document.querySelectorAll('.training-card');
    
    cards.forEach(card => {
        const venue = card.querySelector('h3').textContent.toLowerCase();
        const province = card.dataset.province.toLowerCase();
        const month = card.dataset.month;
        
        let showCard = true;
        
        // Filter by search term
        if (searchTerm && !venue.includes(searchTerm) && !province.includes(searchTerm)) {
            showCard = false;
        }
        
        // Filter by province
        if (selectedProvince && province !== selectedProvince.toLowerCase()) {
            showCard = false;
        }
        
        // Filter by month
        if (selectedMonth && month !== selectedMonth) {
            showCard = false;
        }
        
        card.style.display = showCard ? 'block' : 'none';
    });
}

// Reset filters
function resetFilters() {
    searchInput.value = '';
    provinceFilter.value = '';
    monthFilter.value = '';
    
    const cards = document.querySelectorAll('.training-card');
    cards.forEach(card => {
        card.style.display = 'block';
    });
}

// Show booking modal
function bookTraining(sessionId, venue, date, location) {
    // Handle both session ID (number) and venue name (string) for backward compatibility
    if (typeof sessionId === 'string') {
        // This is a static card with venue name as first parameter
        currentSessionId = null; // No session ID for static cards
        document.getElementById('trainingVenue').value = sessionId; // sessionId is actually venue name
        document.getElementById('trainingDate').value = venue; // venue is actually date
        document.getElementById('trainingLocation').value = date; // date is actually location
    } else {
        // This is a dynamic card with session ID
        currentSessionId = sessionId;
        document.getElementById('trainingVenue').value = venue;
        document.getElementById('trainingDate').value = date;
        document.getElementById('trainingLocation').value = location;
    }
    
    bookingModal.style.display = 'block';
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

// Close modal
function closeModal() {
    bookingModal.style.display = 'none';
    document.body.style.overflow = 'auto'; // Restore scrolling
    if (bookingForm) {
        bookingForm.reset();
    }
}

// Show training details
function showDetails(venueName) {
    const detailsHtml = `
        <div class="session-details">
            <div class="modal-header">
                <h2>${venueName}</h2>
                <button class="header-close-btn" onclick="closeDetails()" aria-label="Close details">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="detail-section">
                <h3>Program Information</h3>
                <p><strong>Program:</strong> 2-Day SME Workshop</p>
                <p><strong>Description:</strong> Comprehensive business training covering essential skills for SMEs in PNG.</p>
                <p><strong>Duration:</strong> 2 Days</p>
                <p><strong>Time:</strong> 9:00 AM - 5:00 PM Daily</p>
                <p><strong>Format:</strong> Interactive workshops with practical exercises</p>
            </div>
            <div class="detail-section">
                <h3>What You'll Learn</h3>
                <ul>
                    <li>Business planning and strategy development</li>
                    <li>Financial management and budgeting</li>
                    <li>Marketing strategies for SMEs</li>
                    <li>Operational efficiency and process improvement</li>
                    <li>Customer service and relationship management</li>
                    <li>Risk management and compliance</li>
                </ul>
            </div>
            <div class="detail-section">
                <h3>Who Should Attend</h3>
                <ul>
                    <li>Small business owners and entrepreneurs</li>
                    <li>Business managers and supervisors</li>
                    <li>Startup founders</li>
                    <li>Anyone looking to improve business skills</li>
                </ul>
            </div>
            <div class="detail-section">
                <h3>What's Included</h3>
                <ul>
                    <li>Comprehensive training materials</li>
                    <li>Certificate of completion</li>
                    <li>Networking opportunities</li>
                    <li>Follow-up support and resources</li>
                </ul>
            </div>
            <div class="detail-section">
                <h3>Investment</h3>
                <p>Contact us for current pricing and special group rates.</p>
                <p><strong>Early bird discounts available!</strong></p>
            </div>
            <div class="detail-actions">
                <button onclick="bookTraining('${venueName}', 'TBD', 'TBD')" class="book-btn">
                    <i class="fas fa-calendar-plus"></i> Book This Training
                </button>
                <button onclick="closeDetails()" class="back-btn">
                    <i class="fas fa-arrow-left"></i> Back to Schedule
                </button>
                <button onclick="closeDetails()" class="close-btn">
                    <i class="fas fa-times"></i> Close
                </button>
            </div>
        </div>
    `;
    
    // Create or update details modal
    let detailsModal = document.getElementById('detailsModal');
    if (!detailsModal) {
        detailsModal = document.createElement('div');
        detailsModal.id = 'detailsModal';
        detailsModal.className = 'details-modal';
        document.body.appendChild(detailsModal);
    }
    
    detailsModal.innerHTML = detailsHtml;
    detailsModal.style.display = 'block';
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
    
    // Add click outside to close functionality
    detailsModal.addEventListener('click', function(e) {
        if (e.target === detailsModal) {
            closeDetails();
        }
    });
    
    // Add escape key to close functionality
    const escapeHandler = function(e) {
        if (e.key === 'Escape') {
            closeDetails();
            document.removeEventListener('keydown', escapeHandler);
        }
    };
    document.addEventListener('keydown', escapeHandler);
}

// Close details modal
function closeDetails() {
    const detailsModal = document.getElementById('detailsModal');
    if (detailsModal) {
        detailsModal.style.display = 'none';
        document.body.style.overflow = ''; // Restore scrolling
    }
}

// Enhanced form validation
function validateForm() {
    const requiredFields = ['fullName', 'email', 'phone'];
    let isValid = true;
    
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            const value = field.value.trim();
            
            if (!value) {
                field.style.borderColor = '#dc3545';
                isValid = false;
            } else {
                field.style.borderColor = '#ddd';
            }
        }
    });
    
    // Email validation
    const emailField = document.getElementById('email');
    if (emailField && emailField.value) {
        const email = emailField.value;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            emailField.style.borderColor = '#dc3545';
            isValid = false;
        }
    }
    
    return isValid;
}

// Handle form submission
async function handleBookingSubmit(event) {
    event.preventDefault();
    
    console.log('Form submission started');
    
    // Check if form exists
    if (!bookingForm) {
        console.error('Booking form not found');
        alert('Error: Form not found. Please refresh the page and try again.');
        return;
    }
    
    // Enhanced validation
    if (!validateForm()) {
        alert('Please fill in all required fields correctly.');
        return;
    }
    
    const bookingData = {
        full_name: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        business_name: document.getElementById('businessName').value,
        number_of_participants: parseInt(document.getElementById('participants').value),
        special_requirements: document.getElementById('specialRequirements').value
    };
    
    // Show loading state
    const submitBtn = document.querySelector('.submit-btn');
    const originalText = submitBtn ? submitBtn.textContent : 'Submit';
    if (submitBtn) {
        submitBtn.textContent = 'Submitting...';
        submitBtn.disabled = true;
    }

    try {
        // Prepare data for API
        const formData = {
            trainingVenue: document.getElementById('trainingVenue').value,
            trainingDate: document.getElementById('trainingDate').value,
            trainingLocation: document.getElementById('trainingLocation').value,
            fullName: bookingData.full_name,
            email: bookingData.email,
            phone: bookingData.phone,
            businessName: bookingData.business_name || '',
            participants: bookingData.number_of_participants,
            specialRequirements: bookingData.special_requirements || ''
        };

        console.log('Submitting training data:', formData);

        // Send to backend API using the API class
        const api = new API();
        console.log('API instance created:', api);
        console.log('API base URL:', api.baseURL);
        const result = await api.submitTrainingScheduleBooking(formData);
        
        if (result.success) {
            // Show success message and close modal
            const modalContent = document.querySelector('.modal-content');
            if (modalContent) {
                modalContent.innerHTML = `
                    <div class="success-message" style="text-align: center; padding: 40px;">
                        <div style="font-size: 4rem; margin-bottom: 20px;">✅</div>
                        <h2 style="color: #28a745; margin-bottom: 20px;">Booking Submitted Successfully!</h2>
                        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: left;">
                            <p><strong>Venue:</strong> ${formData.trainingVenue}</p>
                            <p><strong>Date:</strong> ${formData.trainingDate}</p>
                            <p><strong>Location:</strong> ${formData.trainingLocation}</p>
                            <p><strong>Name:</strong> ${bookingData.full_name}</p>
                            <p><strong>Email:</strong> ${bookingData.email}</p>
                            <p><strong>Phone:</strong> ${bookingData.phone}</p>
                            <p><strong>Participants:</strong> ${bookingData.number_of_participants}</p>
                            <p><strong>Reference:</strong> DEMO-${Date.now()}</p>
                        </div>
                        <p style="color: #666; margin-bottom: 30px;">We will contact you soon to confirm your training booking.</p>
                        <button onclick="closeModal()" style="background: #28a745; color: white; border: none; padding: 12px 30px; border-radius: 6px; font-size: 1rem; cursor: pointer;">Close</button>
                    </div>
                `;
            } else {
                // Fallback: show alert and close modal
                alert('Training booking submitted successfully! We will contact you soon.');
                closeModal();
            }

            // Reset form
            bookingForm.reset();
        } else {
            // Show error message
            alert('Error: ' + (result.message || 'Failed to submit booking. Please try again.'));
        }
    } catch (error) {
        console.error('Error submitting booking:', error);
        console.error('Error details:', error.message);
        
        // Show more specific error messages
        if (error.message.includes('fetch')) {
            alert('Network error. Please check your connection and try again.');
        } else if (error.message.includes('Failed to fetch')) {
            alert('Unable to connect to server. Please ensure you are accessing the page via localhost.');
        } else {
            alert('Error: ' + error.message);
        }
    } finally {
        // Reset button
        if (submitBtn) {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    }
}

// Initialize page with synchronization
document.addEventListener('DOMContentLoaded', function() {
    console.log('Training page initialized');
    
    // Initialize public sync system
    if (window.publicSync) {
        // Listen for training schedule updates
        window.publicSync.onDataUpdate('training-schedules', async () => {
            console.log('Training schedules updated, refreshing display...');
            await refreshTrainingSchedules();
        });
        
        // Listen for training venue updates
        window.publicSync.onDataUpdate('training-venues', async () => {
            console.log('Training venues updated, refreshing display...');
            await refreshTrainingSchedules();
        });
        
        // Load initial training schedules
        loadTrainingSchedules();
    }
    
    // Check if required elements exist
    if (!bookingForm) {
        console.error('Booking form not found');
    } else {
        console.log('Booking form found');
    }
    
    if (!bookingModal) {
        console.error('Booking modal not found');
    } else {
        console.log('Booking modal found');
    }
    
    // Filter event listeners with debouncing
    let debounceTimer;
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(filterTrainingCards, 300);
        });
    }
    
    if (provinceFilter) {
        provinceFilter.addEventListener('change', filterTrainingCards);
    }
    
    if (monthFilter) {
        monthFilter.addEventListener('change', filterTrainingCards);
    }
    
    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener('click', resetFilters);
    }
    
    // Modal event listeners
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }
    
    if (bookingForm) {
        bookingForm.addEventListener('submit', handleBookingSubmit);
        console.log('Form submit event listener added');
    }
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === bookingModal) {
            closeModal();
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && bookingModal && bookingModal.style.display === 'block') {
            closeModal();
        }
    });
    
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
});

// Load training schedules from API
async function loadTrainingSchedules() {
    try {
        if (!window.publicSync) {
            console.warn('Public sync not available');
            return;
        }
        
        // Load both schedules and venues
        const [schedules, venues] = await Promise.all([
            window.publicSync.getData('training-schedules'),
            window.publicSync.getData('training-venues')
        ]);
        
        console.log('Loaded training schedules:', schedules);
        console.log('Loaded training venues:', venues);
        
        // Update the training grid with combined data
        updateTrainingGrid(schedules, venues);
        
    } catch (error) {
        console.error('Failed to load training schedules:', error);
    }
}

// Refresh training schedules (called when data is updated)
async function refreshTrainingSchedules() {
    try {
        await loadTrainingSchedules();
        console.log('Training schedules refreshed');
    } catch (error) {
        console.error('Failed to refresh training schedules:', error);
    }
}

// Update training grid with dynamic data
function updateTrainingGrid(schedules, venues = []) {
    const trainingGrid = document.getElementById('trainingGrid');
    if (!trainingGrid) {
        console.warn('Training grid not found');
        return;
    }
    
    // Clear existing dynamic content
    const existingCards = trainingGrid.querySelectorAll('.training-card[data-dynamic="true"]');
    existingCards.forEach(card => card.remove());
    
    // Create a map of venues for quick lookup
    const venueMap = {};
    venues.forEach(venue => {
        if (venue.is_active) {
            venueMap[venue.name] = venue;
        }
    });
    
    // Add new schedule cards with venue details
    if (schedules.length === 0) {
        // Show message when no schedules are available
        const noSchedulesMessage = document.createElement('div');
        noSchedulesMessage.className = 'no-schedules-message';
        noSchedulesMessage.innerHTML = `
            <div style="text-align: center; padding: 40px; background: #f8f9fa; border-radius: 8px; margin: 20px 0;">
                <i class="fas fa-calendar-times" style="font-size: 3rem; color: #6c757d; margin-bottom: 20px;"></i>
                <h3 style="color: #495057; margin-bottom: 10px;">No Training Schedules Available</h3>
                <p style="color: #6c757d; margin-bottom: 20px;">New training schedules will be posted here when available.</p>
                <p style="color: #6c757d; font-size: 0.9rem;">Please check back later or contact us for more information.</p>
            </div>
        `;
        trainingGrid.appendChild(noSchedulesMessage);
    } else {
        schedules.forEach(schedule => {
            // Use the province directly from schedule data if available
            let venueInfo;
            
            if (schedule.province) {
                // If schedule has province data, use it directly
                venueInfo = {
                    name: schedule.venue,
                    location: '',
                    province: schedule.province,
                    capacity: schedule.slots
                };
            } else {
                // Fallback to venue matching logic for backward compatibility
                let matchedVenueInfo = venueMap[schedule.venue];
                
                // If no exact match, try to find by partial name match
                if (!matchedVenueInfo) {
                    const venueKeys = Object.keys(venueMap);
                    const matchingKey = venueKeys.find(key => 
                        key.toLowerCase().includes(schedule.venue.toLowerCase()) ||
                        schedule.venue.toLowerCase().includes(key.toLowerCase())
                    );
                    if (matchingKey) {
                        matchedVenueInfo = venueMap[matchingKey];
                    }
                }
                
                // If still no match, check if the venue name is actually a province name
                if (!matchedVenueInfo) {
                    const pngProvinces = [
                        'National Capital District', 'Morobe', 'Eastern Highlands', 'Western Highlands',
                        'East New Britain', 'West New Britain', 'Madang', 'Milne Bay', 'Central',
                        'Gulf', 'Oro', 'Simbu', 'Enga', 'Southern Highlands', 'Western',
                        'Sandaun', 'Manus', 'New Ireland', 'Bougainville', 'Hela', 'Jiwaka', 'West Sepik'
                    ];
                    
                    if (pngProvinces.includes(schedule.venue)) {
                        // If venue is a province name, use it as province and set venue as "TBD"
                        venueInfo = {
                            name: 'Venue TBD',
                            location: 'Location TBD   ',
                            province: schedule.venue,
                            capacity: schedule.slots
                        };
                    } else {
                        // Default fallback
                        venueInfo = {
                            name: schedule.venue,
                            location: 'Location TBD',
                            province: 'Province TBD',
                            capacity: schedule.slots
                        };
                    }
                } else {
                    venueInfo = matchedVenueInfo;
                }
            }
            
            const card = createTrainingCard(schedule, venueInfo);
            trainingGrid.appendChild(card);
        });
    }
    
    console.log(`Updated training grid with ${schedules.length} schedules and ${venues.length} venues`);
}

// Create a training card from schedule data
function createTrainingCard(schedule, venueInfo) {
    const card = document.createElement('div');
    card.className = 'training-card';
    card.setAttribute('data-dynamic', 'true');
    card.setAttribute('data-province', venueInfo.province || 'Unknown');
    card.setAttribute('data-month', new Date(schedule.date).toLocaleDateString('en-US', { month: 'long' }));
    
    const date = new Date(schedule.date);
    const formattedDate = date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    const dateRange = `${formattedDate} - ${new Date(new Date(schedule.date).getTime() + 24*60*60*1000).toLocaleDateString('en-US', { 
        weekday: 'long', 
        month: 'long', 
        day: 'numeric' 
    })}`;
    
    card.innerHTML = `
        <div class="card-header">
            <h3>${venueInfo.name}</h3>
            <span class="training-type">2-Day SME Workshop</span>
        </div>
        <div class="card-details">
            <div class="detail-item">
                <span class="icon">📅</span>
                <span>${dateRange}</span>
            </div>
            <div class="detail-item">
                <span class="icon">📍</span>
                <span>${venueInfo.province} - ${venueInfo.location}</span>
            </div>
            <div class="detail-item">
                <span class="icon">⏰</span>
                <span>${schedule.time}</span>
            </div>
            <div class="detail-item">
                <span class="icon">👥</span>
                <span>${schedule.slots} slots available</span>
            </div>
        </div>
        <div class="card-description">
            <p>Professional SME Training at ${venueInfo.name} - Essential Business Skills Development</p>
        </div>
        <div class="card-actions">
            <button class="book-btn" onclick="bookTraining(${schedule.id}, '${venueInfo.name}', '${schedule.date}', '${venueInfo.location}')">
                <i class="fas fa-calendar-plus"></i> Book Now
            </button>
            <button class="details-btn" onclick="showDetails('${venueInfo.name}')">
                <i class="fas fa-info-circle"></i> View Details
            </button>
        </div>
    `;
    
    return card;
}

// Add smooth scrolling for better UX
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});
