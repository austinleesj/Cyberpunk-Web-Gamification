//=====================================================================================
// USER NAVBAR TOGGLE
// Shows/hides navbar elements based on authentication state
// Logged in: Shows Profile/Logout/Points, hides Login/Register
// Logged out: Shows Login/Register, hides Profile/Logout/Points
// Also fetches and displays user points in navbar
//=====================================================================================

document.addEventListener('DOMContentLoaded', function () {
    // Get all the navbar buttons by their IDs
    const loginButton = document.getElementById("loginButton");
    const registerButton = document.getElementById("registerButton");
    const profileButton = document.getElementById("profileButton");
    const logoutButton = document.getElementById("logoutButton");
    const navPointsContainer = document.getElementById("navPointsContainer");

    // Check if JWT token exists in localStorage
    // If user logged in, the token will be stored here
    const token = localStorage.getItem("token");

    if (token) {
        // User IS logged in - show authenticated user buttons
        // Hide login and register buttons by adding Bootstrap's d-none class (display: none)
        if (loginButton) loginButton.classList.add("d-none");
        if (registerButton) registerButton.classList.add("d-none");

        // Show profile, logout buttons, and points display by removing d-none class
        if (profileButton) profileButton.classList.remove("d-none");
        if (logoutButton) logoutButton.classList.remove("d-none");
        if (navPointsContainer) navPointsContainer.classList.remove("d-none");

        // Fetch and display user points
        fetchUserPoints();
    } else {
        // User is NOT logged in - show guest user buttons
        // Show login and register buttons
        if (loginButton) loginButton.classList.remove("d-none");
        if (registerButton) registerButton.classList.remove("d-none");

        // Hide profile, logout buttons, and points display
        if (profileButton) profileButton.classList.add("d-none");
        if (logoutButton) logoutButton.classList.add("d-none");
        if (navPointsContainer) navPointsContainer.classList.add("d-none");
    }
});

//=====================================================================================
// FETCH USER POINTS
// Fetches the user's current points and displays them in the navbar
//=====================================================================================
function fetchUserPoints() {
    const token = localStorage.getItem("token");
    if (!token) return;

    const callback = function (responseStatus, responseData) {
        if (responseStatus === 200) {
            updateNavbarPoints(responseData.data.points);
        } else {
            console.error("Failed to fetch user points:", responseStatus, responseData);
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + "/users/me/points",
        callback,
        "GET",
        data,
        token
    );
}

//=====================================================================================
// UPDATE NAVBAR POINTS
// Updates the points display in the navbar
//=====================================================================================
function updateNavbarPoints(points) {
    const navUserPoints = document.getElementById("navUserPoints");

    if (navUserPoints) {
        navUserPoints.innerHTML = points + ' Eddies';
    }
}

//=====================================================================================
// REFRESH NAVBAR POINTS
// Public function that can be called from other pages to refresh points display
//=====================================================================================
function refreshNavbarPoints() {
    fetchUserPoints();
}
