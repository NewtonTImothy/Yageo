// Admin Authentication Protection
class AdminAuth {
    constructor() {
        this.init();
    }

    init() {
        // Check authentication before allowing access
        this.checkAuth();
        
        // Add logout functionality to the logout button
        this.setupLogout();
        
        // Add session timeout warning
        this.setupSessionTimeout();
    }

    checkAuth() {
        const token = localStorage.getItem('adminToken');
        const username = localStorage.getItem('adminUsername');
        
        if (!token || !username) {
            this.redirectToLogin();
            return;
        }

        // Validate token (in production, this should verify with the server)
        if (!this.isValidToken(token)) {
            this.clearAuth();
            this.redirectToLogin();
            return;
        }

        // Update UI to show logged-in user
        this.updateUserInterface(username);
        
        // Check if session has expired
        this.checkSessionExpiry();
    }

    isValidToken(token) {
        try {
            // Decode the simple token (replace with proper JWT validation in production)
            const decoded = atob(token);
            const parts = decoded.split('_');
            
            if (parts.length !== 3) return false;
            
            const timestamp = parseInt(parts[1]);
            const now = Date.now();
            
            // Token expires after 24 hours (86400000 ms)
            const maxAge = 24 * 60 * 60 * 1000;
            
            return (now - timestamp) < maxAge;
        } catch (error) {
            return false;
        }
    }

    checkSessionExpiry() {
        const loginTime = localStorage.getItem('adminLoginTime');
        if (loginTime) {
            const now = Date.now();
            const sessionDuration = 24 * 60 * 60 * 1000; // 24 hours
            const timeLeft = sessionDuration - (now - parseInt(loginTime));
            
            if (timeLeft <= 0) {
                this.showSessionExpired();
                return;
            }
            
            // Show warning 1 hour before expiry
            if (timeLeft <= 60 * 60 * 1000) {
                this.showSessionWarning(timeLeft);
            }
        }
    }

