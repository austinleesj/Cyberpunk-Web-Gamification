//=====================================================================================
// ACHIEVEMENTS PAGE
// Displays available achievements and user progress
// Shows locked/unlocked status for authenticated users
// Token is optional - shows unlocked achievements if provided
//=====================================================================================

let allAchievements = [];
let userAchievements = [];

document.addEventListener("DOMContentLoaded", function () {
    // Show loading spinner
    showLoading(true);

    // Check if user is logged in
    const loggedIn = isLoggedIn();

    // Fetch achievements
    fetchAchievements(loggedIn);
});

//=====================================================================================
// FETCH ACHIEVEMENTS
//=====================================================================================
function fetchAchievements(loggedIn) {
    const callback = function (responseStatus, responseData) {
        if (responseStatus === 200) {
            allAchievements = responseData.data.achievements;

            // If logged in, also fetch user's achievements
            if (loggedIn && authToken) {
                fetchUserAchievements();
            } else {
                displayAchievements(allAchievements, []);
                showLoading(false);
            }
        } else {
            console.error("Failed to fetch achievements:", responseStatus, responseData);
            showAchievementsAlert("Failed to load achievements", "danger");
            showLoading(false);
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + "/achievements",
        callback,
        "GET",
        data
    );
}

function fetchUserAchievements() {
    console.log("Fetching current user's achievements");

    const callback = function (responseStatus, responseData) {
        console.log("Response status:", responseStatus);
        console.log("Full response data:", responseData);

        if (responseStatus === 200) {
            // The response structure is { message, data: { achievements: [...] } }
            // But sendResponse wraps res.locals, so we need to check the actual structure
            if (responseData.data && Array.isArray(responseData.data.achievements)) {
                userAchievements = responseData.data.achievements;
            } else if (responseData.data && Array.isArray(responseData.data)) {
                // Fallback: maybe achievements are directly in data
                userAchievements = responseData.data;
            } else {
                console.error("Unexpected data structure:", responseData.data);
                userAchievements = [];
            }

            console.log("Parsed user achievements:", userAchievements);
            console.log("Number of achievements:", userAchievements.length);
            displayAchievements(allAchievements, userAchievements);
            displayUserProgress();
        } else {
            console.error("Failed to fetch user achievements:", responseStatus, responseData);
            // Still show achievements even if user achievements fail
            displayAchievements(allAchievements, []);
        }
        showLoading(false);
    };

    const data = null;

    fetchMethod(
        currentUrl + "/users/me/achievements",
        callback,
        "GET",
        data,
        authToken
    );
}

//=====================================================================================
// DISPLAY ACHIEVEMENTS
//=====================================================================================
function displayAchievements(achievements, unlockedAchievements) {
    const achievementsList = document.getElementById("achievementsList");
    const noAchievements = document.getElementById("noAchievements");

    if (!achievementsList) return;

    if (!achievements || achievements.length === 0) {
        if (noAchievements) noAchievements.classList.remove("d-none");
        achievementsList.innerHTML = "";
        return;
    }

    if (noAchievements) noAchievements.classList.add("d-none");
    achievementsList.innerHTML = "";

    // Create a Set of unlocked achievement IDs for quick lookup
    const unlockedIds = new Set(unlockedAchievements.map(function (a) {
        return a.achievement_id;
    }));

    achievements.forEach(function (achievement) {
        const isUnlocked = unlockedIds.has(achievement.achievement_id);
        const achievementCard = createAchievementCard(achievement, isUnlocked);
        achievementsList.appendChild(achievementCard);
    });
}

// Create an achievement card element
function createAchievementCard(achievement, isUnlocked) {
    const col = document.createElement("div");
    col.className = "col-md-6 col-lg-4 mb-4";

    const statusClass = isUnlocked ? 'border-success' : 'border-secondary';
    const statusBadge = isUnlocked
        ? '<span class="badge bg-success mb-2"><i class="bi bi-check-circle me-1"></i>Unlocked</span>'
        : '<span class="badge bg-secondary mb-2"><i class="bi bi-lock-fill me-1"></i>Locked</span>';

    const cardOpacity = isUnlocked ? '' : 'opacity-75';

    col.innerHTML = `
        <div class="card h-100 ${statusClass} ${cardOpacity}" style="border-width: 2px;">
            <div class="card-body">
                <div class="text-center mb-3">
                    ${statusBadge}
                </div>
                <h5 class="card-title text-center">${achievement.achievement_name}</h5>
                <p class="card-text text-secondary text-center small mb-3">
                    ${achievement.description}
                </p>
                <div class="text-center mb-3">
                    <span class="badge bg-primary">
                        <i class="bi bi-star-fill me-1"></i>+${achievement.points_reward} points
                    </span>
                </div>
                <div class="text-center">
                    ${getRequirementText(achievement)}
                </div>
            </div>
        </div>
    `;

    return col;
}

//=====================================================================================
// DISPLAY USER PROGRESS
//=====================================================================================
function displayUserProgress() {
    const progressSection = document.getElementById("userProgress");

    if (!progressSection || !isLoggedIn()) return;

    progressSection.classList.remove("d-none");

    const totalAchievements = allAchievements.length;
    const unlockedCount = userAchievements.length;
    const percentage = totalAchievements > 0
        ? Math.round((unlockedCount / totalAchievements) * 100)
        : 0;

    document.getElementById("unlockedCount").textContent = unlockedCount;
    document.getElementById("totalCount").textContent = totalAchievements;
    document.getElementById("progressPercentage").textContent = percentage + "%";
    document.getElementById("progressBar").style.width = percentage + "%";
}

//=====================================================================================
// HELPER FUNCTIONS
//=====================================================================================

function getRequirementText(achievement) {
    const type = achievement.requirement_type;
    const value = achievement.requirement_value;

    const requirements = {
        'challenges_completed': `Complete <strong>${value}</strong> challenge${value > 1 ? 's' : ''}`,
        'streak_days': `Maintain a <strong>${value}-day</strong> streak`,
        'cyberware_owned': `Own <strong>${value}</strong> cyberware item${value > 1 ? 's' : ''}`,
        'crew_joined': `Join a crew`,
        'crew_created': `Create a crew`,
        'achievements_unlocked': `Unlock <strong>${value}</strong> achievement${value > 1 ? 's' : ''}`,
        'total_points': `Earn <strong>${value}</strong> total points`,
        'street_cred_level': `Reach level <strong>${value}</strong> rank`
    };

    const text = requirements[type] || 'Complete requirement';
    return `<small class="text-muted"><i class="bi bi-bullseye me-1"></i>${text}</small>`;
}

//=====================================================================================
// CHECK ACHIEVEMENTS MANUALLY
//=====================================================================================
function checkAchievements() {
    if (!authToken) {
        showAchievementsAlert("Please log in to check achievements", "warning");
        return;
    }

    const btn = document.getElementById("refreshAchievementsBtn");
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="bi bi-hourglass-split me-1"></i>Checking...';
    }

    const callback = function (responseStatus, responseData) {
        if (responseStatus === 200) {
            showAchievementsAlert("Achievement check completed! Refreshing page...", "success");
            // Reload page after 1 second to show updated achievements
            setTimeout(function () {
                location.reload();
            }, 1000);
        } else {
            showAchievementsAlert("Failed to check achievements", "danger");
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = '<i class="bi bi-arrow-clockwise me-1"></i>Check Progress';
            }
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + "/users/me/check-achievements",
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
    const content = document.getElementById("achievementsContent");

    if (spinner && content) {
        if (isLoading) {
            spinner.classList.remove("d-none");
            content.classList.add("d-none");
        } else {
            spinner.classList.add("d-none");
            content.classList.remove("d-none");
        }
    }
}

// Show alert on achievements page
function showAchievementsAlert(message, type) {
    const alertEl = document.getElementById("achievementsAlert");
    const alertText = document.getElementById("achievementsAlertText");

    if (!alertEl || !alertText) return;

    alertEl.className = "alert alert-" + type;
    alertText.textContent = message;
    alertEl.classList.remove("d-none");

    setTimeout(function () {
        alertEl.classList.add("d-none");
    }, 5000);

    window.scrollTo({ top: 0, behavior: 'smooth' });
}
