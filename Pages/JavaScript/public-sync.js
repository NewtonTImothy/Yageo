// Public Interface Synchronization System
// This file handles real-time updates from admin dashboard to public pages

class PublicSync {
    constructor() {
        this.api = new API();
        this.updateListeners = new Map();
        this.cache = new Map();
        this.init();
    }

    // Initialize the synchronization system
    init() {
        console.log('Public sync system initialized');
        
        // Listen for storage events (cross-tab communication)
        window.addEventListener('storage', this.handleStorageEvent.bind(this));
        
        // Listen for custom data update events
        window.addEventListener('dataUpdated', this.handleDataUpdate.bind(this));
        
        // Set up periodic cache refresh
        this.setupPeriodicRefresh();
        
        // Load initial data
        this.loadInitialData();
    }

    // Handle storage events from other tabs
    handleStorageEvent(event) {
        if (event.key === 'public_interface_update') {
            try {
                const notification = JSON.parse(event.newValue);
                this.handleDataUpdate({ detail: notification });
            } catch (error) {
                console.warn('Failed to parse update notification:', error);
            }
        }
    }

    // Handle data update events
    async handleDataUpdate(event) {
        const { type, timestamp } = event.detail;
        console.log(`Received update for ${type} at ${new Date(timestamp)}`);
        
        // Clear relevant cache
        this.clearCacheForType(type);
        
        // Notify registered listeners
        if (this.updateListeners.has(type)) {
            const listeners = this.updateListeners.get(type);
            listeners.forEach(callback => {
                try {
                    callback();
                } catch (error) {
                    console.error('Error in update listener:', error);
                }
            });
        }
        
        // Refresh data for the specific type
        await this.refreshDataForType(type);
    }

    // Register a listener for specific data type updates
    onDataUpdate(dataType, callback) {
        if (!this.updateListeners.has(dataType)) {
            this.updateListeners.set(dataType, []);
        }
        this.updateListeners.get(dataType).push(callback);
        
        console.log(`Registered listener for ${dataType}`);
    }

    // Remove a listener
    removeListener(dataType, callback) {
        if (this.updateListeners.has(dataType)) {
            const listeners = this.updateListeners.get(dataType);
            const index = listeners.indexOf(callback);
            if (index > -1) {
                listeners.splice(index, 1);
            }
        }
    }

    // Clear cache for specific data type
    clearCacheForType(type) {
        const cacheKeys = {
            'training-schedules': 'training_schedules_cache',
            'services': 'services_cache',
            'training-venues': 'training_venues_cache'
        };
        
        const cacheKey = cacheKeys[type];
        if (cacheKey) {
            localStorage.removeItem(cacheKey);
            this.cache.delete(cacheKey);
            console.log(`Cleared cache for ${type}`);
        }
    }

    // Refresh data for specific type
    async refreshDataForType(type) {
        try {
            const endpoints = {
                'training-schedules': 'training-schedules',
                'services': 'services',
                'training-venues': 'training-venues'
            };
            
            const endpoint = endpoints[type];
            if (endpoint) {
                const result = await this.api.fetchAPI(endpoint);
                if (result.success) {
                    // Cache the fresh data
                    const cacheKey = `${type.replace('-', '_')}_cache`;
                    this.cache.set(cacheKey, {
                        data: result.data,
                        timestamp: Date.now()
                    });
                    
                    console.log(`Refreshed data for ${type}: ${result.data.length} records`);
                }
            }
        } catch (error) {
            console.error(`Failed to refresh data for ${type}:`, error);
        }
    }

    // Load initial data for all types
    async loadInitialData() {
        const dataTypes = ['training-schedules', 'services', 'training-venues'];
        
        for (const type of dataTypes) {
            await this.refreshDataForType(type);
        }
    }

    // Set up periodic refresh to ensure data stays current
    setupPeriodicRefresh() {
        // Refresh every 5 minutes
        setInterval(() => {
            console.log('Performing periodic data refresh...');
            this.loadInitialData();
        }, 5 * 60 * 1000);
    }

    // Get cached data with fallback to API
    async getData(type) {
        const cacheKey = `${type.replace('-', '_')}_cache`;
        
        // Check memory cache first
        if (this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            const age = Date.now() - cached.timestamp;
            
            // Use cache if less than 5 minutes old
            if (age < 5 * 60 * 1000) {
                return cached.data;
            }
        }
        
        // Check localStorage cache
        try {
            const stored = localStorage.getItem(cacheKey);
            if (stored) {
                const cached = JSON.parse(stored);
                const age = Date.now() - cached.timestamp;
                
                if (age < 5 * 60 * 1000) {
                    this.cache.set(cacheKey, cached);
                    return cached.data;
                }
            }
        } catch (error) {
            console.warn('Failed to read from localStorage cache:', error);
        }
        
        // Fetch fresh data from API
        try {
            const endpoints = {
                'training-schedules': 'training-schedules',
                'services': 'services',
                'training-venues': 'training-venues'
            };
            
            const endpoint = endpoints[type];
            if (endpoint) {
                const result = await this.api.fetchAPI(endpoint);
                if (result.success) {
                    const cacheData = {
                        data: result.data,
                        timestamp: Date.now()
                    };
                    
                    // Update both caches
                    this.cache.set(cacheKey, cacheData);
                    localStorage.setItem(cacheKey, JSON.stringify(cacheData));
                    
                    return result.data;
                }
            }
        } catch (error) {
            console.error(`Failed to fetch data for ${type}:`, error);
        }
        
        return [];
    }

    // Force refresh of all data
    async forceRefresh() {
        console.log('Force refreshing all data...');
        this.cache.clear();
        
        // Clear localStorage cache
        const cacheKeys = [
            'training_schedules_cache',
            'services_cache',
            'training_venues_cache'
        ];
        
        cacheKeys.forEach(key => {
            localStorage.removeItem(key);
        });
        
        // Reload all data
        await this.loadInitialData();
    }
}

// Create global instance
window.publicSync = new PublicSync();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PublicSync;
}
