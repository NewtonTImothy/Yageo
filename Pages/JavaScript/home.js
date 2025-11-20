// Highlight the active nav link
window.addEventListener('DOMContentLoaded', function() {
    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
});

// Hero Slideshow Functionality
document.addEventListener('DOMContentLoaded', function() {
    const slides = document.querySelectorAll('.hero-slide');
    const prevArrow = document.querySelector('.prev-arrow');
    const nextArrow = document.querySelector('.next-arrow');
    let currentSlide = 0;
    let slideInterval;

    // Check if slides exist before proceeding
    if (slides.length === 0) {
        return;
    }

    // Function to show a specific slide
    function showSlide(index) {
        // Remove active class from all slides
        slides.forEach(slide => {
            if (slide && slide.classList) {
                slide.classList.remove('active');
            }
        });
        
        // Add active class to current slide
        if (slides[index] && slides[index].classList) {
            slides[index].classList.add('active');
        }
        
        currentSlide = index;
    }

    // Function to go to next slide
    function nextSlide() {
        const next = (currentSlide + 1) % slides.length;
        showSlide(next);
    }

    // Function to go to previous slide
    function prevSlide() {
        const prev = (currentSlide - 1 + slides.length) % slides.length;
        showSlide(prev);
    }

    // Function to start automatic slideshow
    function startSlideshow() {
        slideInterval = setInterval(nextSlide, 5000); // Change slide every 5 seconds
    }

    // Function to stop automatic slideshow
    function stopSlideshow() {
        clearInterval(slideInterval);
    }

    // Add click event listeners to arrow buttons
    if (nextArrow && nextArrow.addEventListener) {
        nextArrow.addEventListener('click', () => {
            nextSlide();
            stopSlideshow();
            startSlideshow(); // Restart automatic slideshow
        });
    }

    if (prevArrow && prevArrow.addEventListener) {
        prevArrow.addEventListener('click', () => {
            prevSlide();
            stopSlideshow();
            startSlideshow(); // Restart automatic slideshow
        });
    }

    // Start automatic slideshow
    startSlideshow();

    // Pause slideshow when hovering over hero section
    const heroSection = document.querySelector('.hero');
    if (heroSection) {
        heroSection.addEventListener('mouseenter', stopSlideshow);
        heroSection.addEventListener('mouseleave', startSlideshow);
    }
});

// Client Slideshow Functionality
document.addEventListener('DOMContentLoaded', function() {
    const clientSlideshows = document.querySelectorAll('.client-slideshow');
    
    clientSlideshows.forEach((slideshow, slideshowIndex) => {
        const slides = slideshow.querySelectorAll('.client-slide');
        const dots = document.querySelectorAll(`[data-slideshow="${slideshowIndex}"]`);
        let currentSlide = 0;
        let slideInterval;

        // Function to show a specific slide
        function showSlide(index) {
            // Remove active class from all slides
            slides.forEach(slide => slide.classList.remove('active'));
            
            // Add active class to current slide
            slides[index].classList.add('active');
            
            // Update dots
            const slideDots = slideshow.parentElement.querySelectorAll('.slide-dot');
            slideDots.forEach(dot => dot.classList.remove('active'));
            if (slideDots[index]) {
                slideDots[index].classList.add('active');
            }
            
            currentSlide = index;
        }

        // Function to go to next slide
        function nextSlide() {
            const next = (currentSlide + 1) % slides.length;
            showSlide(next);
        }

        // Function to start automatic slideshow
        function startSlideshow() {
            slideInterval = setInterval(nextSlide, 4000); // Change slide every 4 seconds
        }

        // Function to stop automatic slideshow
        function stopSlideshow() {
            clearInterval(slideInterval);
        }

        // Add click event listeners to dots
        const slideDots = slideshow.parentElement.querySelectorAll('.slide-dot');
        slideDots.forEach((dot, dotIndex) => {
            dot.addEventListener('click', () => {
                showSlide(dotIndex);
                stopSlideshow();
                startSlideshow(); // Restart automatic slideshow
            });
        });

        // Start automatic slideshow
        startSlideshow();

        // Pause slideshow when hovering over client card
        const clientCard = slideshow.closest('.client-card');
        if (clientCard) {
            clientCard.addEventListener('mouseenter', stopSlideshow);
            clientCard.addEventListener('mouseleave', startSlideshow);
        }
    });
});

// Note: Mobile menu functionality has been moved to navigation.js to avoid conflicts 