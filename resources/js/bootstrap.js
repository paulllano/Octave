import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

// Route helper function fallback (Ziggy routes are available via @routes directive in blade)
// This fallback uses the routes object that Ziggy provides
if (typeof window.route === 'undefined') {
    window.route = function(name, params = {}) {
        // Try to use Ziggy routes if available
        if (typeof window.Ziggy !== 'undefined' && window.Ziggy.routes) {
            try {
                const route = window.Ziggy.routes[name];
                if (!route) {
                    console.warn(`Route "${name}" not found in Ziggy routes`);
                    // Fallback to manual URL construction
                    return constructUrl(name, params);
                }
                // Replace route parameters
                let url = route.uri;
                Object.keys(params).forEach(key => {
                    url = url.replace(`{${key}}`, params[key]);
                    url = url.replace(`{${key}?}`, params[key] || '');
                });
                return url;
            } catch (e) {
                return constructUrl(name, params);
            }
        }
        // Fallback to manual URL construction
        return constructUrl(name, params);
    };
}

// Helper function to construct URLs manually as fallback
function constructUrl(name, params = {}) {
    // Map of route names to URLs (fallback)
    const routeMap = {
        'songs.favorite': '/songs/favorite',
        'songs.like': '/songs/like',
        'songs.unlike': '/songs/unlike',
        'songs.liked': '/songs/liked',
        'songs.search': '/songs/search',
        'users.show': (id) => `/users/${id}`,
        'users.search': '/users/search',
        'users.stats': '/users/stats',
        'users.like': (id) => `/users/${id}/like`,
        'users.unlike': (id) => `/users/${id}/unlike`,
    };
    
    const route = routeMap[name];
    if (typeof route === 'function') {
        return route(params.id || params.userId || '');
    }
    if (route) {
        return route;
    }
    
    console.warn(`Route "${name}" not found, using fallback`);
    return '#';
}
