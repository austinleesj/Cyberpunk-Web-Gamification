//=====================================================================================
// NAVBAR COMPONENT
// Injects navigation bar HTML into any page that includes it
// Reusable component - single source of truth for navbar across all pages
//=====================================================================================

document.addEventListener('DOMContentLoaded', function () {
    // Define the navbar HTML structure with Bootstrap classes
    // Using template literals for clean multi-line HTML
    const navbarHTML = `
        <nav class="navbar navbar-expand-lg navbar-dark">
            <div class="container-fluid">
                <!-- Brand logo and name -->
                <!-- Using custom CyberPunk logo -->
                <a class="navbar-brand d-flex align-items-center" href="index.html">
                    <img src="https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/cyberpunk-2077-logo-3440x1440-13050.png" alt="CyberPunk Edge City Logo" style="height: 40px; width: auto;" class="me-2">
                    <span class="fw-bold" style="color: #9333EA;">CyberPunk Edge City</span>
                </a>

                <!-- Mobile hamburger menu toggle button -->
                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                    <span class="navbar-toggler-icon"></span>
                </button>

                <!-- Navbar links - collapse on mobile -->
                <div class="collapse navbar-collapse" id="navbarNav">
                    <!-- Left side navigation links -->
                    <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                        <li class="nav-item">
                            <a class="nav-link" href="challenges.html" style="color: #FBBF24;">Challenges</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="duel.html" style="color: #FBBF24;">Duel Arena</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="crews.html" style="color: #FBBF24;">Crews</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="achievements.html" style="color: #FBBF24;">Achievements</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="ranks.html" style="color: #FBBF24;">Ranks</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="leaderboard.html" style="color: #FBBF24;">Leaderboard</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="shop.html" style="color: #FBBF24;">Cyberware Shop</a>
                        </li>
                    </ul>

                    <!-- Right side authentication buttons -->
                    <!-- These buttons will be shown/hidden based on login state -->
                    <ul class="navbar-nav ms-auto">
                        <!-- Show these buttons when user is NOT logged in -->
                        <li class="nav-item">
                            <a class="nav-link" href="login.html" id="loginButton">Jack In</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="register.html" id="registerButton">Register</a>
                        </li>

                        <!-- Show these when user IS logged in (initially hidden) -->
                        <!-- User Points Display -->
                        <li class="nav-item d-none" id="navPointsContainer">
                            <span class="nav-link">
                                <span class="badge bg-primary" id="navUserPoints">
                                    0 Eddies
                                </span>
                            </span>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link d-none" href="profile.html" id="profileButton">Profile</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link d-none" href="#" id="logoutButton">Jack Out</a>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    `;

    // Inject the navbar HTML into the navbar container div
    // Each HTML page will have <div id="navbar"></div> where this gets inserted
    document.getElementById("navbar").innerHTML = navbarHTML;

    // Setup logout functionality - uses logout() from auth.js
    const logoutButton = document.getElementById("logoutButton");
    if (logoutButton) {
        logoutButton.addEventListener("click", function (event) {
            event.preventDefault();
            logout(); // Clears token AND userId from localStorage
        });
    }
});
