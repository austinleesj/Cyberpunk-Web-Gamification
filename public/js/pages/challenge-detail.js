document.addEventListener("DOMContentLoaded", function () {
    const challengeId = new URLSearchParams(window.location.search).get("id");
    if (!challengeId) {
        alert("Challenge ID is missing.");
        window.location.href = "challenges.html";
        return;
    }

    // Fetch challenge details
    fetchChallengeDetail(challengeId);

    // Setup complete button
    document.getElementById("completeBtn").addEventListener("click", function () {
        completeChallenge(challengeId);
    });
});

// Fetch challenge details from API
function fetchChallengeDetail(challengeId) {
    const accessToken = localStorage.getItem("token");
    if (!accessToken) {
        alert("You are not logged in. Please log in first.");
        window.location.href = "login.html";
        return;
    }

    showLoading(true);
    fetchMethod(`${getCurrentURL}/challenges/${challengeId}`, accessToken, null, "GET", (err, res) => {
        showLoading(false);
        if (err) {
            showAlert("Error fetching challenge details: " + err, "danger");
            return;
        }

        if (res && res.challenge) {
            displayChallengeDetail(res.challenge);
        } else {
            showAlert("Challenge not found.", "danger");
        }
    });
}

// Display challenge details on page
function displayChallengeDetail(challenge) {
    // Title
    document.getElementById("challengeTitle").textContent = challenge.title;

    // Difficulty badge
    const difficultyInfo = getDifficultyInfo(challenge.difficulty_id);
    document.getElementById("difficultyBadge").className = `badge ${difficultyInfo.badgeClass}`;
    document.getElementById("difficultyBadge").textContent = difficultyInfo.text;

    // Street cred reward
    document.getElementById("streetCredReward").textContent = challenge.street_cred_reward;

    // Category
    document.getElementById("category").textContent = challenge.category;

    // Description
    document.getElementById("description").textContent = challenge.description;

    // Dates
    document.getElementById("createdAt").textContent = formatDate(challenge.created_at);
    document.getElementById("updatedAt").textContent = formatDate(challenge.updated_at);

    // Check if user has completed this challenge
    checkCompletion(challenge.id);
}

// Check if the current user has completed this challenge
function checkCompletion(challengeId) {
    const accessToken = localStorage.getItem("token");
    if (!accessToken) return;

    fetchMethod(`${getCurrentURL}/completions/user`, accessToken, null, "GET", (err, res) => {
        if (err) return;

        if (res && res.completions) {
            const completed = res.completions.some(c => c.challenge_id === challengeId);
            const completeBtn = document.getElementById("completeBtn");

            if (completed) {
                completeBtn.textContent = "Completed";
                completeBtn.disabled = true;
                completeBtn.classList.remove("btn-primary");
                completeBtn.classList.add("btn-success");
            }
        }
    });
}

// Complete the challenge
function completeChallenge(challengeId) {
    const accessToken = localStorage.getItem("token");
    if (!accessToken) {
        alert("You are not logged in. Please log in first.");
        window.location.href = "login.html";
        return;
    }

    const completeBtn = document.getElementById("completeBtn");
    completeBtn.disabled = true;

    fetchMethod(`${getCurrentURL}/completions`, accessToken, { challenge_id: challengeId }, "POST", (err, res) => {
        if (err) {
            showAlert("Error completing challenge: " + err, "danger");
            completeBtn.disabled = false;
            return;
        }

        if (res && res.message) {
            showAlert("🎉 Challenge Completed! You earned points!", "success", "alertContainer");
            completeBtn.textContent = "Completed";
            completeBtn.classList.remove("btn-primary");
            completeBtn.classList.add("btn-success");
        }
    });
}
