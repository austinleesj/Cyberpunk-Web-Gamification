//=====================================================================================
// REGISTER USER
// Handles user registration form submission with proper callback pattern.
// Stores only token from backend response. UserId extracted from token by backend.
//=====================================================================================

document.addEventListener("DOMContentLoaded", function () {
    const registerForm = document.getElementById("registerForm");
    const warningCard = document.getElementById("warningCard");
    const warningText = document.getElementById("warningText");
    const successCard = document.getElementById("successCard");
    const successText = document.getElementById("successText");
    const submitBtn = registerForm.querySelector("button[type='submit']");
    const originalBtnText = submitBtn.innerHTML;

    // Handle form submission
    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        warningCard.classList.add("d-none");
        successCard.classList.add("d-none");

        const username = document.getElementById("username").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        // Client-side validation
        if (username.length < 3) {
            showError("Username must be at least 3 characters long");
            return;
        }

        if (password.length < 8) {
            showError("Password must be at least 8 characters long");
            return;
        }

        // Show loading state
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Creating Profile...';

        const callback = function (status, response) {
            if (status === 200) {
                // Save both access token and refresh token
                saveToken(response.token, response.refreshToken);

                successText.textContent = "Registration successful! Redirecting...";
                successCard.classList.remove("d-none");
                registerForm.reset();

                setTimeout(function () {
                    window.location.href = "profile.html";
                }, 800);

            } else if (status === 409) {
                showError(response.message || "Username or email already exists");
            } else if (status === 400) {
                showError(response.message || "Please check your input and try again");
            } else {
                showError("Registration failed. Please try again later.");
            }
        };

        const data = {
            username: username,
            email: email,
            password: password
        };

        fetchMethod(currentUrl + "/register", callback, "POST", data);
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
