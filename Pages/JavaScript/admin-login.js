// Admin Login System
class AdminLogin {
    constructor() {
        this.modal = document.getElementById('adminLoginModal');
        this.form = document.getElementById('adminLoginForm');
        this.usernameInput = document.getElementById('adminUsername');
        this.passwordInput = document.getElementById('adminPassword');
        this.rememberMe = document.getElementById('rememberMe');
        
        this.init();
    }

    init() {
        // Check if user is already logged in
        this.checkLoginStatus();
        
        // Add event listeners
        this.form.addEventListener('submit', (e) => this.handleLogin(e));
        
        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.closeModal();
            }
        });

        // Close modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal.style.display === 'block') {
                this.closeModal();
            }
        });

        // Auto-focus username field when modal opens
        this.modal.addEventListener('shown', () => {
            this.usernameInput.focus();
        });

        // Open via hash only when it's exactly #admin-login
        if (window.location.hash === '#admin-login') {
            this.openModal();
        }

        // React to future hash changes
        window.addEventListener('hashchange', () => {
            if (window.location.hash === '#admin-login') {
                this.openModal();
            } else if (this.modal && this.modal.style.display === 'block') {
                this.closeModal();
            }
        });
    }

    checkLoginStatus() {
        const token = localStorage.getItem('adminToken');
        const rememberMe = localStorage.getItem('adminRememberMe');
        
        // Only redirect to admin if user is already on admin page or explicitly accessing admin
        if (token && rememberMe === 'true') {
            const currentPath = window.location.pathname;
            const isOnAdminPage = currentPath.includes('admin.html');
            
            // If user is on admin page, ensure they stay logged in
            if (isOnAdminPage) {
                // User is already on admin page, no need to redirect
                return;
            }
            
            // If user is not on admin page, don't auto-redirect
            // They need to explicitly click the admin button
            console.log('User is logged in but on public page - no auto-redirect');
        }
    }

    handleLogin(e) {
        e.preventDefault();
        
        const username = this.usernameInput.value.trim();
        const password = this.passwordInput.value;
        const remember = this.rememberMe.checked;

        if (!username || !password) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        // Show loading state
        this.setLoadingState(true);

        // Simulate API call (replace with actual authentication)
        setTimeout(() => {
            if (this.authenticateUser(username, password)) {
                this.loginSuccess(username, remember);
            } else {
                this.loginError();
            }
            this.setLoadingState(false);
        }, 1000);
    }

    authenticateUser(username, password) {
        // Replace this with actual authentication logic
        // For demo purposes, using simple credentials
        const validCredentials = {
            'admin': 'admin123',
            'yageo': 'yageo2024',
            'supervisor': 'super123'
        };

        return validCredentials[username] === password;
    }

    loginSuccess(username, remember) {
        // Generate simple token (replace with proper JWT in production)
        const token = btoa(username + '_' + Date.now() + '_' + Math.random());
        
        // Store authentication data
        localStorage.setItem('adminToken', token);
        localStorage.setItem('adminUsername', username);
        localStorage.setItem('adminRememberMe', remember);
        
        if (remember) {
            localStorage.setItem('adminLoginTime', Date.now());
        }

        this.showNotification(`Welcome back, ${username}!`, 'success');
        
        // Close modal and redirect
        setTimeout(() => {
            this.closeModal();
            this.redirectToAdmin();
        }, 1000);
    }

    loginError() {
        this.showNotification('Invalid username or password', 'error');
        this.passwordInput.value = '';
        this.passwordInput.focus();
        
        // Add shake animation
        this.form.classList.add('shake');
        setTimeout(() => {
            this.form.classList.remove('shake');
        }, 500);
    }

    redirectToAdmin() {
        // Redirect to admin dashboard
        window.location.href = '../html/admin.html';
    }

    setLoadingState(loading) {
        const button = this.form.querySelector('.admin-login-btn');
        const originalText = button.innerHTML;
        
        if (loading) {
            button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';
            button.disabled = true;
        } else {
            button.innerHTML = originalText;
            button.disabled = false;
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `admin-notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${this.getNotificationIcon(type)}"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">&times;</button>
        `;

        // Add to page
        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                }
            }, 300);
        }, 5000);
    }

    getNotificationIcon(type) {
        const icons = {
            'success': 'check-circle',
            'error': 'exclamation-circle',
            'warning': 'exclamation-triangle',
            'info': 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    openModal() {
        this.modal.classList.add('show');
        this.modal.style.display = 'block';
        this.usernameInput.focus();
        
        // Add body scroll lock
        document.body.style.overflow = 'hidden';
        
        // Trigger shown event
        this.modal.dispatchEvent(new Event('shown'));
    }

    closeModal() {
        this.modal.classList.remove('show');
        this.modal.style.display = 'none';
        
        // Restore body scroll
        document.body.style.overflow = '';
        
        // Clear form
        this.form.reset();
        
        // Remove any error states
        this.form.classList.remove('shake');
    }

    logout() {
        // Clear authentication data
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUsername');
        localStorage.removeItem('adminRememberMe');
        localStorage.removeItem('adminLoginTime');
        
        // Redirect to home page
        window.location.href = 'index.html';
    }
}

// Global functions for HTML onclick events
function openAdminLogin() {
    console.log('openAdminLogin called');
    if (window.adminLogin) {
        window.adminLogin.openModal();
    } else {
        console.log('adminLogin not available yet, retrying...');
        // Retry after a short delay if adminLogin is not ready
        setTimeout(() => {
            if (window.adminLogin) {
                window.adminLogin.openModal();
            } else {
                console.error('adminLogin still not available');
            }
        }, 100);
    }
}

function closeAdminLogin() {
    if (window.adminLogin) {
        window.adminLogin.closeModal();
    }
}

// Initialize admin login system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.adminLogin = new AdminLogin();
    
    // Ensure admin links work immediately
    const adminLinks = document.querySelectorAll('.admin-gear');
    adminLinks.forEach(link => {
        // Remove any existing event listeners that might interfere
        link.removeEventListener('click', openAdminLogin);
        // Add the click handler directly
        link.addEventListener('click', function(e) {
            console.log('Admin link clicked via direct handler');
            e.stopPropagation(); // Prevent any other handlers
            openAdminLogin();
        });
    });
});

