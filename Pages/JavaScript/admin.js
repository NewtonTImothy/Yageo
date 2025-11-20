// Admin Dashboard JavaScript - Yage-o Veins Trading

// Ensure API class is loaded
if (typeof API === 'undefined') {
    console.error('API class not found. Make sure api.js is loaded before admin.js');
}

const api = new API(); // Create an instance of the API class

// Global variables
let currentTab = 'training-schedules';
let editingRecord = null;

// DOM Elements
const tabButtons = document.querySelectorAll('.tab-navigation .tab-btn');
const tabPanes = document.querySelectorAll('.tab-content .tab-pane');
const logoutBtn = document.getElementById('logoutBtn');

// Statistics elements
const totalBookingsEl = document.getElementById('totalBookings');
const totalMessagesEl = document.getElementById('totalMessages');
const totalSchedulesEl = document.getElementById('totalSchedules');
const totalServicesEl = document.getElementById('totalServices');

// Modal elements
const scheduleModal = document.getElementById('scheduleModal');
const serviceModal = document.getElementById('serviceModal');
const venueModal = document.getElementById('venueModal');
const confirmModal = document.getElementById('confirmModal');
const loadingOverlay = document.getElementById('loadingOverlay');

// Form elements
const scheduleForm = document.getElementById('scheduleForm');
const serviceForm = document.getElementById('serviceForm');
const venueForm = document.getElementById('venueForm');

// Initialize the admin dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeAdmin();
});

// Initialize admin dashboard
async function initializeAdmin() {
    try {
        showLoading();
        
        // Load dashboard statistics
        await loadDashboardStats();
        
        // Load initial tab data
        await loadDataForTab(currentTab);
        
        // Set up event listeners
        setupEventListeners();
        
        // Update last updated timestamp
        updateLastUpdated();
        
        // Start auto-refresh timer
        startAutoRefresh();
        
        hideLoading();
    } catch (error) {
        console.error('Failed to initialize admin:', error);
        hideLoading();
        UI.showError({ title: 'Initialization Error', message: 'Failed to initialize admin dashboard' });
    }
}

// Set up event listeners
function setupEventListeners() {
    // Tab navigation
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            switchTab(tabId);
        });
    });

    // Logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                window.location.href = '../html/index.html';
            }
        });
    }

    // Modal close buttons
    document.querySelectorAll('.modal .close').forEach(closeBtn => {
        closeBtn.addEventListener('click', () => {
            closeAllModals();
        });
    });

    // Close modal when clicking outside
    window.addEventListener('click', (event) => {
        if (event.target.classList.contains('modal')) {
            closeAllModals();
        }
    });

    // Form submissions
    if (scheduleForm) scheduleForm.addEventListener('submit', handleScheduleSubmit);
    if (serviceForm) serviceForm.addEventListener('submit', handleServiceSubmit);
    if (venueForm) venueForm.addEventListener('submit', handleVenueSubmit);

    // Add buttons
    document.getElementById('addScheduleBtn').addEventListener('click', () => openScheduleModal());
    document.getElementById('addServiceBtn').addEventListener('click', () => openServiceModal());
    document.getElementById('addVenueBtn').addEventListener('click', () => openVenueModal());

    // Search functionality
    setupSearchListeners();
}

// Switch tabs
async function switchTab(tabId) {
    try {
        // Update active tab
        tabButtons.forEach(btn => btn.classList.remove('active'));
        tabPanes.forEach(pane => pane.classList.remove('active'));

        const selectedTabBtn = document.querySelector(`[data-tab="${tabId}"]`);
        const selectedTabPane = document.getElementById(`${tabId}-tab`);

        if (selectedTabBtn && selectedTabPane) {
            selectedTabBtn.classList.add('active');
            selectedTabPane.classList.add('active');
            currentTab = tabId;
            
            // Load data for the new tab
            await loadDataForTab(tabId);
        }
    } catch (error) {
        console.error('Error switching tabs:', error);
        UI.showError({ title: 'Tab Error', message: 'Failed to switch tabs' });
    }
}

// Load data for a specific tab
async function loadDataForTab(tabId) {
    try {
        showLoading();
        
        let data = [];
        let tableId = '';
        let noDataId = '';

        switch (tabId) {
            case 'training-schedules':
                const schedulesResult = await api.fetchAPI('training-schedules');
                data = schedulesResult.success ? schedulesResult.data : [];
                tableId = 'trainingSchedulesTable';
                noDataId = 'noTrainingSchedules';
                break;
            case 'training-bookings':
                const trainingBookingsResult = await api.fetchAPI('training-bookings');
                data = trainingBookingsResult.success ? trainingBookingsResult.data : [];
                tableId = 'trainingBookingsTable';
                noDataId = 'noTrainingBookings';
                break;
            case 'service-bookings':
                const serviceBookingsResult = await api.fetchAPI('service-bookings');
                data = serviceBookingsResult.success ? serviceBookingsResult.data : [];
                tableId = 'serviceBookingsTable';
                noDataId = 'noServiceBookings';
                break;
            case 'contact-messages':
                const contactResult = await api.fetchAPI('contact-messages');
                data = contactResult.success ? contactResult.data : [];
                tableId = 'contactMessagesTable';
                noDataId = 'noContactMessages';
                break;
            case 'bookusnow-bookings':
                const bookusnowResult = await api.fetchAPI('bookusnow-bookings');
                data = bookusnowResult.success ? bookusnowResult.data : [];
                tableId = 'bookusnowBookingsTable';
                noDataId = 'noBookusnowBookings';
                break;
            case 'services':
                const servicesResult = await api.fetchAPI('services');
                data = servicesResult.success ? servicesResult.data : [];
                tableId = 'servicesTable';
                noDataId = 'noServices';
                break;
            case 'training-venues':
                const venuesResult = await api.fetchAPI('training-venues');
                data = venuesResult.success ? venuesResult.data : [];
                tableId = 'trainingVenuesTable';
                noDataId = 'noTrainingVenues';
                break;
            default:
                console.warn('Unknown tab ID:', tabId);
                return;
        }

        renderTable(tableId, data, tabId);
        
        // Show/hide no data message
        const table = document.getElementById(tableId);
        const noDataMessage = document.getElementById(noDataId);
        
        if (data.length === 0) {
            table.style.display = 'none';
            noDataMessage.style.display = 'block';
        } else {
            table.style.display = 'table';
            noDataMessage.style.display = 'none';
        }

        hideLoading();
    } catch (error) {
        console.error(`Error loading data for ${tabId}:`, error);
        hideLoading();
        UI.showError({ title: 'Load Error', message: `Failed to load ${tabId} data` });
    }
}

