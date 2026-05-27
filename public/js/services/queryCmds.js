//=====================================================================================
// FETCH METHOD WITH AUTO-REFRESH TOKEN
// Wrapper for fetch API to handle backend requests
// Includes automatic token refresh on 401 errors for seamless authentication
//=====================================================================================

// fetchMethod parameters:
// 1. url - API endpoint to call (e.g., "/api/users", "/login")
// 2. callback - Function to handle response data
// 3. method - HTTP method (GET, POST, PUT, DELETE) - defaults to GET
// 4. data - Request body data - defaults to null
// 5. token - JWT token for authentication - defaults to null
// 6. retryCount - Internal parameter to prevent infinite retry loops

function fetchMethod(url, callback, method = "GET", data = null, token = null, retryCount = 0) {
    // Initialize empty headers object
    const headers = {};

    // Set Content-Type to JSON if sending data
    if (data) {
        headers["Content-Type"] = "application/json";
    }

    // Add JWT token to Authorization header for protected routes
    if (token) {
        headers["Authorization"] = "Bearer " + token;
    }

    // Build the fetch options object
    let options = {
        method: method.toUpperCase(),  // Ensure method is uppercase (GET, POST, etc.)
        headers: headers,
    };

    // Add body to request if it's not a GET request and data is provided
    // GET requests don't have a body
    if (method.toUpperCase() !== "GET" && data !== null) {
        options.body = JSON.stringify(data);
    }

    // Make fetch request to backend
    fetch(url, options)
        .then((response) => {
            // Handle 401 Unauthorized - try to refresh token
            if (response.status === 401 && retryCount === 0) {
                // Try to refresh the access token
                refreshAccessToken(function (success, newToken) {
                    if (success) {
                        // Retry original request with new token
                        fetchMethod(url, callback, method, data, newToken, 1);
                    } else {
                        // Refresh failed, redirect to login
                        console.error("Token refresh failed, redirecting to login");
                        localStorage.removeItem("token");
                        localStorage.removeItem("refreshToken");
                        window.location.href = "login.html";
                    }
                });
                return; // Exit early, retry will call callback
            }

            // Handle 204 No Content responses (common for DELETE operations)
            if (response.status == 204) {
                callback(response.status, {});
            } else {
                // Parse JSON response and pass to callback
                response.json().then((responseData) => {
                    callback(response.status, responseData);
                });
            }
        })
        .catch((error) => {
            // Log any errors that occur during the fetch
            console.error(`Error from ${method} ${url}:`, error);
        });
}
