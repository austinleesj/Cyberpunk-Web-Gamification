//=====================================================================================
// AUTHENTICATION UTILITIES
// Handles user authentication state with JWT refresh token support
// Tokens stored in localStorage for persistence
// JWT decoding happens on backend only - frontend just stores and sends tokens
//=====================================================================================

/**
 * Checks if user is currently logged in
 * @returns {boolean} - True if logged in, false otherwise
 */
function isLoggedIn() {
    return localStorage.getItem("token") !== null;
}

/**
 * Checks if user is authenticated, redirects to login if not
 * @returns {boolean} - True if authenticated, false otherwise
 */
function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = "login.html";
        return false;
    }
    return true;
}

/**
 * Saves token and refresh token to localStorage
 * @param {string} token - JWT access token from backend
 * @param {string} refreshToken - JWT refresh token from backend (optional)
 */
function saveToken(token, refreshToken) {
    localStorage.setItem("token", token);
    if (refreshToken) {
        localStorage.setItem("refreshToken", refreshToken);
    }
    authToken = token; // Update global token
}

/**
 * Gets the refresh token from localStorage
 * @returns {string|null} - The refresh token or null if not available
 */
function getRefreshToken() {
    return localStorage.getItem("refreshToken");
}

/**
 * Attempts to refresh the access token using refresh token
 * @param {function} callback - Callback function(success, newToken)
 */
function refreshAccessToken(callback) {
    const refreshToken = getRefreshToken();

    if (!refreshToken) {
        console.log("No refresh token available");
        return callback(false);
    }

    const data = {
        refreshToken: refreshToken
    };

    fetchMethod(
        currentUrl + "/users/refresh",
        function (status, responseData) {
            if (status === 200) {
                const newToken = responseData.token;
                saveToken(newToken, refreshToken); // Save new access token
                console.log("Access token refreshed successfully");
                callback(true, newToken);
            } else {
                console.error("Failed to refresh token:", responseData);
                callback(false);
            }
        },
        "POST",
        data,
        null // No token needed for refresh endpoint
    );
}

/**
 * Clears authentication data and redirects to home
 */
function logout() {
    const refreshToken = getRefreshToken();
    const token = getToken();

    // Call logout endpoint to delete refresh token from database
    if (refreshToken && token) {
        const data = {
            refreshToken: refreshToken
        };

        fetchMethod(
            currentUrl + "/users/logout",
            function (status, responseData) {
                // Logout successful
            },
            "POST",
            data,
            token
        );
    }

    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    authToken = null; // Clear global token
    window.location.href = "index.html";
}

/**
 * Gets the JWT token from localStorage
 * @returns {string|null} - The token or null if not logged in
 */
function getToken() {
    return localStorage.getItem("token");
}

/**
 * Global token variable - automatically updated when auth state changes
 * Avoids repeated localStorage calls
 */
let authToken = getToken();

/**
 * Updates the global auth token
 * Called automatically when token changes
 */
function updateAuthToken() {
    authToken = getToken();
}

// Update token when it changes
window.addEventListener('storage', function (e) {
    if (e.key === 'token') {
        updateAuthToken();
    }
});