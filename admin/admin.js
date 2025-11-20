// Admin Dashboard JavaScript

// Ensure API class is loaded
if (typeof API === 'undefined') {
    console.error('API class not found. Make sure api.js is loaded before admin.js');
}

const api = new API(); // Create an instance of the API class

// DOM Elements
const tabButtons = document.querySelectorAll('.tab-navigation .tab-btn');
const tabPanes = document.querySelectorAll('.tab-content .tab-pane');
const logoutBtn = document.getElementById('logoutBtn');

// Data tables
const contactMessagesTableBody = document.querySelector('#contactMessagesTable tbody');
const trainingBookingsTableBody = document.querySelector('#trainingBookingsTable tbody');
const serviceBookingsTableBody = document.querySelector('#serviceBookingsTable tbody');
const trainingScheduleBookingsTableBody = document.querySelector('#trainingScheduleBookingsTable tbody');
const servicesPageBookingsTableBody = document.querySelector('#servicesPageBookingsTable tbody');

// No data messages
const noContactMessages = document.getElementById('noContactMessages');
const noTrainingBookings = document.getElementById('noTrainingBookings');
const noServiceBookings = document.getElementById('noServiceBookings');
const noTrainingScheduleBookings = document.getElementById('noTrainingScheduleBookings');
const noServicesPageBookings = document.getElementById('noServicesPageBookings');

// Function to switch tabs
function switchTab(tabId) {
    // Deactivate all tabs and panes
    tabButtons.forEach(btn => btn.classList.remove('active'));
    tabPanes.forEach(pane => pane.classList.remove('active'));

    // Activate selected tab and pane
    const selectedTabBtn = document.querySelector(`.tab-navigation .tab-btn[data-tab="${tabId}"]`);
    const selectedTabPane = document.getElementById(`${tabId}-tab`);

    if (selectedTabBtn && selectedTabPane) {
        selectedTabBtn.classList.add('active');
        selectedTabPane.classList.add('active');
        loadDataForTab(tabId); // Load data when tab is switched
    }
}

// Function to load data for a specific tab
async function loadDataForTab(tabId) {
    console.log(`Loading data for ${tabId}...`);
    let data = [];
    let tableBody;
    let noDataMessageElement;

    try {
        switch (tabId) {
            case 'contact-messages':
                const contactResult = await api.fetchAPI('contact-messages');
                data = contactResult.success ? contactResult.data : [];
                tableBody = contactMessagesTableBody;
                noDataMessageElement = noContactMessages;
                break;
            case 'training-bookings':
                const trainingResult = await api.fetchAPI('training-schedule-bookings');
                data = trainingResult.success ? trainingResult.data : [];
                tableBody = trainingBookingsTableBody;
                noDataMessageElement = noTrainingBookings;
                break;
            case 'service-bookings':
                const serviceResult = await api.fetchAPI('service-bookings');
                data = serviceResult.success ? serviceResult.data : [];
                tableBody = serviceBookingsTableBody;
                noDataMessageElement = noServiceBookings;
                break;
            case 'training-schedule-bookings':
                const trainingScheduleResult = await api.fetchAPI('training-schedule-bookings');
                data = trainingScheduleResult.success ? trainingScheduleResult.data : [];
                tableBody = trainingScheduleBookingsTableBody;
                noDataMessageElement = noTrainingScheduleBookings;
                break;
            case 'services-page-bookings':
                const servicesPageResult = await api.fetchAPI('service-bookings');
                data = servicesPageResult.success ? servicesPageResult.data : [];
                tableBody = servicesPageBookingsTableBody;
                noDataMessageElement = noServicesPageBookings;
                break;
            default:
                console.warn('Unknown tab ID:', tabId);
                return;
        }

        renderTable(tableBody, data, tabId);
        if (data.length === 0) {
            noDataMessageElement.style.display = 'block';
            tableBody.closest('.data-table-container').querySelector('.data-table').style.display = 'none';
        } else {
            noDataMessageElement.style.display = 'none';
            tableBody.closest('.data-table-container').querySelector('.data-table').style.display = 'table';
        }

    } catch (error) {
        console.error(`Error loading data for ${tabId}:`, error);
        // Display an error message to the user
        if (noDataMessageElement) {
            noDataMessageElement.textContent = `Error loading data: ${error.message}. Please try again.`;
            noDataMessageElement.style.display = 'block';
        }
        if (tableBody) {
            tableBody.innerHTML = ''; // Clear any partial data
            tableBody.closest('.data-table-container').querySelector('.data-table').style.display = 'none';
        }
    }
}

