// Navigation Dropdown Functionality
document.addEventListener('DOMContentLoaded', function() {
    // Mobile dropdown functionality
    const dropdowns = document.querySelectorAll('.dropdown');
    let isMobile = window.innerWidth <= 1024;
    
    // Function to handle dropdown interactions
    function handleDropdownInteraction(dropdown, event) {
        event.preventDefault();
        event.stopPropagation();
        
        // Close other dropdowns
        dropdowns.forEach(otherDropdown => {
            if (otherDropdown !== dropdown) {
                otherDropdown.classList.remove('active');
            }
        });
        
        // Toggle current dropdown
        dropdown.classList.toggle('active');
        
        // Add visual feedback for mobile
        if (isMobile) {
            const dropdownLink = dropdown.querySelector('a');
            if (dropdownLink) {
                dropdownLink.style.transform = 'scale(0.98)';
                setTimeout(() => {
                    dropdownLink.style.transform = '';
                }, 150);
            }
        }
    }

    // Decide whether the parent dropdown link should navigate directly
    function shouldNavigate(dropdownLink) {
        if (!dropdownLink) return false;
        const href = dropdownLink.getAttribute('href') || '';
        // If the link points to a real page (not #) and we're not already on it, allow navigation
        const isPageLink = href && href !== '#' && !href.startsWith('#');
        if (!isPageLink) return false;
        // Extract filename from href for comparison
        const targetFile = href.split('/').pop();
        const currentPath = window.location.pathname.split('/').pop();
        return targetFile && currentPath !== targetFile;
    }
    
    // Setup dropdown event listeners
    dropdowns.forEach((dropdown) => {
        const dropdownLink = dropdown.querySelector('a');
        const dropdownMenu = dropdown.querySelector('.dropdown-menu');
        
        if (dropdownLink && dropdownMenu) {
            // For mobile devices, handle both click and touch events
            if (isMobile) {
                // Remove hover behavior on mobile
                dropdownLink.addEventListener('mouseenter', function(e) {
                    if (isMobile) {
                        e.preventDefault();
                        return false;
                    }
                });
                
                // Handle click/touch for mobile
                dropdownLink.addEventListener('click', function(e) {
                    // Skip dropdown logic for admin link - it should work with single click
                    if (dropdownLink.classList.contains('admin-gear') || dropdownLink.onclick) {
                        // Close open menu states before executing onclick
                        const navLinksEl = document.querySelector('.nav-links');
                        const hamburgerEl = document.getElementById('hamburger-menu');
                        if (navLinksEl) navLinksEl.classList.remove('active');
                        if (hamburgerEl) hamburgerEl.classList.remove('menu-open');
                        return; // allow default behavior (onclick)
                    }
                    
                    // If this link should navigate to another page, allow it immediately
                    if (shouldNavigate(dropdownLink)) {
                        // Close open menu states before navigating
                        const navLinksEl = document.querySelector('.nav-links');
                        const hamburgerEl = document.getElementById('hamburger-menu');
                        if (navLinksEl) navLinksEl.classList.remove('active');
                        if (hamburgerEl) hamburgerEl.classList.remove('menu-open');
                        return; // allow default navigation
                    }
                    if (!dropdown.classList.contains('active')) {
                        // First tap: open dropdown only
                        handleDropdownInteraction(dropdown, e);
                    } else {
                        // Second tap: follow the link (navigate)
                        // Allow default behavior
                    }
                });
                
                // Prevent default link behavior on mobile (touch)
                dropdownLink.addEventListener('touchstart', function(e) {
                    this.style.transform = 'scale(0.95)';
                }, { passive: true });
                
                dropdownLink.addEventListener('touchend', function(e) {
                    this.style.transform = '';
                }, { passive: true });
                
            } else {
                // Desktop hover behavior
                dropdown.addEventListener('mouseenter', function() {
                    // Close other dropdowns
                    dropdowns.forEach(otherDropdown => {
                        if (otherDropdown !== dropdown) {
                            otherDropdown.classList.remove('active');
                        }
                    });
                    
                    // Show current dropdown
                    dropdown.classList.add('active');
                });
                
                dropdown.addEventListener('mouseleave', function() {
                    dropdown.classList.remove('active');
                });
            }
            
            // Handle dropdown menu item clicks
            const dropdownItems = dropdownMenu.querySelectorAll('a');
            dropdownItems.forEach(item => {
                item.addEventListener('click', function(e) {
                    // Close all dropdowns when an item is clicked
                    dropdowns.forEach(d => d.classList.remove('active'));
                    
                    // Add click feedback
                    this.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        this.style.transform = '';
                    }, 150);
                });
            });
        }
    });
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.dropdown')) {
            dropdowns.forEach(dropdown => {
                dropdown.classList.remove('active');
            });
        }
    });
    
    // Close dropdowns when pressing Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            dropdowns.forEach(dropdown => {
                dropdown.classList.remove('active');
            });
        }
    });
    
    // Handle window resize
    window.addEventListener('resize', function() {
        const wasMobile = isMobile;
        isMobile = window.innerWidth <= 1024;
        
        // If switching between mobile and desktop, reset dropdown states
        if (wasMobile !== isMobile) {
            dropdowns.forEach(dropdown => {
                dropdown.classList.remove('active');
            });
        }
    });
    
    // Smooth scrolling for anchor links and tab switching
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#') && href.length > 1) {
                e.preventDefault();
                const targetId = href.substring(1);
                
                // Check if we're on the Book Us Now page and handle tab switching
                if (window.location.pathname.includes('Bookusnow.html') || 
                    window.location.pathname.includes('Bookusnow')) {
                    
                    // Handle tab switching for Book Us Now page
                    if (targetId === 'training-tab' || targetId === 'services-tab') {
                        const tabName = targetId === 'training-tab' ? 'training' : 'services';
                        
                        // Switch to the appropriate tab
                        if (window.BookUsNow && window.BookUsNow.switchTab) {
                            window.BookUsNow.switchTab(tabName);
                        } else {
                            // Fallback if BookUsNow object is not available
                            const tabButtons = document.querySelectorAll('.tab-btn');
                            const tabPanes = document.querySelectorAll('.tab-pane');
                            
                            // Remove active class from all tabs and panes
                            tabButtons.forEach(btn => btn.classList.remove('active'));
                            tabPanes.forEach(pane => pane.classList.remove('active'));
                            
                            // Add active class to selected tab and pane
                            const activeTab = document.querySelector(`[data-tab="${tabName}"]`);
                            const activePane = document.getElementById(`${tabName}-tab`);
                            
                            if (activeTab && activePane) {
                                activeTab.classList.add('active');
                                activePane.classList.add('active');
                            }
                        }
                        
                        // Scroll to the booking section
                        const bookingSection = document.querySelector('.booking-section');
                        if (bookingSection) {
                            const offsetTop = bookingSection.offsetTop - 80; // Account for fixed navbar
                            window.scrollTo({
                                top: offsetTop,
                                behavior: 'smooth'
                            });
                        }
                        return;
                    }
                }
                
                // Regular anchor link handling
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    const offsetTop = targetElement.offsetTop - 80; // Account for fixed navbar
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
    
    // Handle admin links specifically to ensure single-click access
    const adminLinks = document.querySelectorAll('.admin-gear');
    adminLinks.forEach(adminLink => {
        adminLink.addEventListener('click', function(e) {
            console.log('Admin link clicked directly');
            // Close mobile menu if open
            const navLinksEl = document.querySelector('.nav-links');
            const hamburgerEl = document.getElementById('hamburger-menu');
            if (navLinksEl) navLinksEl.classList.remove('active');
            if (hamburgerEl) hamburgerEl.classList.remove('menu-open');
            
            // Close all dropdowns
            dropdowns.forEach(dropdown => {
                dropdown.classList.remove('active');
            });
            
            // Don't prevent default - let the onclick handler work
        });
    });

    // Close mobile menu when clicking on a link
    const mobileMenuLinks = document.querySelectorAll('.nav-links a');
    const navLinks = document.querySelector('.nav-links');
    const hamburger = document.getElementById('hamburger-menu');
    
    mobileMenuLinks.forEach(link => {
        // Skip admin link - it has its own onclick handler
        if (link.classList.contains('admin-gear') || link.onclick) {
            return;
        }
        
        link.addEventListener('click', function() {
            if (window.innerWidth <= 1024) {
                navLinks.classList.remove('active');
                if (hamburger) {
                    hamburger.classList.remove('menu-open');
                }
                
                // Close all dropdowns
                dropdowns.forEach(dropdown => {
                    dropdown.classList.remove('active');
                });
            }
        });
    });
    
    // Mobile menu functionality
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            navLinks.classList.add('active');
            hamburger.classList.add('menu-open');
            
            // Close all dropdowns when opening mobile menu
            dropdowns.forEach(dropdown => {
                dropdown.classList.remove('active');
            });
        });
        
        const closeMenu = document.getElementById('close-menu');
        if (closeMenu) {
            closeMenu.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                navLinks.classList.remove('active');
                hamburger.classList.remove('menu-open');
                
                // Close all dropdowns when closing mobile menu
                dropdowns.forEach(dropdown => {
                    dropdown.classList.remove('active');
                });
            });
        }
        
        // Add touch event listeners for better mobile interaction
        hamburger.addEventListener('touchstart', function(e) {
            if (e.cancelable) {
                e.preventDefault();
            }
            this.style.transform = 'scale(0.95)';
        }, { passive: false });
        
        hamburger.addEventListener('touchend', function(e) {
            if (e.cancelable) {
                e.preventDefault();
            }
            this.style.transform = '';
            navLinks.classList.add('active');
            hamburger.classList.add('menu-open');
        }, { passive: false });
        
        if (closeMenu) {
            closeMenu.addEventListener('touchstart', function(e) {
                if (e.cancelable) {
                    e.preventDefault();
                }
                this.style.transform = 'scale(0.95)';
            }, { passive: false });
            
            closeMenu.addEventListener('touchend', function(e) {
                if (e.cancelable) {
                    e.preventDefault();
                }
                this.style.transform = '';
                navLinks.classList.remove('active');
                hamburger.classList.remove('menu-open');
            }, { passive: false });
        }
    }
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', function(event) {
        if (!event.target.closest('.navbar') && navLinks && navLinks.classList.contains('active')) {
            navLinks.classList.remove('active');
            if (hamburger) {
                hamburger.classList.remove('menu-open');
            }
            
            // Close all dropdowns
            dropdowns.forEach(dropdown => {
                dropdown.classList.remove('active');
            });
        }
    });
    
    // Handle navigation from other pages to Book Us Now with specific tab
    if (window.location.hash) {
        const hash = window.location.hash.substring(1);
        if (hash === 'training-tab' || hash === 'services-tab') {
            // Wait for the page to load completely
            setTimeout(() => {
                const tabName = hash === 'training-tab' ? 'training' : 'services';
                
                if (window.BookUsNow && window.BookUsNow.switchTab) {
                    window.BookUsNow.switchTab(tabName);
                } else {
                    // Fallback tab switching
                    const tabButtons = document.querySelectorAll('.tab-btn');
                    const tabPanes = document.querySelectorAll('.tab-pane');
                    
                    tabButtons.forEach(btn => btn.classList.remove('active'));
                    tabPanes.forEach(pane => pane.classList.remove('active'));
                    
                    const activeTab = document.querySelector(`[data-tab="${tabName}"]`);
                    const activePane = document.getElementById(`${tabName}-tab`);
                    
                    if (activeTab && activePane) {
                        activeTab.classList.add('active');
                        activePane.classList.add('active');
                    }
                }
                
                // Scroll to the booking section
                const bookingSection = document.querySelector('.booking-section');
                if (bookingSection) {
                    const offsetTop = bookingSection.offsetTop - 80;
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            }, 500);
        }
    }
    
    // Add touch-friendly improvements for mobile
    if (isMobile) {
        // Prevent zoom on double tap for iOS
        let lastTouchEnd = 0;
        document.addEventListener('touchend', function(event) {
            const now = (new Date()).getTime();
            if (now - lastTouchEnd <= 300 && event.cancelable) {
                event.preventDefault();
            }
            lastTouchEnd = now;
        }, { passive: false });
        
        // Improve touch response
        document.addEventListener('touchstart', function() {}, {passive: true});
        
        // Add touch feedback for interactive elements
        const touchElements = document.querySelectorAll('.service-card, .book-now-btn, .service-checkbox-item, .btn, .nav-links a');
        touchElements.forEach(element => {
            element.addEventListener('touchstart', function() {
                this.style.transform = 'scale(0.98)';
            });
            
            element.addEventListener('touchend', function() {
                this.style.transform = '';
            });
        });
        
        // Improve dropdown touch handling
        dropdowns.forEach(dropdown => {
            const dropdownLink = dropdown.querySelector('a');
            if (dropdownLink) {
                dropdownLink.addEventListener('touchstart', function(e) {
                    // Skip dropdown logic for admin link
                    if (dropdownLink.classList.contains('admin-gear') || dropdownLink.onclick) {
                        this.style.transform = 'scale(0.95)';
                        return; // allow default behavior
                    }
                    if (e.cancelable && !shouldNavigate(dropdownLink)) {
                        e.preventDefault();
                    }
                    this.style.transform = 'scale(0.95)';
                }, { passive: false });
                
                dropdownLink.addEventListener('touchend', function(e) {
                    // Skip dropdown logic for admin link
                    if (dropdownLink.classList.contains('admin-gear') || dropdownLink.onclick) {
                        this.style.transform = '';
                        const navLinksEl = document.querySelector('.nav-links');
                        const hamburgerEl = document.getElementById('hamburger-menu');
                        if (navLinksEl) navLinksEl.classList.remove('active');
                        if (hamburgerEl) hamburgerEl.classList.remove('menu-open');
                        return; // allow default behavior
                    }
                    
                    // If link should navigate to another page, allow default navigation
                    if (!shouldNavigate(dropdownLink)) {
                        if (e.cancelable) {
                            e.preventDefault();
                        }
                        this.style.transform = '';
                        handleDropdownInteraction(dropdown, e);
                    } else {
                        this.style.transform = '';
                        const navLinksEl = document.querySelector('.nav-links');
                        const hamburgerEl = document.getElementById('hamburger-menu');
                        if (navLinksEl) navLinksEl.classList.remove('active');
                        if (hamburgerEl) hamburgerEl.classList.remove('menu-open');
                    }
                }, { passive: false });
            }
        });
    }
}); 