// Load dashboard statistics
async function loadDashboardStats() {
    try {
        const statsResult = await api.fetchAPI('dashboard-stats');
        if (statsResult.success) {
            const stats = statsResult.data;
            totalBookingsEl.textContent = stats.total_bookings || 0;
            totalMessagesEl.textContent = stats.contact_messages || 0;
            totalSchedulesEl.textContent = stats.training_schedules || 0;
            totalServicesEl.textContent = stats.active_services || 0;
        }
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

// Render table data
function renderTable(tableId, data, tabId) {
    const table = document.getElementById(tableId);
    const tbody = table.querySelector('tbody');
    tbody.innerHTML = '';

    data.forEach(record => {
        const row = createTableRow(record, tabId);
        tbody.appendChild(row);
    });
}

// Create table row
function createTableRow(record, tabId) {
    const row = document.createElement('tr');
    
    switch (tabId) {
        case 'training-schedules':
            row.innerHTML = `
                <td>${record.id}</td>
                <td>${record.venue}</td>
                <td>${formatDate(record.date)}</td>
                <td>${record.time}</td>
                <td>${record.slots}</td>
                <td>${formatDateTime(record.created_at)}</td>
                <td>
                    <button class="btn-edit" onclick="editSchedule(${record.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-delete" onclick="deleteSchedule(${record.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            break;
        case 'training-bookings':
            row.innerHTML = `
                <td>${record.id}</td>
                <td>${record.training_venue}</td>
                <td>${formatDate(record.training_date)}</td>
                <td>${record.full_name}</td>
                <td>${record.email}</td>
                <td>${record.phone}</td>
                <td>${record.number_of_participants}</td>
                <td>${formatDateTime(record.created_at)}</td>
                <td>
                    <a class="btn-whatsapp" href="${buildWhatsAppBillingLink(record, 'training')}" target="_blank" title="Send billing via WhatsApp">
                        <i class="fab fa-whatsapp"></i>
                    </a>
                    <button class="btn-delete" onclick="deleteTrainingBooking(${record.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            break;
        case 'service-bookings':
            row.innerHTML = `
                <td>${record.id}</td>
                <td>${record.service_category}</td>
                <td>${truncateText(record.selected_services, 50)}</td>
                <td>${record.client_name}</td>
                <td>${record.client_email}</td>
                <td>${record.client_phone}</td>
                <td>${formatDate(record.preferred_date)}</td>
                <td>${formatDateTime(record.created_at)}</td>
                <td>
                    <a class="btn-whatsapp" href="${buildWhatsAppBillingLink(record)}" target="_blank" title="Send billing via WhatsApp">
                        <i class="fab fa-whatsapp"></i>
                    </a>
                    <button class="btn-delete" onclick="deleteServiceBooking(${record.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            break;
        case 'contact-messages':
            row.innerHTML = `
                <td>${record.id}</td>
                <td>${record.name}</td>
                <td>${record.email}</td>
                <td>${record.phone || '-'}</td>
                <td>${record.subject || '-'}</td>
                <td>${truncateText(record.message, 50)}</td>
                <td>${formatDateTime(record.created_at)}</td>
                <td>
                    <button class="btn-delete" onclick="deleteContactMessage(${record.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            break;
        case 'bookusnow-bookings':
            row.innerHTML = `
                <td>${record.id}</td>
                <td>${record.service_type}</td>
                <td>${record.client_name}</td>
                <td>${record.client_email}</td>
                <td>${record.client_phone}</td>
                <td>${record.business_name || '-'}</td>
                <td>${formatDate(record.preferred_date)}</td>
                <td>${formatDateTime(record.created_at)}</td>
                <td>
                    <a class="btn-whatsapp" href="${buildWhatsAppBillingLink(record, 'bookusnow')}" target="_blank" title="Send billing via WhatsApp">
                        <i class="fab fa-whatsapp"></i>
                    </a>
                    <button class="btn-delete" onclick="deleteBookusnowBooking(${record.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            break;
        case 'services':
            row.innerHTML = `
                <td>${record.id}</td>
                <td>${record.name}</td>
                <td>${record.category}</td>
                <td>${truncateText(record.description, 50)}</td>
                <td>K${record.price}</td>
                <td><span class="status-badge ${record.is_active ? 'active' : 'inactive'}">${record.is_active ? 'Active' : 'Inactive'}</span></td>
                <td>${formatDateTime(record.created_at)}</td>
                <td>
                    <button class="btn-edit" onclick="editService(${record.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-delete" onclick="deleteService(${record.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            break;
        case 'training-venues':
            row.innerHTML = `
                <td>${record.id}</td>
                <td>${record.name}</td>
                <td>${record.location}</td>
                <td>${record.province}</td>
                <td>${record.capacity}</td>
                <td><span class="status-badge ${record.is_active ? 'active' : 'inactive'}">${record.is_active ? 'Active' : 'Inactive'}</span></td>
                <td>${formatDateTime(record.created_at)}</td>
                <td>
                    <button class="btn-edit" onclick="editVenue(${record.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-delete" onclick="deleteVenue(${record.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            break;
    }
    
    return row;
}

// Modal management
function openScheduleModal(record = null) {
    editingRecord = record;
    const modal = document.getElementById('scheduleModal');
    const title = document.getElementById('scheduleModalTitle');
    const form = document.getElementById('scheduleForm');
    
    if (record) {
        title.textContent = 'Edit Training Schedule';
        form.venue.value = record.venue;
        form.province.value = record.province || '';
        form.date.value = record.date;
        form.time.value = record.time;
        form.slots.value = record.slots;
    } else {
        title.textContent = 'Add Training Schedule';
        form.reset();
    }
    
    modal.style.display = 'block';
}

function openServiceModal(record = null) {
    editingRecord = record;
    const modal = document.getElementById('serviceModal');
    const title = document.getElementById('serviceModalTitle');
    const form = document.getElementById('serviceForm');
    
    if (record) {
        title.textContent = 'Edit Service';
        form.name.value = record.name;
        form.category.value = record.category;
        form.description.value = record.description;
        form.price.value = record.price;
        form.is_active.checked = record.is_active == 1;
    } else {
        title.textContent = 'Add Service';
        form.reset();
        form.is_active.checked = true;
    }
    
    modal.style.display = 'block';
}

function openVenueModal(record = null) {
    editingRecord = record;
    const modal = document.getElementById('venueModal');
    const title = document.getElementById('venueModalTitle');
    const form = document.getElementById('venueForm');
    
    if (record) {
        title.textContent = 'Edit Training Venue';
        form.name.value = record.name;
        form.location.value = record.location;
        form.province.value = record.province;
        form.capacity.value = record.capacity;
        form.is_active.checked = record.is_active == 1;
    } else {
        title.textContent = 'Add Training Venue';
        form.reset();
        form.is_active.checked = true;
    }
    
    modal.style.display = 'block';
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
    editingRecord = null;
}

// Enhanced form handlers with database and UI synchronization
async function handleScheduleSubmit(e) {
    e.preventDefault();
    
    try {
        showLoading();
        
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        
        // Validate required fields
        if (!validateScheduleData(data)) {
            hideLoading();
            return;
        }
        
        let result;
        if (editingRecord) {
            data.id = editingRecord.id;
            result = await api.fetchAPI('update-schedule', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        } else {
            result = await api.fetchAPI('create-schedule', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        }
        
        if (result.success) {
            // Clear cache to force fresh data on next load
            clearDataCache();
            
            // Update UI immediately
            await syncScheduleData();
            
            UI.showSuccess({ title: 'Saved', message: result.message });
            closeAllModals();
            await loadDataForTab(currentTab);
            await loadDashboardStats();
            
            // Trigger public interface update
            await updatePublicInterface('training-schedules');
        } else {
            UI.showError({ title: 'Save Error', message: result.message });
        }
        
        hideLoading();
    } catch (error) {
        console.error('Error submitting schedule:', error);
        hideLoading();
        showNotification('Failed to save schedule', 'error');
    }
}

// Validate schedule data
function validateScheduleData(data) {
    const required = ['venue', 'date', 'time', 'slots'];
    const missing = required.filter(field => !data[field] || data[field].trim() === '');
    
    if (missing.length > 0) {
        UI.showError({ 
            title: 'Validation Error', 
            message: `Missing required fields: ${missing.join(', ')}` 
        });
        return false;
    }
    
    // Validate slots is a positive number
    if (isNaN(data.slots) || parseInt(data.slots) <= 0) {
        UI.showError({ 
            title: 'Validation Error', 
            message: 'Available slots must be a positive number' 
        });
        return false;
    }
    
    // Validate date is not in the past
    const selectedDate = new Date(data.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
        UI.showError({ 
            title: 'Validation Error', 
            message: 'Training date cannot be in the past' 
        });
        return false;
    }
    
    return true;
}

// Sync schedule data with database
async function syncScheduleData() {
    try {
        // Force refresh of training schedules data
        const result = await api.fetchAPI('training-schedules');
        if (result.success) {
            // Update any cached data
            const cacheKey = 'admin_data_cache';
            const cachedData = getCachedData(cacheKey);
            if (cachedData) {
                cachedData.data.trainingSchedules = result.data;
                setCachedData(cacheKey, cachedData.data);
            }
        }
    } catch (error) {
        console.warn('Failed to sync schedule data:', error);
    }
}

async function handleServiceSubmit(e) {
    e.preventDefault();
    
    try {
        showLoading();
        
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        data.is_active = formData.get('is_active') ? 1 : 0;
        
        // Validate required fields
        if (!validateServiceData(data)) {
            hideLoading();
            return;
        }
        
        let result;
        if (editingRecord) {
            data.id = editingRecord.id;
            result = await api.fetchAPI('update-service', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        } else {
            result = await api.fetchAPI('create-service', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        }
        
        if (result.success) {
            // Clear cache to force fresh data on next load
            clearDataCache();
            
            // Update UI immediately
            await syncServiceData();
            
            UI.showSuccess({ title: 'Saved', message: result.message });
            closeAllModals();
            await loadDataForTab(currentTab);
            await loadDashboardStats();
            
            // Trigger public interface update
            await updatePublicInterface('services');
        } else {
            UI.showError({ title: 'Save Error', message: result.message });
        }
        
        hideLoading();
    } catch (error) {
        console.error('Error submitting service:', error);
        hideLoading();
        showNotification('Failed to save service', 'error');
    }
}

// Validate service data
function validateServiceData(data) {
    const required = ['name', 'category', 'description', 'price'];
    const missing = required.filter(field => !data[field] || data[field].trim() === '');
    
    if (missing.length > 0) {
        UI.showError({ 
            title: 'Validation Error', 
            message: `Missing required fields: ${missing.join(', ')}` 
        });
        return false;
    }
    
    // Validate price is a positive number
    if (isNaN(data.price) || parseFloat(data.price) < 0) {
        UI.showError({ 
            title: 'Validation Error', 
            message: 'Price must be a positive number' 
        });
        return false;
    }
    
    return true;
}

// Sync service data with database
async function syncServiceData() {
    try {
        // Force refresh of services data
        const result = await api.fetchAPI('services');
        if (result.success) {
            // Update any cached data
            const cacheKey = 'admin_data_cache';
            const cachedData = getCachedData(cacheKey);
            if (cachedData) {
                cachedData.data.services = result.data;
                setCachedData(cacheKey, cachedData.data);
            }
        }
    } catch (error) {
        console.warn('Failed to sync service data:', error);
    }
}

async function handleVenueSubmit(e) {
    e.preventDefault();
    
    try {
        showLoading();
        
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        data.is_active = formData.get('is_active') ? 1 : 0;
        
        // Validate required fields
        if (!validateVenueData(data)) {
            hideLoading();
            return;
        }
        
        let result;
        if (editingRecord) {
            data.id = editingRecord.id;
            result = await api.fetchAPI('update-venue', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        } else {
            result = await api.fetchAPI('create-venue', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        }
        
        if (result.success) {
            // Clear cache to force fresh data on next load
            clearDataCache();
            
            // Update UI immediately
            await syncVenueData();
            
            UI.showSuccess({ title: 'Saved', message: result.message });
            closeAllModals();
            await loadDataForTab(currentTab);
            await loadDashboardStats();
            
            // Trigger public interface update
            await updatePublicInterface('training-venues');
        } else {
            UI.showError({ title: 'Save Error', message: result.message });
        }
        
        hideLoading();
    } catch (error) {
        console.error('Error submitting venue:', error);
        hideLoading();
        showNotification('Failed to save venue', 'error');
    }
}

// Validate venue data
function validateVenueData(data) {
    const required = ['name', 'location', 'province', 'capacity'];
    const missing = required.filter(field => !data[field] || data[field].trim() === '');
    
    if (missing.length > 0) {
        UI.showError({ 
            title: 'Validation Error', 
            message: `Missing required fields: ${missing.join(', ')}` 
        });
        return false;
    }
    
    // Validate capacity is a positive number
    if (isNaN(data.capacity) || parseInt(data.capacity) <= 0) {
        UI.showError({ 
            title: 'Validation Error', 
            message: 'Capacity must be a positive number' 
        });
        return false;
    }
    
    return true;
}

// Sync venue data with database
async function syncVenueData() {
    try {
        // Force refresh of training venues data
        const result = await api.fetchAPI('training-venues');
        if (result.success) {
            // Update any cached data
            const cacheKey = 'admin_data_cache';
            const cachedData = getCachedData(cacheKey);
            if (cachedData) {
                cachedData.data.trainingVenues = result.data;
                setCachedData(cacheKey, cachedData.data);
            }
        }
    } catch (error) {
        console.warn('Failed to sync venue data:', error);
    }
}

// Edit functions
async function editSchedule(id) {
    try {
        showLoading();
        const result = await api.fetchAPI(`get-schedule?id=${id}`);
        if (result.success) {
            openScheduleModal(result.data);
        } else {
            showNotification('Failed to load schedule details', 'error');
        }
        hideLoading();
    } catch (error) {
        console.error('Error editing schedule:', error);
        hideLoading();
        showNotification('Failed to load schedule details', 'error');
    }
}

async function editService(id) {
    try {
        showLoading();
        const result = await api.fetchAPI(`get-service?id=${id}`);
        if (result.success) {
            openServiceModal(result.data);
        } else {
            showNotification('Failed to load service details', 'error');
        }
        hideLoading();
    } catch (error) {
        console.error('Error editing service:', error);
        hideLoading();
        showNotification('Failed to load service details', 'error');
    }
}

async function editVenue(id) {
    try {
        showLoading();
        const result = await api.fetchAPI(`get-venue?id=${id}`);
        if (result.success) {
            openVenueModal(result.data);
        } else {
            showNotification('Failed to load venue details', 'error');
        }
        hideLoading();
    } catch (error) {
        console.error('Error editing venue:', error);
        hideLoading();
        showNotification('Failed to load venue details', 'error');
    }
}

// Delete functions
async function deleteSchedule(id) {
    UI.confirm({ title: 'Delete Schedule', message: 'Are you sure you want to delete this training schedule?', okText: 'Delete', onConfirm: async () => {
        await deleteRecord('delete-schedule', id);
    }});
}

async function deleteService(id) {
    UI.confirm({ title: 'Delete Service', message: 'Are you sure you want to delete this service?', okText: 'Delete', onConfirm: async () => {
        await deleteRecord('delete-service', id);
    }});
}

async function deleteVenue(id) {
    UI.confirm({ title: 'Delete Venue', message: 'Are you sure you want to delete this training venue?', okText: 'Delete', onConfirm: async () => {
        await deleteRecord('delete-venue', id);
    }});
}

async function deleteContactMessage(id) {
    UI.confirm({ title: 'Delete Message', message: 'Are you sure you want to delete this contact message?', okText: 'Delete', onConfirm: async () => {
        await deleteRecord('delete-contact', id);
    }});
}

async function deleteTrainingBooking(id) {
    UI.confirm({ title: 'Delete Booking', message: 'Are you sure you want to delete this training booking?', okText: 'Delete', onConfirm: async () => {
        await deleteRecord('delete-training-booking', id);
    }});
}

async function deleteServiceBooking(id) {
    UI.confirm({ title: 'Delete Booking', message: 'Are you sure you want to delete this service booking?', okText: 'Delete', onConfirm: async () => {
        await deleteRecord('delete-service-booking', id);
    }});
}

async function deleteBookusnowBooking(id) {
    UI.confirm({ title: 'Delete Booking', message: 'Are you sure you want to delete this Book Us Now booking?', okText: 'Delete', onConfirm: async () => {
        await deleteRecord('delete-bookusnow-booking', id);
    }});
}

// Generic delete function
async function deleteRecord(action, id) {
    try {
        showLoading();
        
        const result = await api.fetchAPI(action, {
            method: 'POST',
            body: JSON.stringify({ id: id })
        });
        
        if (result.success) {
            // Clear caches to force fresh data on next loads
            clearDataCache();

            // Best-effort local sync of updated dataset in admin
            const actionToSync = {
                'delete-schedule': { sync: syncScheduleData, type: 'training-schedules' },
                'delete-service': { sync: syncServiceData, type: 'services' },
                'delete-venue': { sync: syncVenueData, type: 'training-venues' }
            };

            if (actionToSync[action] && typeof actionToSync[action].sync === 'function') {
                try { await actionToSync[action].sync(); } catch (e) { console.warn('Sync after delete failed:', e); }
            }

            UI.showSuccess({ title: 'Deleted', message: result.message });
            await loadDataForTab(currentTab);
            await loadDashboardStats();

            // Notify public interface if this delete impacts public data
            if (actionToSync[action]) {
                try { await updatePublicInterface(actionToSync[action].type); } catch (e) { console.warn('Public update after delete failed:', e); }
            }
        } else {
            UI.showError({ title: 'Delete Error', message: result.message });
        }
        
        hideLoading();
    } catch (error) {
        console.error('Error deleting record:', error);
        hideLoading();
        showNotification('Failed to delete record', 'error');
    }
}

// Confirmation modal
function showConfirmModal(message, onConfirm) {
    // Legacy kept for compatibility, now defers to UI.confirm
    UI.confirm({ title: 'Confirm', message, onConfirm });
}

// Search functionality
function setupSearchListeners() {
    const searchInputs = document.querySelectorAll('.search-box input');
    searchInputs.forEach(input => {
        input.addEventListener('input', debounce(handleSearch, 300));
    });
}

function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    const tableId = e.target.id.replace('Search', 'Table');
    const table = document.getElementById(tableId);
    
    if (!table) return;
    
    const rows = table.querySelectorAll('tbody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

// Utility functions
function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString();
}

function formatDateTime(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString();
}

function truncateText(text, maxLength) {
    if (!text) return '-';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

// Build WhatsApp billing link for a booking record
function buildWhatsAppBillingLink(record, type = 'service') {
    const phoneRaw = (record.client_phone || '').toString();
    const phoneDigits = (phoneRaw || record.phone || '').toString().replace(/[^0-9]/g, '');
    const internationalPhone = normalizeToInternationalPhone(phoneDigits);

    const clientName = record.client_name || record.full_name || 'Client';
    const preferredDate = record.preferred_date ? formatDate(record.preferred_date) : (record.training_date ? formatDate(record.training_date) : '-');
    const trainingVenue = record.training_venue || '';
    const participants = record.number_of_participants || '';
    const serviceDesc = type === 'bookusnow'
        ? (record.service_type || '-')
        : (record.selected_services || record.service_type || (type === 'training' ? 'Training' : '-'));

    // You can edit the amount/terms here or wire to backend-calculated totals later
    const estimatedAmount = record.estimated_amount || '';
    const amountLine = estimatedAmount ? `\nAmount: ${estimatedAmount}` : '';

    const baseLines = [
        `Hello ${clientName},`,
        '',
        'We have received your submission/booking. Please find details below:',
        `Service: ${serviceDesc}`,
        `Preferred Date: ${preferredDate}`,
        '',
        '*Billing Information*',
        '*Account Number:* 0000325434',
        '*Account Name:* Newton Timothy',
        '*Bank:* Bank South Pacific'
    ];
    if (type === 'training') {
        if (trainingVenue) baseLines.push(`Venue: ${trainingVenue}`);
        if (participants) baseLines.push(`Participants: ${participants}`);
    }
    if (amountLine) baseLines.push(amountLine.replace(/\\n/g, ''));
    baseLines.push('', 'After payment, please reply here with the receipt or reference number to confirm. If you have any questions, feel free to ask.', '', '- Yage-O Veins Trading');

    const message = encodeURIComponent(baseLines.join('\n'));

    const url = `https://wa.me/${internationalPhone}?text=${message}`;
    return url;
}

function normalizeToInternationalPhone(phone) {
    // If number already starts with country code (e.g., 675...), keep it.
    // If it starts with 0, drop it. Adjust the default country code as needed.
    const DEFAULT_COUNTRY_CODE = '675'; // PNG; change if your audience differs
    if (!phone) return DEFAULT_COUNTRY_CODE;
    if (phone.startsWith('0')) {
        return DEFAULT_COUNTRY_CODE + phone.substring(1);
    }
    if (/^\d{8,15}$/.test(phone)) {
        // Looks like a plain number; if it doesn't start with country code, prepend default
        if (!phone.startsWith(DEFAULT_COUNTRY_CODE)) {
            return DEFAULT_COUNTRY_CODE + phone;
        }
        return phone;
    }
    return DEFAULT_COUNTRY_CODE;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Loading functions
function showLoading() {
    loadingOverlay.style.display = 'flex';
}

function hideLoading() {
    loadingOverlay.style.display = 'none';
}

// Notification system
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'check-circle';
        case 'error': return 'exclamation-circle';
        case 'warning': return 'exclamation-triangle';
        default: return 'info-circle';
    }
}

// Update last updated timestamp
function updateLastUpdated() {
    const now = new Date();
    const timeString = now.toLocaleTimeString();
    const dateString = now.toLocaleDateString();
    document.getElementById('lastUpdated').textContent = `Last updated: ${dateString} at ${timeString}`;
}

// Start auto-refresh timer
function startAutoRefresh() {
    // Refresh data every 5 minutes
    setInterval(async () => {
        try {
            await loadDashboardStats();
            await loadDataForTab(currentTab);
            updateLastUpdated();
        } catch (error) {
            console.error('Auto-refresh failed:', error);
        }
    }, 5 * 60 * 1000); // 5 minutes
}

// Refresh dashboard function
async function refreshDashboard() {
    try {
        showLoading();
        await loadDashboardStats();
        await loadDataForTab(currentTab);
        updateLastUpdated();
    UI.showSuccess({ title: 'Refreshed', message: 'Dashboard refreshed successfully' });
        hideLoading();
    } catch (error) {
        console.error('Failed to refresh dashboard:', error);
        hideLoading();
    UI.showError({ title: 'Refresh Error', message: 'Failed to refresh dashboard' });
    }
}

// Export data function - Optimized for performance
async function exportData() {
    try {
        showLoading();
        
        // Show export options modal
        const exportType = await showExportOptions();
        if (!exportType) {
            hideLoading();
            return;
        }
        
        // Show progress indicator
        showExportProgress();
        
        // Collect data based on export type with optimized fetching
        let allData = {};
        if (exportType === 'all') {
            allData = await fetchAllDataOptimized();
        } else {
            // Export only current tab data
            const result = await loadDataForCurrentTab();
            allData = { [currentTab]: result };
        }
        
        // Generate PDF with progress updates
        await generatePDFOptimized(allData, exportType);
        
        hideLoading();
        hideExportProgress();
        UI.showSuccess({ title: 'Export Complete', message: 'Data exported to PDF successfully!' });
        
    } catch (error) {
        console.error('Export error:', error);
        hideLoading();
        hideExportProgress();
        UI.showError({ title: 'Export Error', message: 'Failed to export data to PDF' });
    }
}

// Optimized data fetching with caching and parallel requests
async function fetchAllDataOptimized() {
    const startTime = Date.now();
    
    // Use cached data if available and recent (less than 5 minutes old)
    const cacheKey = 'admin_data_cache';
    const cachedData = getCachedData(cacheKey);
    if (cachedData && (Date.now() - cachedData.timestamp) < 300000) { // 5 minutes
        updateProgress('Using cached data...', 20);
        return cachedData.data;
    }
    
    updateProgress('Fetching data from server...', 10);
    
    // Create optimized API requests with timeout
    const apiRequests = [
        { key: 'trainingSchedules', endpoint: 'training-schedules' },
        { key: 'trainingBookings', endpoint: 'training-bookings' },
        { key: 'serviceBookings', endpoint: 'service-bookings' },
        { key: 'contactMessages', endpoint: 'contact-messages' },
        { key: 'bookusnowBookings', endpoint: 'bookusnow-bookings' },
        { key: 'services', endpoint: 'services' },
        { key: 'trainingVenues', endpoint: 'training-venues' }
    ];
    
    // Process requests in batches to avoid overwhelming the server
    const batchSize = 3;
    const allData = {};
    
    for (let i = 0; i < apiRequests.length; i += batchSize) {
        const batch = apiRequests.slice(i, i + batchSize);
        updateProgress(`Loading data batch ${Math.floor(i/batchSize) + 1}...`, 20 + (i/apiRequests.length) * 40);
        
        const batchPromises = batch.map(async ({ key, endpoint }) => {
            try {
                const result = await api.fetchAPI(endpoint);
                return { key, data: result.success ? result.data : [] };
            } catch (error) {
                console.warn(`Failed to fetch ${endpoint}:`, error);
                return { key, data: [] };
            }
        });
        
        const batchResults = await Promise.all(batchPromises);
        batchResults.forEach(({ key, data }) => {
            allData[key] = data;
        });
        
        // Small delay between batches to prevent server overload
        if (i + batchSize < apiRequests.length) {
            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }
    
    // Cache the results
    setCachedData(cacheKey, allData);
    
    const loadTime = Date.now() - startTime;
    console.log(`Data loaded in ${loadTime}ms`);
    
    return allData;
}

// Enhanced cache management functions
function getCachedData(key) {
    try {
        const cached = localStorage.getItem(key);
        return cached ? JSON.parse(cached) : null;
    } catch (error) {
        console.warn('Failed to get cached data:', error);
        return null;
    }
}

function setCachedData(key, data) {
    try {
        const cacheData = {
            data: data,
            timestamp: Date.now()
        };
        localStorage.setItem(key, JSON.stringify(cacheData));
    } catch (error) {
        console.warn('Failed to cache data:', error);
    }
}

// Clear all cached data to force fresh data loading
function clearDataCache() {
    try {
        const cacheKeys = [
            'admin_data_cache',
            'training_schedules_cache',
            'services_cache',
            'training_venues_cache'
        ];
        
        cacheKeys.forEach(key => {
            localStorage.removeItem(key);
        });
        
        console.log('Cache cleared successfully');
    } catch (error) {
        console.warn('Failed to clear cache:', error);
    }
}

// Update public interface after database changes
async function updatePublicInterface(dataType) {
    try {
        console.log(`Updating public interface for ${dataType}...`);
        
        // Create a custom event to notify other pages of data changes
        const updateEvent = new CustomEvent('dataUpdated', {
            detail: {
                type: dataType,
                timestamp: Date.now()
            }
        });
        
        // Dispatch the event
        window.dispatchEvent(updateEvent);
        
        // Also try to update any open public pages
        await notifyPublicPages(dataType);
        
        console.log(`Public interface updated for ${dataType}`);
    } catch (error) {
        console.warn('Failed to update public interface:', error);
    }
}

// Notify public pages of data changes
async function notifyPublicPages(dataType) {
    try {
        // This would typically involve WebSocket connections or Server-Sent Events
        // For now, we'll use localStorage as a simple notification mechanism
        const notification = {
            type: dataType,
            action: 'update',
            timestamp: Date.now()
        };
        
        localStorage.setItem('public_interface_update', JSON.stringify(notification));
        
        // Trigger a storage event for other tabs
        window.dispatchEvent(new StorageEvent('storage', {
            key: 'public_interface_update',
            newValue: JSON.stringify(notification)
        }));
        
    } catch (error) {
        console.warn('Failed to notify public pages:', error);
    }
}

// Progress indicator functions
function showExportProgress() {
    const progressOverlay = document.createElement('div');
    progressOverlay.id = 'exportProgressOverlay';
    progressOverlay.className = 'loading-overlay';
    progressOverlay.innerHTML = `
        <div class="loading-spinner">
            <i class="fas fa-file-pdf"></i>
            <p id="exportProgressText">Preparing export...</p>
            <div class="progress-bar">
                <div id="exportProgressBar" class="progress-fill"></div>
            </div>
        </div>
    `;
    document.body.appendChild(progressOverlay);
}

function hideExportProgress() {
    const progressOverlay = document.getElementById('exportProgressOverlay');
    if (progressOverlay) {
        progressOverlay.remove();
    }
}

function updateProgress(message, percentage) {
    const progressText = document.getElementById('exportProgressText');
    const progressBar = document.getElementById('exportProgressBar');
    
    if (progressText) {
        progressText.textContent = message;
    }
    
    if (progressBar) {
        progressBar.style.width = `${percentage}%`;
    }
}

// Show export options modal
function showExportOptions() {
    return new Promise((resolve) => {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.display = 'block';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Export Data Options</h2>
                    <span class="close" onclick="this.closest('.modal').remove()">&times;</span>
                </div>
                <div class="modal-body">
                    <p>Choose what data to export:</p>
                    <div class="export-options">
                        <label class="export-option">
                            <input type="radio" name="exportType" value="all" checked>
                            <span>Export All Data (All Tabs)</span>
                        </label>
                        <label class="export-option">
                            <input type="radio" name="exportType" value="current">
                            <span>Export Current Tab Only (${getCurrentTabName()})</span>
                        </label>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" onclick="this.closest('.modal').remove(); resolve(null)">Cancel</button>
                    <button type="button" class="btn-primary" onclick="
                        const selectedType = this.closest('.modal').querySelector('input[name=exportType]:checked').value;
                        this.closest('.modal').remove();
                        resolve(selectedType);
                    ">Export</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
                resolve(null);
            }
        });
    });
}

