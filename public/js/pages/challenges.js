//=====================================================================================
// CHALLENGES PAGE
// Displays coding challenges and handles completion
// Uses single /challenges endpoint to fetch all challenges
// Token is optional - logged-in users can complete challenges
//=====================================================================================

document.addEventListener("DOMContentLoaded", function () {
    // Show create button if logged in
    if (isLoggedIn()) {
        document.getElementById("createChallengeBtn").classList.remove("d-none");
    }

    // Show loading spinner
    showLoading(true);

    // Load all challenges
    fetchChallenges();

    // Setup event listeners
    setupEventListeners();
});

//=====================================================================================
// FETCH CHALLENGES
// Single endpoint that returns all available challenges
//=====================================================================================
function fetchChallenges() {
    const callback = function (responseStatus, responseData) {
        showLoading(false);

        if (responseStatus === 200) {
            const challenges = responseData.data.challenges;

            // Display challenges or empty state
            displayChallenges(challenges);
        } else {
            console.error("Failed to fetch challenges:", responseStatus, responseData);
            showPageAlert("Failed to load challenges. Please try again.", "danger");
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + "/challenges",
        callback,
        "GET",
        data
    );
}

//=====================================================================================
// DISPLAY CHALLENGES
// Renders challenge cards in the grid
//=====================================================================================
function displayChallenges(challenges) {
    const grid = document.getElementById("challengesGrid");
    const emptyState = document.getElementById("emptyChallenges");

    if (!grid) return;

    if (!challenges || challenges.length === 0) {
        if (emptyState) emptyState.classList.remove("d-none");
        grid.classList.add("d-none");
    } else {
        if (emptyState) emptyState.classList.add("d-none");
        grid.classList.remove("d-none");
        grid.innerHTML = "";

        challenges.forEach(function (challenge) {
            const challengeCard = createChallengeCard(challenge);
            grid.appendChild(challengeCard);
        });
    }
}

function createChallengeCard(challenge) {
    const col = document.createElement("div");
    col.className = "col-md-6 col-lg-4";

    const difficultyInfo = getDifficultyInfo(challenge.difficulty_id);
    const points = challenge.points || 0;

    col.innerHTML = `
        <div class="card challenge-card h-100">
            <div class="card-body">
                <div class="text-center mb-3">
                    <i class="bi bi-heart-pulse-fill" style="font-size: 60px; color: #ff2d6a;"></i>
                </div>
                <h5 class="card-title text-center">${challenge.description}</h5>
                <div class="text-center mb-3">
                    <span class="badge ${difficultyInfo.class}">${difficultyInfo.text}</span>
                </div>
                <div class="text-center mb-3">
                    <h3 class="text-primary mb-0">${points} pts</h3>
                    <small class="text-secondary">Reward for completion</small>
                </div>
                <div class="d-grid gap-2">
                    ${isLoggedIn() ? `
                        <button class="btn btn-primary" onclick="completeChallenge(${challenge.challenge_id})">
                            Complete Challenge
                        </button>
                    ` : `
                        <p class="text-center text-secondary small mb-0">
                            <a href="login.html">Login</a> to complete challenges
                        </p>
                    `}
                </div>
            </div>
            <div class="card-footer text-muted small">
                <div class="d-flex justify-content-between align-items-center">
                    <span>Created by User #${challenge.creator_id}</span>
                    <span>${formatDate(challenge.created_at)}</span>
                </div>
            </div>
        </div>
    `;

    return col;
}

//=====================================================================================
// COMPLETE CHALLENGE
// Records challenge completion and awards points to user
//=====================================================================================
function completeChallenge(challengeId) {
    if (!authToken) {
        showPageAlert("Please login to complete challenges", "warning");
        return;
    }

    const callback = function (responseStatus, responseData) {
        if (responseStatus === 201) {
            const newPoints = responseData.data.newPoints;
            const pointsEarned = responseData.data.pointsEarned;
            showPageAlert(`Gig completed! +${pointsEarned} points earned.`, "success");
            // Update navbar points directly without refetching
            if (typeof updateNavbarPoints === 'function' && newPoints) {
                updateNavbarPoints(newPoints);
            }
        } else if (responseStatus === 400) {
            showPageAlert(responseData.message || "Failed to complete gig.", "danger");
        } else if (responseStatus === 404) {
            showPageAlert("Gig or user not found.", "danger");
        } else {
            showPageAlert("Failed to complete gig. Please try again.", "danger");
        }
    };

    // user_id comes from verified token on backend
    const data = {
        details: "Completed via web app"
    };

    fetchMethod(
        currentUrl + "/challenges/" + challengeId + "/",
        callback,
        "POST",
        data,
        authToken
    );
}

//=====================================================================================
// SETUP EVENT LISTENERS
//=====================================================================================
function setupEventListeners() {
    const submitBtn = document.getElementById("submitChallengeBtn");

    if (submitBtn) {
        submitBtn.addEventListener("click", createNewChallenge);
    }
}

//=====================================================================================
// CREATE NEW CHALLENGE
// Handles the create challenge form submission
//=====================================================================================
function createNewChallenge() {
    if (!authToken) {
        showPageAlert("Please login to create challenges", "warning");
        return;
    }

    const description = document.getElementById("challengeDescription").value.trim();
    const points = parseInt(document.getElementById("challengePoints").value);
    const difficultyId = parseInt(document.getElementById("challengeDifficulty").value);

    // Validation
    if (!description || !points || !difficultyId) {
        showModalError("Please fill in all fields");
        return;
    }

    if (points < 1) {
        showModalError("Points must be at least 1");
        return;
    }

    const callback = function (responseStatus, responseData) {
        console.log("Create challenge response:", responseStatus, responseData);

        if (responseStatus === 201) {
            // Reset form
            document.getElementById("createChallengeForm").reset();
            document.getElementById("modalWarning").classList.add("d-none");

            // Close modal
            const modalElement = document.getElementById('createChallengeModal');
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
                modal.hide();
            }

            showPageAlert("Gig created successfully!", "success");

            // Add new challenge to the grid immediately without refetching
            if (responseData.data && responseData.data.challenge) {
                console.log("Adding new challenge:", responseData.data.challenge);
                const grid = document.getElementById("challengesGrid");
                const emptyState = document.getElementById("emptyChallenges");

                if (emptyState) emptyState.classList.add("d-none");
                if (grid) {
                    grid.classList.remove("d-none");
                    const newChallengeCard = createChallengeCard(responseData.data.challenge);
                    grid.insertBefore(newChallengeCard, grid.firstChild);
                    console.log("Challenge card added to grid");
                }
            } else {
                console.error("No challenge data in response. Full response:", responseData);
            }
        } else {
            showModalError(responseData.message || "Failed to create gig.");
        }
    };

    // user_id comes from verified token on backend
    const data = {
        description: description,
        points: points,
        difficulty_id: difficultyId
    };

    fetchMethod(
        currentUrl + "/challenges",
        callback,
        "POST",
        data,
        authToken
    );
}

//=====================================================================================
// UI HELPER FUNCTIONS
//=====================================================================================

// Show or hide loading spinner
function showLoading(isLoading) {
    const spinner = document.getElementById("loadingSpinner");
    const grid = document.getElementById("challengesGrid");

    if (isLoading) {
        spinner.classList.remove("d-none");
        grid.classList.add("d-none");
    } else {
        spinner.classList.add("d-none");
    }
}

// Show page alert message
function showPageAlert(message, type) {
    showAlert(message, type, "alertMessage");
}

// Show error in create challenge modal
function showModalError(message) {
    const modalWarning = document.getElementById("modalWarning");
    const modalWarningText = document.getElementById("modalWarningText");

    if (!modalWarning || !modalWarningText) return;

    modalWarningText.textContent = message;
    modalWarning.classList.remove("d-none");
}