// Function to render data into tables with CRUD actions
function renderTable(tableBody, data, tabId) {
    tableBody.innerHTML = ''; // Clear existing rows

    if (!data || data.length === 0) {
        return;
    }

    data.forEach(item => {
        const row = document.createElement('tr');
        let cellsHtml = '';

        switch (tabId) {
            case 'contact-messages':
                cellsHtml = `
                    <td>${item.id}</td>
                    <td>${item.name}</td>
                    <td>${item.email}</td>
                    <td>${item.phone || 'N/A'}</td>
                    <td>${item.subject}</td>
                    <td>${item.message}</td>
                    <td>${new Date(item.created_at).toLocaleString()}</td>
                    <td class="action-buttons">
                        <button class="btn-view" onclick="viewRecord('contact_messages', ${item.id})" title="View Details">👁️</button>
                        <button class="btn-delete" onclick="deleteRecord('contact_messages', ${item.id})" title="Delete">🗑️</button>
                    </td>
                `;
                break;
            case 'training-bookings':
                cellsHtml = `
                    <td>${item.id}</td>
                    <td>${item.training_venue}</td>
                    <td>${item.training_date}</td>
                    <td>${item.training_location}</td>
                    <td>${item.full_name}</td>
                    <td>${item.email}</td>
                    <td>${item.phone}</td>
                    <td>${item.business_name || 'N/A'}</td>
                    <td>${item.number_of_participants}</td>
                    <td>${item.special_requirements || 'N/A'}</td>
                    <td>${new Date(item.created_at).toLocaleString()}</td>
                    <td class="action-buttons">
                        <button class="btn-view" onclick="viewRecord('training_schedule_bookings', ${item.id})" title="View Details">👁️</button>
                        <button class="btn-edit" onclick="editRecord('training_schedule_bookings', ${item.id})" title="Edit">✏️</button>
                        <button class="btn-delete" onclick="deleteRecord('training_schedule_bookings', ${item.id})" title="Delete">🗑️</button>
                    </td>
                `;
                break;
            case 'service-bookings':
                cellsHtml = `
                    <td>${item.id}</td>
                    <td>${item.service_category}</td>
                    <td>${item.selected_services}</td>
                    <td>${item.client_name}</td>
                    <td>${item.client_email}</td>
                    <td>${item.client_phone}</td>
                    <td>${item.business_name || 'N/A'}</td>
                    <td>${item.preferred_date || 'N/A'}</td>
                    <td>${item.additional_requirements || 'N/A'}</td>
                    <td>${new Date(item.created_at).toLocaleString()}</td>
                    <td class="action-buttons">
                        <button class="btn-view" onclick="viewRecord('service_bookings', ${item.id})" title="View Details">👁️</button>
                        <button class="btn-edit" onclick="editRecord('service_bookings', ${item.id})" title="Edit">✏️</button>
                        <button class="btn-delete" onclick="deleteRecord('service_bookings', ${item.id})" title="Delete">🗑️</button>
                    </td>
                `;
                break;
            case 'training-schedule-bookings':
                cellsHtml = `
                    <td>${item.id}</td>
                    <td>${item.training_venue}</td>
                    <td>${item.training_date}</td>
                    <td>${item.training_location}</td>
                    <td>${item.full_name}</td>
                    <td>${item.email}</td>
                    <td>${item.phone}</td>
                    <td>${item.business_name || 'N/A'}</td>
                    <td>${item.number_of_participants}</td>
                    <td>${item.special_requirements || 'N/A'}</td>
                    <td>${new Date(item.created_at).toLocaleString()}</td>
                    <td class="action-buttons">
                        <button class="btn-view" onclick="viewRecord('training_schedule_bookings', ${item.id})" title="View Details">👁️</button>
                        <button class="btn-edit" onclick="editRecord('training_schedule_bookings', ${item.id})" title="Edit">✏️</button>
                        <button class="btn-delete" onclick="deleteRecord('training_schedule_bookings', ${item.id})" title="Delete">🗑️</button>
                    </td>
                `;
                break;
            case 'services-page-bookings':
                cellsHtml = `
                    <td>${item.id}</td>
                    <td>${item.service_category}</td>
                    <td>${item.selected_services}</td>
                    <td>${item.client_name}</td>
                    <td>${item.client_email}</td>
                    <td>${item.client_phone}</td>
                    <td>${item.business_name || 'N/A'}</td>
                    <td>${item.preferred_date || 'N/A'}</td>
                    <td>${item.additional_requirements || 'N/A'}</td>
                    <td>${new Date(item.created_at).toLocaleString()}</td>
                    <td class="action-buttons">
                        <button class="btn-view" onclick="viewRecord('service_bookings', ${item.id})" title="View Details">👁️</button>
                        <button class="btn-edit" onclick="editRecord('service_bookings', ${item.id})" title="Edit">✏️</button>
                        <button class="btn-delete" onclick="deleteRecord('service_bookings', ${item.id})" title="Delete">🗑️</button>
                    </td>
                `;
                break;
        }
        row.innerHTML = cellsHtml;
        tableBody.appendChild(row);
    });
}