// Add CSS for notifications and animations
const adminStyles = `
    .admin-notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: #fff;
        border-radius: 8px;
        padding: 15px 20px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        border-left: 4px solid #063366;
        z-index: 3000;
        transform: translateX(400px);
        transition: transform 0.3s ease;
        display: flex;
        align-items: center;
        gap: 12px;
        max-width: 350px;
    }

    .admin-notification.show {
        transform: translateX(0);
    }

    .admin-notification.success {
        border-left-color: #28a745;
    }

    .admin-notification.error {
        border-left-color: #dc3545;
    }

    .admin-notification.warning {
        border-left-color: #ffc107;
    }

    .admin-notification.info {
        border-left-color: #17a2b8;
    }

    .admin-notification i {
        font-size: 1.2rem;
    }

    .admin-notification.success i {
        color: #28a745;
    }

    .admin-notification.error i {
        color: #dc3545;
    }

    .admin-notification.warning i {
        color: #ffc107;
    }

    .admin-notification.info i {
        color: #17a2b8;
    }

    .admin-notification button {
        background: none;
        border: none;
        font-size: 1.2rem;
        cursor: pointer;
        color: #666;
        margin-left: auto;
        padding: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: all 0.2s ease;
    }

    .admin-notification button:hover {
        background: #f0f0f0;
        color: #333;
    }

    .shake {
        animation: shake 0.5s ease-in-out;
    }

    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }

    .admin-login-btn:disabled {
        opacity: 0.7;
        cursor: not-allowed;
        transform: none !important;
    }

    @media (max-width: 768px) {
        .admin-notification {
            right: 10px;
            left: 10px;
            max-width: none;
            transform: translateY(-100px);
        }
        
        .admin-notification.show {
            transform: translateY(0);
        }
    }
`;

// Inject styles
const styleSheet = document.createElement('style');
styleSheet.textContent = adminStyles;
document.head.appendChild(styleSheet);