// Get current tab display name
function getCurrentTabName() {
    const tabNames = {
        'training-schedules': 'Training Schedules',
        'training-bookings': 'Training Bookings',
        'service-bookings': 'Service Bookings',
        'contact-messages': 'Contact Messages',
        'bookusnow-bookings': 'Book Us Now',
        'services': 'Services',
        'training-venues': 'Training Venues'
    };
    return tabNames[currentTab] || currentTab;
}

// Load data for current tab only
async function loadDataForCurrentTab() {
    try {
        const result = await api.fetchAPI(getCurrentTabEndpoint());
        return result.success ? result.data : [];
    } catch (error) {
        console.error('Error loading current tab data:', error);
        return [];
    }
}

// Get API endpoint for current tab
function getCurrentTabEndpoint() {
    const endpoints = {
        'training-schedules': 'training-schedules',
        'training-bookings': 'training-bookings',
        'service-bookings': 'service-bookings',
        'contact-messages': 'contact-messages',
        'bookusnow-bookings': 'bookusnow-bookings',
        'services': 'services',
        'training-venues': 'training-venues'
    };
    return endpoints[currentTab] || 'training-schedules';
}

// Optimized PDF generation with streaming and progress updates
async function generatePDFOptimized(allData, exportType) {
    updateProgress('Initializing PDF generation...', 60);
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Set up PDF styling
    const primaryColor = '#2c3e50';
    const secondaryColor = '#3498db';
    const textColor = '#333333';
    
    let currentY = 20;
    const pageWidth = doc.internal.pageSize.width;
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);
    
    // Add company header
    updateProgress('Adding company header...', 65);
    currentY = addCompanyHeader(doc, currentY, pageWidth, primaryColor, secondaryColor);
    
    // Add export info
    updateProgress('Adding export information...', 70);
    currentY = addExportInfo(doc, currentY, exportType);
    
    // Add statistics summary
    updateProgress('Adding statistics summary...', 75);
    currentY = addStatisticsSummary(doc, currentY, allData);
    
    // Add data tables with progress updates
    updateProgress('Generating data tables...', 80);
    currentY = await addDataTablesOptimized(doc, currentY, allData, exportType);
    
    // Add footer
    updateProgress('Finalizing PDF...', 95);
    addFooter(doc, pageWidth);
    
    // Save the PDF
    updateProgress('Saving PDF file...', 100);
    const fileName = `Yage-O_Veins_Trading_Data_Export_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
}

// Generate PDF with all data (legacy function for compatibility)
async function generatePDF(allData, exportType) {
    return await generatePDFOptimized(allData, exportType);
}

// Add company header to PDF
function addCompanyHeader(doc, startY, pageWidth, primaryColor, secondaryColor) {
    const margin = 20;
    let currentY = startY;
    
    // Company name
    doc.setFontSize(24);
    doc.setTextColor(primaryColor);
    doc.setFont(undefined, 'bold');
    doc.text('Yage-O Veins Trading', margin, currentY);
    currentY += 10;
    
    // Tagline
    doc.setFontSize(12);
    doc.setTextColor(secondaryColor);
    doc.setFont(undefined, 'normal');
    doc.text('Professional Trading Education & Consultation Services', margin, currentY);
    currentY += 15;
    
    // Contact info
    doc.setFontSize(10);
    doc.setTextColor('#666666');
    doc.text('Phone: +675 74467511 | Email: smeconsultancy47@gmail.com', margin, currentY);
    currentY += 5;
    doc.text('Location: K91 Building, Kainantu, EHP', margin, currentY);
    currentY += 15;
    
    // Line separator
    doc.setDrawColor(primaryColor);
    doc.setLineWidth(0.5);
    doc.line(margin, currentY, pageWidth - margin, currentY);
    currentY += 10;
    
    return currentY;
}

// Add export information
function addExportInfo(doc, startY, exportType) {
    const margin = 20;
    let currentY = startY;
    
    doc.setFontSize(14);
    doc.setTextColor('#2c3e50');
    doc.setFont(undefined, 'bold');
    doc.text('Data Export Report', margin, currentY);
    currentY += 8;
    
    doc.setFontSize(10);
    doc.setTextColor('#666666');
    doc.setFont(undefined, 'normal');
    doc.text(`Export Type: ${exportType === 'all' ? 'All Data' : 'Current Tab Only'}`, margin, currentY);
    currentY += 5;
    doc.text(`Generated: ${new Date().toLocaleString()}`, margin, currentY);
    currentY += 10;
    
    return currentY;
}

// Add statistics summary
function addStatisticsSummary(doc, startY, allData) {
    const margin = 20;
    let currentY = startY;
    
    doc.setFontSize(12);
    doc.setTextColor('#2c3e50');
    doc.setFont(undefined, 'bold');
    doc.text('Summary Statistics', margin, currentY);
    currentY += 8;
    
    // Calculate statistics
    const stats = {
        'Training Schedules': allData.trainingSchedules?.length || 0,
        'Training Bookings': allData.trainingBookings?.length || 0,
        'Service Bookings': allData.serviceBookings?.length || 0,
        'Contact Messages': allData.contactMessages?.length || 0,
        'Book Us Now': allData.bookusnowBookings?.length || 0,
        'Services': allData.services?.length || 0,
        'Training Venues': allData.trainingVenues?.length || 0
    };
    
    doc.setFontSize(10);
    doc.setTextColor('#333333');
    doc.setFont(undefined, 'normal');
    
    Object.entries(stats).forEach(([key, value]) => {
        if (value > 0 || allData[key.toLowerCase().replace(/\s+/g, '')]) {
            doc.text(`${key}: ${value}`, margin, currentY);
            currentY += 5;
        }
    });
    
    currentY += 10;
    return currentY;
}

// Optimized data tables with chunked processing
async function addDataTablesOptimized(doc, startY, allData, exportType) {
    let currentY = startY;
    const margin = 20;
    
    // Define table configurations for each data type
    const tableConfigs = {
        trainingSchedules: {
            title: 'Training Schedules',
            columns: ['ID', 'Venue', 'Date', 'Time', 'Slots', 'Created'],
            data: allData.trainingSchedules?.map(item => [
                item.id,
                item.venue,
                formatDate(item.date),
                item.time,
                item.slots,
                formatDateTime(item.created_at)
            ]) || []
        },
        trainingBookings: {
            title: 'Training Bookings',
            columns: ['ID', 'Venue', 'Date', 'Client', 'Email', 'Phone', 'Participants', 'Created'],
            data: allData.trainingBookings?.map(item => [
                item.id,
                item.training_venue,
                formatDate(item.training_date),
                item.full_name,
                item.email,
                item.phone,
                item.number_of_participants,
                formatDateTime(item.created_at)
            ]) || []
        },
        serviceBookings: {
            title: 'Service Bookings',
            columns: ['ID', 'Category', 'Services', 'Client', 'Email', 'Phone', 'Date', 'Created'],
            data: allData.serviceBookings?.map(item => [
                item.id,
                item.service_category,
                truncateText(item.selected_services, 30),
                item.client_name,
                item.client_email,
                item.client_phone,
                formatDate(item.preferred_date),
                formatDateTime(item.created_at)
            ]) || []
        },
        contactMessages: {
            title: 'Contact Messages',
            columns: ['ID', 'Name', 'Email', 'Phone', 'Subject', 'Message', 'Created'],
            data: allData.contactMessages?.map(item => [
                item.id,
                item.name,
                item.email,
                item.phone || '-',
                item.subject || '-',
                truncateText(item.message, 30),
                formatDateTime(item.created_at)
            ]) || []
        },
        bookusnowBookings: {
            title: 'Book Us Now',
            columns: ['ID', 'Service Type', 'Client', 'Email', 'Phone', 'Business', 'Date', 'Created'],
            data: allData.bookusnowBookings?.map(item => [
                item.id,
                item.service_type,
                item.client_name,
                item.client_email,
                item.client_phone,
                item.business_name || '-',
                formatDate(item.preferred_date),
                formatDateTime(item.created_at)
            ]) || []
        },
        services: {
            title: 'Services',
            columns: ['ID', 'Name', 'Category', 'Description', 'Price', 'Status', 'Created'],
            data: allData.services?.map(item => [
                item.id,
                item.name,
                item.category,
                truncateText(item.description, 30),
                `K${item.price}`,
                item.is_active ? 'Active' : 'Inactive',
                formatDateTime(item.created_at)
            ]) || []
        },
        trainingVenues: {
            title: 'Training Venues',
            columns: ['ID', 'Name', 'Location', 'Province', 'Capacity', 'Status', 'Created'],
            data: allData.trainingVenues?.map(item => [
                item.id,
                item.name,
                item.location,
                item.province,
                item.capacity,
                item.is_active ? 'Active' : 'Inactive',
                formatDateTime(item.created_at)
            ]) || []
        }
    };
    
    // Add tables based on export type with progress updates
    if (exportType === 'all') {
        const tableEntries = Object.entries(tableConfigs);
        for (let i = 0; i < tableEntries.length; i++) {
            const [key, config] = tableEntries[i];
            if (config.data.length > 0) {
                updateProgress(`Adding ${config.title}...`, 80 + (i / tableEntries.length) * 15);
                currentY = await addTableToPDFOptimized(doc, currentY, config.title, config.columns, config.data);
                
                // Allow UI to update between tables
                await new Promise(resolve => setTimeout(resolve, 10));
            }
        }
    } else {
        // Add only current tab table
        const currentTabKey = currentTab.replace('-', '');
        const config = tableConfigs[currentTabKey];
        if (config && config.data.length > 0) {
            updateProgress(`Adding ${config.title}...`, 85);
            currentY = await addTableToPDFOptimized(doc, currentY, config.title, config.columns, config.data);
        }
    }
    
    return currentY;
}

// Add data tables to PDF (legacy function for compatibility)
function addDataTables(doc, startY, allData, exportType) {
    return addDataTablesOptimized(doc, startY, allData, exportType);
}

// Optimized table addition with chunked processing
async function addTableToPDFOptimized(doc, startY, title, columns, data) {
    const margin = 20;
    let currentY = startY;
    
    // Check if we need a new page
    if (currentY > 250) {
        doc.addPage();
        currentY = 20;
    }
    
    // Add table title
    doc.setFontSize(12);
    doc.setTextColor('#2c3e50');
    doc.setFont(undefined, 'bold');
    doc.text(title, margin, currentY);
    currentY += 8;
    
    if (data.length === 0) {
        doc.setFontSize(10);
        doc.setTextColor('#666666');
        doc.setFont(undefined, 'normal');
        doc.text('No data available', margin, currentY);
        currentY += 15;
        return currentY;
    }
    
    // Process large datasets in chunks to prevent browser freezing
    const chunkSize = 50; // Process 50 rows at a time
    const chunks = [];
    
    for (let i = 0; i < data.length; i += chunkSize) {
        chunks.push(data.slice(i, i + chunkSize));
    }
    
    // Prepare data for jsPDF autoTable
    const tableData = data.map(row => row.map(cell => String(cell || '')));
    
    // Add table using jsPDF autoTable with optimized settings
    doc.autoTable({
        head: [columns],
        body: tableData,
        startY: currentY,
        margin: { left: margin, right: margin },
        styles: {
            fontSize: 8,
            cellPadding: 2,
            overflow: 'linebreak',
            halign: 'left',
            cellWidth: 'auto'
        },
        headStyles: {
            fillColor: '#2c3e50',
            textColor: '#ffffff',
            fontStyle: 'bold'
        },
        alternateRowStyles: {
            fillColor: '#f8f9fa'
        },
        tableWidth: 'auto',
        showHead: 'everyPage',
        didDrawPage: function(data) {
            // Add page numbers
            const pageCount = doc.internal.getNumberOfPages();
            const pageSize = doc.internal.pageSize;
            const pageHeight = pageSize.height || pageSize.getHeight();
            doc.setFontSize(8);
            doc.setTextColor('#666666');
            doc.text(`Page ${doc.internal.getCurrentPageInfo().pageNumber} of ${pageCount}`, 
                     pageSize.width - 30, pageHeight - 10);
        }
    });
    
    currentY = doc.lastAutoTable.finalY + 10;
    
    return currentY;
}

// Add a table to the PDF (legacy function for compatibility)
function addTableToPDF(doc, startY, title, columns, data) {
    return addTableToPDFOptimized(doc, startY, title, columns, data);
}

// Add footer to PDF
function addFooter(doc, pageWidth) {
    const pageCount = doc.internal.getNumberOfPages();
    
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        
        // Footer line
        doc.setDrawColor('#e0e0e0');
        doc.setLineWidth(0.5);
        doc.line(20, 280, pageWidth - 20, 280);
        
        // Footer text
        doc.setFontSize(8);
        doc.setTextColor('#666666');
        doc.text('© 2025 Yage-O Veins Trading. All rights reserved.', 20, 285);
        doc.text(`Generated on ${new Date().toLocaleDateString()}`, pageWidth - 100, 285);
    }
}

// View recent bookings function
function viewRecentBookings() {
    // Switch to training bookings tab and show recent ones
    switchTab('training-bookings');
    showNotification('Showing recent training bookings', 'info');
}

// Global functions for onclick handlers
window.editSchedule = editSchedule;
window.editService = editService;
window.editVenue = editVenue;
window.deleteSchedule = deleteSchedule;
window.deleteService = deleteService;
window.deleteVenue = deleteVenue;
window.deleteContactMessage = deleteContactMessage;
window.deleteTrainingBooking = deleteTrainingBooking;
window.deleteServiceBooking = deleteServiceBooking;
window.deleteBookusnowBooking = deleteBookusnowBooking;
window.closeModal = closeAllModals;
window.refreshDashboard = refreshDashboard;
window.exportData = exportData;
window.viewRecentBookings = viewRecentBookings;           