class API {
    constructor(baseURL = null) {
        // Auto-detect the correct API path based on current page location
        if (!baseURL) {
            baseURL = this.detectAPIPath();
        }
        this.baseURL = baseURL;
        console.log('API initialized with base URL:', this.baseURL);
    }

    // Auto-detect API path based on current page location
    detectAPIPath() {
        const { protocol, origin, pathname } = window.location;

        // Robustly determine project base by locating the known folder name,
        // regardless of additional leading segments or encoding.
        const decodedPath = decodeURI(pathname);
        const knownFolder = '/Yage-o Veins Trading';
        let baseFolder = '';
        const idx = decodedPath.toLowerCase().indexOf(knownFolder.toLowerCase());
        if (idx >= 0) {
            baseFolder = decodedPath.substring(idx, idx + knownFolder.length);
        } else {
            // Fallback: first path segment under the host
            const parts = decodedPath.split('/').filter(Boolean);
            baseFolder = parts.length > 0 ? `/${parts[0]}` : '';
        }
        // If files are opened directly (file://), force localhost and use known project folder
        if (protocol === 'file:') {
            const forcedPath = `${knownFolder}/Backend/php/YageoVeinTrading.php`;
            return `http://localhost${encodeURI(forcedPath)}`;
        }

        const apiPath = `${baseFolder}/Backend/php/YageoVeinTrading.php`;

        // When served via Apache (http/https), use same-origin absolute path
        return `${origin}${encodeURI(apiPath)}`;
    }

    // Test API connection
    async testConnection() {
        try {
            const response = await fetch(`${this.baseURL}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('API connection test failed:', error);
            throw error;
        }
    }

    async fetchAPI(endpoint, options = {}) {
        // endpoint can be like 'services' or 'get-service?id=1'
        let action = endpoint;
        let query = '';
        if (endpoint.includes('?')) {
            const [act, qs] = endpoint.split('?');
            action = act;
            query = qs ? `&${qs}` : '';
        }
        const url = `${this.baseURL}?action=${encodeURIComponent(action)}${query}`;
        const opts = { method: 'GET', ...options };
        // Ensure JSON headers for POST with a body
        if (opts.method && opts.method.toUpperCase() === 'POST') {
            opts.headers = {
                'Content-Type': 'application/json',
                ...(options.headers || {})
            };
            if (opts.body && typeof opts.body !== 'string') {
                opts.body = JSON.stringify(opts.body);
            }
        }

        console.log('🔍 fetchAPI called:', { endpoint, url, options: opts });
        try {
            const response = await fetch(url, opts);
            console.log('📡 Response received:', { status: response.status, ok: response.ok });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            console.log('✅ fetchAPI successful:', data);
            return data;
        } catch (error) {
            console.error('❌ fetchAPI error:', error);
            console.error('🔍 Request details:', { endpoint, url, options: opts });
            throw error;
        }
    }

    // Submit training schedule booking
    async submitTrainingScheduleBooking(bookingData) {
        try {
            console.log('Submitting training booking to:', `${this.baseURL}?action=submit-training-booking`);
            console.log('Booking data:', bookingData);
            
            const response = await fetch(`${this.baseURL}?action=submit-training-booking`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(bookingData)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('Training booking response:', result);
            return result;
        } catch (error) {
            console.error('Training booking submission error:', error);
            throw error;
        }
    }

    // Backward-compatible alias used by some pages
    async submitTrainingBooking(bookingData) {
        // Map Book Us Now training fields to backend schema
        const locationParts = [];
        if (bookingData.city) locationParts.push(bookingData.city);
        if (bookingData.province) locationParts.push(bookingData.province);
        
        const mapped = {
            trainingVenue: bookingData.trainingVenue || bookingData.trainingType || '',
            trainingDate: bookingData.preferredDate || bookingData.trainingDate || '',
            trainingLocation: bookingData.trainingLocation || locationParts.join(', ') || '',
            fullName: bookingData.fullName,
            email: bookingData.email,
            phone: bookingData.phone,
            businessName: bookingData.businessName || '',
            participants: parseInt(bookingData.participantCount || bookingData.participants || 1),
            specialRequirements: bookingData.trainingRequirements || bookingData.additionalNotes || ''
        };
        
        return this.submitTrainingScheduleBooking(mapped);
    }

    // Submit services page booking
    async submitServicesPageBooking(bookingData) {
        try {
            // Map services page fields to backend schema
            const payload = {
                serviceCategory: bookingData.serviceCategory || 'General Services',
                selectedServices: Array.isArray(bookingData.selectedServices) 
                    ? bookingData.selectedServices.join(', ') 
                    : bookingData.selectedServices,
                clientName: bookingData.clientName,
                clientEmail: bookingData.clientEmail,
                clientPhone: bookingData.clientPhone,
                businessName: bookingData.businessName || '',
                preferredDate: bookingData.preferredDate || '',
                additionalRequirements: bookingData.additionalRequirements || ''
            };
            
            console.log('Submitting service booking to:', `${this.baseURL}?action=submit-service-booking`);
            console.log('Mapped payload:', payload);
            
            const response = await fetch(`${this.baseURL}?action=submit-service-booking`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('Service booking response:', result);
            return result;
        } catch (error) {
            console.error('Service booking submission error:', error);
            throw error;
        }
    }

    // Submit Book Us Now services tab booking (maps fields to backend schema)
    async submitServiceBooking(serviceData) {
        try {
            const payload = {
                serviceType: serviceData.serviceType,
                clientName: serviceData.contactName,
                clientEmail: serviceData.contactEmail,
                clientPhone: serviceData.contactPhone,
                businessName: serviceData.businessName || '',
                preferredDate: serviceData.startDate || '',
                additionalDetails: serviceData.serviceDescription || ''
            };
            
            console.log('Submitting Book Us Now service booking to:', `${this.baseURL}?action=submit-bookusnow`);
            console.log('Mapped payload:', payload);
            
            const response = await fetch(`${this.baseURL}?action=submit-bookusnow`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('Book Us Now service booking response:', result);
            return result;
        } catch (error) {
            console.error('Book Us Now service booking submission error:', error);
            throw error;
        }
    }

    // Submit contact form
    async submitContactForm(contactData) {
        try {
            console.log('Submitting contact form to:', `${this.baseURL}?action=submit-contact`);
            console.log('Contact data:', contactData);
            
            const response = await fetch(`${this.baseURL}?action=submit-contact`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(contactData)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('Contact form response:', result);
            return result;
        } catch (error) {
            console.error('Contact form submission error:', error);
            throw error;
        }
    }

    // Submit book us now form
    async submitBookUsNowForm(bookingData) {
        try {
            console.log('Submitting book us now form to:', `${this.baseURL}?action=submit-bookusnow`);
            console.log('Booking data:', bookingData);
            
            const response = await fetch(`${this.baseURL}?action=submit-bookusnow`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(bookingData)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('Book us now response:', result);
            return result;
        } catch (error) {
            console.error('Book us now form submission error:', error);
            throw error;
        }
    }
}