    showSessionExpired() {
        const modal = document.createElement('div');
        modal.className = 'session-expired-modal';
        modal.innerHTML = `
            <div class="session-expired-content">
                <div class="session-expired-header">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h2>Session Expired</h2>
                </div>
                <div class="session-expired-body">
                    <p>Your admin session has expired for security reasons.</p>
                    <p>Please log in again to continue.</p>
                </div>
                <div class="session-expired-actions">
                    <button onclick="window.location.href='../html/index.html'">Return to Home</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Auto-redirect after 5 seconds
        setTimeout(() => {
            this.clearAuth();
            this.redirectToLogin();
        }, 5000);
    }

    showSessionWarning(timeLeft) {
        const minutesLeft = Math.ceil(timeLeft / (60 * 1000));
        
        // Create or update warning notification
        let warning = document.getElementById('sessionWarning');
        if (!warning) {
            warning = document.createElement('div');
            warning.id = 'sessionWarning';
            warning.className = 'session-warning';
            document.body.appendChild(warning);
        }
        
        warning.innerHTML = `
            <i class="fas fa-clock"></i>
            <span>Your session will expire in ${minutesLeft} minutes. <a href="#" onclick="adminAuth.extendSession()">Extend Session</a></span>
            <button onclick="this.parentElement.remove()">&times;</button>
        `;
        
        warning.style.display = 'flex';
    }

    extendSession() {
        // Update login time to extend session
        localStorage.setItem('adminLoginTime', Date.now().toString());
        
        // Remove warning
        const warning = document.getElementById('sessionWarning');
        if (warning) {
            warning.remove();
        }
        
        // Show success message
        this.showNotification('Session extended successfully', 'success');
    }

    updateUserInterface(username) {
        // Update the user info in the header if it exists
        const userInfoElement = document.querySelector('.user-info');
        if (userInfoElement) {
            userInfoElement.innerHTML = `
                <span class="user-name">Welcome, ${username}</span>
                <button class="logout-btn" onclick="adminAuth.logout()">
                    <i class="fas fa-sign-out-alt"></i> Logout
                </button>
            `;
        }
        
        // Add user info to the dashboard header if not present
        const dashboardHeader = document.querySelector('.dashboard-header');
        if (dashboardHeader && !document.querySelector('.user-info')) {
            const userInfo = document.createElement('div');
            userInfo.className = 'user-info';
            userInfo.innerHTML = `
                <span class="user-name">Welcome, ${username}</span>
                <button class="logout-btn" onclick="adminAuth.logout()">
                    <i class="fas fa-sign-out-alt"></i> Logout
                </button>
            `;
            dashboardHeader.appendChild(userInfo);
        }
    }

    setupLogout() {
        // Add logout button to the header if not present
        const header = document.querySelector('header');
        if (header && !document.querySelector('.logout-btn')) {
            const logoutBtn = document.createElement('div');
            logoutBtn.className = 'header-logout';
            logoutBtn.innerHTML = `
                <button class="logout-btn" onclick="adminAuth.logout()">
                    <i class="fas fa-sign-out-alt"></i> Logout
                </button>
            `;
            header.appendChild(logoutBtn);
        }
    }

    setupSessionTimeout() {
        // Check session every minute
        setInterval(() => {
            this.checkSessionExpiry();
        }, 60 * 1000);
    }

    clearAuth() {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUsername');
        localStorage.removeItem('adminRememberMe');
        localStorage.removeItem('adminLoginTime');
    }

    redirectToLogin() {
        // Redirect to home page with login modal
        window.location.href = '../html/index.html#admin-login';
    }

    logout() {
        // Show confirmation
        if (confirm('Are you sure you want to logout?')) {
            this.clearAuth();
            this.showNotification('Logged out successfully', 'success');
            
            // Redirect to home page
            setTimeout(() => {
                window.location.href = '../html/index.html';
            }, 1000);
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `auth-notification ${type}`;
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
}

// Initialize admin authentication when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.adminAuth = new AdminAuth();
});

// Add CSS for authentication elements
const authStyles = `
    .user-info {
        display: flex;
        align-items: center;
        gap: 15px;
        margin-left: auto;
    }

    .user-name {
        color: #fff;
        font-weight: 500;
        font-size: 0.9rem;
    }

    .logout-btn {
        background: rgba(255, 255, 255, 0.1);
        color: #fff;
        border: 1px solid rgba(255, 255, 255, 0.2);
        padding: 8px 16px;
        border-radius: 20px;
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 0.9rem;
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .logout-btn:hover {
        background: rgba(255, 255, 255, 0.2);
        border-color: #ffd600;
        color: #ffd600;
        transform: translateY(-1px);
    }

    .header-logout {
        margin-left: auto;
        margin-right: 20px;
    }

    .session-warning {
        position: fixed;
        top: 20px;
        right: 20px;
        background: #fff3cd;
        border: 1px solid #ffeaa7;
        border-left: 4px solid #f39c12;
        border-radius: 8px;
        padding: 15px 20px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 3000;
        display: flex;
        align-items: center;
        gap: 12px;
        max-width: 400px;
        animation: slideInRight 0.3s ease;
    }

    .session-warning i {
        color: #f39c12;
        font-size: 1.2rem;
    }

    .session-warning span {
        color: #856404;
        font-size: 0.9rem;
    }

    .session-warning a {
        color: #063366;
        text-decoration: underline;
        font-weight: 600;
    }

    .session-warning button {
        background: none;
        border: none;
        font-size: 1.2rem;
        cursor: pointer;
        color: #856404;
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

    .session-warning button:hover {
        background: rgba(243, 156, 18, 0.1);
        color: #d68910;
    }

    .session-expired-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        z-index: 4000;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: fadeIn 0.3s ease;
    }

    .session-expired-content {
        background: #fff;
        border-radius: 15px;
        padding: 30px;
        text-align: center;
        max-width: 400px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        animation: scaleIn 0.3s ease;
    }

    .session-expired-header {
        margin-bottom: 20px;
    }

    .session-expired-header i {
        font-size: 3rem;
        color: #e74c3c;
        margin-bottom: 15px;
    }

    .session-expired-header h2 {
        margin: 0;
        color: #2c3e50;
        font-size: 1.5rem;
    }

    .session-expired-body {
        margin-bottom: 25px;
    }

    .session-expired-body p {
        margin: 0 0 10px 0;
        color: #666;
        line-height: 1.5;
    }

    .session-expired-actions button {
        background: linear-gradient(135deg, #063366 0%, #0056b3 100%);
        color: #fff;
        border: none;
        padding: 12px 24px;
        border-radius: 8px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
    }

    .session-expired-actions button:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(6, 51, 102, 0.4);
    }

    .auth-notification {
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

    .auth-notification.show {
        transform: translateX(0);
    }

    .auth-notification.success {
        border-left-color: #28a745;
    }

    .auth-notification.error {
        border-left-color: #dc3545;
    }

    .auth-notification.warning {
        border-left-color: #ffc107;
    }

    .auth-notification.info {
        border-left-color: #17a2b8;
    }

    .auth-notification i {
        font-size: 1.2rem;
    }

    .auth-notification.success i {
        color: #28a745;
    }

    .auth-notification.error i {
        color: #dc3545;
    }

    .auth-notification.warning i {
        color: #ffc107;
    }

    .auth-notification.info i {
        color: #17a2b8;
    }

    .auth-notification button {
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

    .auth-notification button:hover {
        background: #f0f0f0;
        color: #333;
    }

    @keyframes slideInRight {
        from { transform: translateX(400px); }
        to { transform: translateX(0); }
    }

    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    @keyframes scaleIn {
        from { 
            opacity: 0;
            transform: scale(0.9);
        }
        to { 
            opacity: 1;
            transform: scale(1);
        }
    }

    @media (max-width: 768px) {
        .user-info {
            flex-direction: column;
            gap: 10px;
            margin-left: 0;
            margin-top: 10px;
        }

        .header-logout {
            margin-left: 0;
            margin-right: 0;
            margin-top: 10px;
        }

        .session-warning {
            right: 10px;
            left: 10px;
            max-width: none;
        }

        .auth-notification {
            right: 10px;
            left: 10px;
            max-width: none;
            transform: translateY(-100px);
        }
        
        .auth-notification.show {
            transform: translateY(0);
        }
    }
`;

// Inject styles
const styleSheet = document.createElement('style');
styleSheet.textContent = authStyles;
document.head.appendChild(styleSheet);