// CRUD Operations
async function viewRecord(tableName, id) {
    try {
        const result = await api.fetchAPI(`get-${tableName.replace('_', '-')}?id=${id}`);
        if (result.success) {
            showModal('View Record', createViewContent(result.data, tableName), false, id, tableName);
        } else {
            alert('Error loading record: ' + result.message);
        }
    } catch (error) {
        console.error('Error viewing record:', error);
        alert('Error viewing record: ' + error.message);
    }
}

async function editRecord(tableName, id) {
    try {
        const result = await api.fetchAPI(`get-${tableName.replace('_', '-')}?id=${id}`);
        if (result.success) {
            showModal('Edit Record', createEditForm(result.data, tableName), true, id, tableName);
        } else {
            alert('Error loading record: ' + result.message);
        }
    } catch (error) {
        console.error('Error editing record:', error);
        alert('Error editing record: ' + error.message);
    }
}

async function deleteRecord(tableName, id) {
    if (!confirm('Are you sure you want to delete this record? This action cannot be undone.')) {
        return;
    }

    try {
        const response = await fetch(`${api.baseURL}?action=delete-${tableName.replace('_', '-')}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ id: id })
        });

        const result = await response.json();
        if (result.success) {
            alert('Record deleted successfully!');
            // Reload current tab data
            const activeTab = document.querySelector('.tab-navigation .tab-btn.active');
            if (activeTab) {
                loadDataForTab(activeTab.dataset.tab);
            }
        } else {
            alert('Error deleting record: ' + result.message);
        }
    } catch (error) {
        console.error('Error deleting record:', error);
        alert('Error deleting record: ' + error.message);
    }
}

// Modal functionality
function showModal(title, content, isEditable = false, recordId = null, tableName = null) {
    // Remove existing modal
    const existingModal = document.getElementById('adminModal');
    if (existingModal) {
        existingModal.remove();
    }

    const modal = document.createElement('div');
    modal.id = 'adminModal';
    modal.className = 'modal';
    
    // Store record information for editing
    if (recordId && tableName) {
        modal.dataset.recordId = recordId;
        modal.dataset.tableName = tableName;
    }
    
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>${title}</h3>
                <span class="close" onclick="closeModal()">&times;</span>
            </div>
            <div class="modal-body">
                ${content}
            </div>
            ${isEditable ? '<div class="modal-footer"><button onclick="saveRecord()" class="btn-save">Save Changes</button></div>' : ''}
        </div>
    `;

    document.body.appendChild(modal);
    modal.style.display = 'block';
}

function closeModal() {
    const modal = document.getElementById('adminModal');
    if (modal) {
        modal.remove();
    }
}

function createViewContent(data, tableName) {
    let content = '<div class="record-details">';
    for (const [key, value] of Object.entries(data)) {
        if (key !== 'id') {
            const label = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            const displayValue = value || 'N/A';
            content += `
                <div class="detail-row">
                    <strong>${label}:</strong>
                    <span>${displayValue}</span>
                </div>
            `;
        }
    }
    content += '</div>';
    return content;
}

function createEditForm(data, tableName) {
    let formContent = '<form id="editForm">';
    for (const [key, value] of Object.entries(data)) {
        if (key !== 'id' && key !== 'created_at') {
            const label = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            const inputType = key.includes('email') ? 'email' : 
                            key.includes('phone') ? 'tel' : 
                            key.includes('date') ? 'date' : 
                            key.includes('message') || key.includes('requirements') || key.includes('notes') ? 'textarea' : 'text';
            
            if (inputType === 'textarea') {
                formContent += `
                    <div class="form-group">
                        <label>${label}:</label>
                        <textarea name="${key}" rows="3">${value || ''}</textarea>
                    </div>
                `;
            } else {
                formContent += `
                    <div class="form-group">
                        <label>${label}:</label>
                        <input type="${inputType}" name="${key}" value="${value || ''}">
                    </div>
                `;
            }
        }
    }
    formContent += '</form>';
    return formContent;
}

async function saveRecord() {
    const form = document.getElementById('editForm');
    if (!form) return;

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    // Get the current record ID from the modal
    const modal = document.getElementById('adminModal');
    const recordId = modal.dataset.recordId;
    const tableName = modal.dataset.tableName;
    
    if (!recordId || !tableName) {
        alert('Error: Record information not found');
        return;
    }

    // Add the ID to the data
    data.id = recordId;

    try {
        const response = await fetch(`${api.baseURL}?action=update-${tableName.replace('_', '-')}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (result.success) {
            alert('Record updated successfully!');
            closeModal();
            // Reload current tab data
            const activeTab = document.querySelector('.tab-navigation .tab-btn.active');
            if (activeTab) {
                loadDataForTab(activeTab.dataset.tab);
            }
        } else {
            alert('Error updating record: ' + result.message);
        }
    } catch (error) {
        console.error('Error saving record:', error);
        alert('Error saving record: ' + error.message);
    }
}

// Event Listeners
tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        const tabId = button.dataset.tab;
        switchTab(tabId);
    });
});

// Initial load: activate the first tab and load its data
document.addEventListener('DOMContentLoaded', () => {
    const initialTab = document.querySelector('.tab-navigation .tab-btn.active');
    if (initialTab) {
        switchTab(initialTab.dataset.tab);
    } else if (tabButtons.length > 0) {
        // Fallback to activate the very first tab if no active class is set
        tabButtons[0].classList.add('active');
        tabPanes[0].classList.add('active');
        switchTab(tabButtons[0].dataset.tab);
    }
});

// Basic Logout functionality (can be expanded with actual authentication)
if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        alert('Logged out. (Authentication not implemented)');
        window.location.href = '../Pages/html/index.html'; // Redirect to home page
    });
}

// Close modal when clicking outside
window.addEventListener('click', (event) => {
    const modal = document.getElementById('adminModal');
    if (event.target === modal) {
        closeModal();
    }
});
