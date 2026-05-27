//=====================================================================================
// LOGIN USER
// Handles user login form submission with proper callback pattern.
// Stores only token from backend response. UserId extracted from token by backend.
//=====================================================================================

document.addEventListener("DOMContentLoaded", function () {
    const loginForm = document.getElementById("loginForm");
    const warningCard = document.getElementById("warningCard");
    const warningText = document.getElementById("warningText");
    const successCard = document.getElementById("successCard");
    const successText = document.getElementById("successText");
    const submitBtn = loginForm.querySelector("button[type='submit']");
    const originalBtnText = submitBtn.innerHTML;

    // Handle form submission
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        warningCard.classList.add("d-none");
        successCard.classList.add("d-none");

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        if (!username || !password) {
            showError("Please enter both username and password");
            return;
        }

        // Show loading state
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Jacking In...';

        const callback = function (status, response) {
            if (status === 200) {
                // Save both access token and refresh token
                saveToken(response.token, response.refreshToken);

                successText.textContent = "Login successful! Redirecting...";
                successCard.classList.remove("d-none");
                loginForm.reset();

                setTimeout(function () {
                    window.location.href = "profile.html";
                }, 800);

            } else if (status === 401) {
                showError("Invalid username or password. Please try again.");
            } else if (status === 400) {
                showError(response.message || "Please check your input and try again");
            } else if (status === 404) {
                showError("No account found with this username. Please register first.");
            } else {
                showError("Login failed. Please try again later.");
            }
        };

        const data = {
            username: username,
            password: password
        };

        fetchMethod(currentUrl + "/login", callback, "POST", data);
    });

    // Helper function to display error messages
    function showError(message) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
        warningText.textContent = message;
        warningCard.classList.remove("d-none");
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
});
