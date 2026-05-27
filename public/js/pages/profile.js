//=====================================================================================
// PROFILE PAGE
// Handles user profile display, editing, and duel history
// Uses single /users/me/profile endpoint to fetch all profile data
// Backend extracts userId from JWT token
//=====================================================================================

// Store current user data globally for crew leave functionality
let currentUserData = null;

document.addEventListener("DOMContentLoaded", function () {
    // Check if user is authenticated before loading page
    if (!requireAuth()) {
        return; // requireAuth() will redirect to login if no token
    }

    // Show loading spinner
    showLoading(true);

    // Fetch all profile data in one call
    fetchProfile();
});

//=====================================================================================
// FETCH PROFILE
// Single endpoint that returns all profile data (Lab 7 pattern)
//=====================================================================================
function fetchProfile() {
    const callback = function (responseStatus, responseData) {
        if (responseStatus === 200) {
            const data = responseData.data;

            // Store current user data for crew operations
            currentUserData = data.user;

            // Update user info
            displayUserInfo(data.user);

            // Update rank
            displayRank(data.rank);

            // Update achievements
            displayAchievements(data.achievements);

            // Update streak
            displayStreak(data.streak);

            // Update inventory
            displayInventory(data.inventory);

            // Update equipped
            displayEquipped(data.equipped);

            // Update crew
            displayCrew(data.crew);

            // Refresh navbar points display
            if (typeof refreshNavbarPoints === 'function') {
                refreshNavbarPoints();
            }

            // Hide loading spinner and show content
            showLoading(false);
        } else {
            console.error("Failed to fetch profile:", responseStatus, responseData);
            showLoading(false);
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + "/users/me/profile",
        callback,
        "GET",
        data,
        authToken
    );
}

//=====================================================================================
// GET CYBERWARE IMAGE FROM GITHUB
//=====================================================================================
function getCyberwareImage(itemName) {
    const baseUrl = 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/';

    // Map item names to their GitHub image filenames
    const imageMap = {
        'Kiroshi Optics Mk.3': 'kiroshi_optics_cyberware_cyberpunk2077_wiki_guide.png',
        'Kiroshi Optics Mk.4': 'Kiroshi%20Optics%20Mk.4.png',
        'Subdermal Armor': 'Subdermal%20Armor.png',
        'Gorilla Arms': 'Gorilla%20Arms.png',
        'Mantis Blades': 'mantis_blades_arms_cyberware_cyberpunk_2077_wiki_guide_300px.png',
        'Reinforced Tendons': 'Reinforced%20Tendons.png',
        'Fortified Ankles': 'Fortified%20Ankles.png',
        'Kerenzikov': 'kerenzikov_cyberware_cyberpunk2077_wiki_guide.png',
        'Sandevistan': 'Sandevistan.png',
        'Biomonitor': 'Biomonitor.png',
        'Second Heart': 'second_heart_circulatory_system_cyberware_cyberpunk_2077_wiki_guide_150p.png',
        'Projectile Launch System': 'projectile_launch_system_arms_cyberware_cyberpunk_2077_wiki_guide_300px.png',
        'Charge Jump': 'Fortified%20Ankles.png',
        'Pain Editor': 'Pain%20Editor.png',
        'Optical Camo': 'Optical%20Camo.png'
    };

    // Return the GitHub URL or fallback to generic icon
    if (imageMap[itemName]) {
        return baseUrl + imageMap[itemName];
    }
    return 'https://cdn-icons-png.flaticon.com/512/3514/3514447.png';
}

//=====================================================================================
// DISPLAY USER INFO
//=====================================================================================
function displayUserInfo(user) {
    if (!user) return;

    document.getElementById("username").textContent = user.username;
    document.getElementById("currentPoints").textContent = user.points || 0;
    document.getElementById("totalPoints").textContent = user.total_points_earned || 0;

    // Update profile picture if element exists
    const profilePicture = document.getElementById("profilePicture");
    if (profilePicture && user.profile_picture) {
        profilePicture.src = user.profile_picture;
    }
}

//=====================================================================================
// DISPLAY RANK
//=====================================================================================
function displayRank(rank) {
    const rankElement = document.getElementById("userRank");
    if (!rankElement) return;

    if (rank && rank.level_name) {
        rankElement.textContent = rank.level_name;
    } else {
        rankElement.textContent = "Unranked";
    }
}

//=====================================================================================
// DISPLAY ACHIEVEMENTS
//=====================================================================================
function displayAchievements(achievements) {
    const achievementsList = document.getElementById("achievementsList");
    const noAchievements = document.getElementById("noAchievements");
    const achievementCount = document.getElementById("achievementCount");

    if (!achievementsList) return;

    // Update achievement count
    if (achievementCount) {
        achievementCount.textContent = achievements ? achievements.length : 0;
    }

    if (!achievements || achievements.length === 0) {
        if (noAchievements) noAchievements.classList.remove("d-none");
    } else {
        if (noAchievements) noAchievements.classList.add("d-none");
        achievementsList.innerHTML = "";

        achievements.forEach(function (achievement) {
            const achievementCard = createAchievementCard(achievement);
            achievementsList.appendChild(achievementCard);
        });
    }
}

// Create an achievement card element
function createAchievementCard(achievement) {
    const col = document.createElement("div");
    col.className = "col-md-4 col-sm-6";

    col.innerHTML = `
        <div class="card h-100">
            <div class="card-body text-center">
                <h6 class="card-title">${achievement.achievement_name}</h6>
                <p class="card-text text-secondary small">${achievement.description}</p>
                <span class="badge bg-success">+${achievement.points_reward} points</span>
            </div>
        </div>
    `;

    return col;
}

//=====================================================================================
// DISPLAY STREAK
//=====================================================================================
function displayStreak(streak) {
    const streakElement = document.getElementById("currentStreak");
    if (!streakElement) return;

    if (streak && streak.current_streak !== undefined) {
        streakElement.textContent = streak.current_streak;
    } else {
        streakElement.textContent = "0";
    }
}

//=====================================================================================
// DISPLAY INVENTORY
//=====================================================================================
function displayInventory(inventory) {
    const inventoryList = document.getElementById("inventoryList");
    const noInventory = document.getElementById("noInventory");

    if (!inventoryList) return;

    if (!inventory || inventory.length === 0) {
        if (noInventory) noInventory.classList.remove("d-none");
    } else {
        if (noInventory) noInventory.classList.add("d-none");
        inventoryList.innerHTML = "";

        inventory.forEach(function (item) {
            const itemCard = createInventoryCard(item);
            inventoryList.appendChild(itemCard);
        });
    }
}

// Create an inventory item card with equip button
function createInventoryCard(item) {
    const col = document.createElement("div");
    col.className = "col-md-4 col-sm-6";

    const rarityColor = getRarityColor(item.rarity);

    // Special styling for smaller images
    const imageStyle = (item.name === 'Mantis Blades' || item.name === 'Projectile Launch System')
        ? 'width: 80px; height: 80px; object-fit: contain; transform: scale(1.2);'
        : 'width: 80px; height: 80px; object-fit: contain;';

    col.innerHTML = `
        <div class="card h-100">
            <div class="card-body text-center">
                <img src="${getCyberwareImage(item.name)}"
                     alt="${item.name}" style="${imageStyle}" class="mb-2">
                <h6 class="card-title">${item.name}</h6>
                <span class="badge mb-2" style="background-color: ${rarityColor}">${item.rarity}</span>
                <p class="card-text text-secondary small">${item.effect || item.description || ''}</p>
                <button class="btn btn-sm btn-outline-primary mt-2" onclick="equipItem(${item.cyberware_id})">
                    Equip
                </button>
            </div>
        </div>
    `;

    return col;
}

//=====================================================================================
// CALCULATE TOTAL EQUIPPED STATS
//=====================================================================================
function calculateTotalEquippedStats(equipped) {
    let totalAttack = 0;
    let totalDefense = 0;
    let totalHealth = 0;

    equipped.forEach(function (item) {
        const bonus = Math.floor(item.cost / 100);

        switch (item.category_name) {
            case 'Combat':
                totalAttack += bonus * 2;
                totalDefense += bonus;
                break;
            case 'Defense':
                totalDefense += bonus * 2;
                totalHealth += bonus * 5;
                break;
            case 'Utility':
                totalAttack += bonus;
                totalDefense += bonus;
                totalHealth += bonus * 3;
                break;
            default:
                totalAttack += bonus;
                totalDefense += bonus;
                break;
        }
    });

    return { attack: totalAttack, defense: totalDefense, health: totalHealth };
}

//=====================================================================================
// DISPLAY EQUIPPED
//=====================================================================================
function displayEquipped(equipped) {
    const equippedList = document.getElementById("equippedList");
    const noEquipped = document.getElementById("noEquipped");

    if (!equippedList) return;

    if (!equipped || equipped.length === 0) {
        if (noEquipped) noEquipped.classList.remove("d-none");
    } else {
        if (noEquipped) noEquipped.classList.add("d-none");
        equippedList.innerHTML = "";

        // Display total stats
        const totalStats = calculateTotalEquippedStats(equipped);
        const statsAlert = document.createElement("div");
        statsAlert.className = "alert alert-info mb-3";
        statsAlert.innerHTML = `
            <h6 class="mb-2"><i class="bi bi-bar-chart-fill"></i> Total Equipped Stats Bonus</h6>
            <div class="d-flex gap-3 flex-wrap">
                <span class="badge bg-danger"><i class="bi bi-lightning-fill"></i> +${totalStats.attack} ATK</span>
                <span class="badge bg-primary"><i class="bi bi-shield-fill"></i> +${totalStats.defense} DEF</span>
                <span class="badge bg-success"><i class="bi bi-heart-fill"></i> +${totalStats.health} HP</span>
            </div>
        `;
        equippedList.appendChild(statsAlert);

        equipped.forEach(function (item) {
            const itemDiv = document.createElement("div");
            itemDiv.className = "d-inline-flex align-items-center me-2 mb-2 border rounded p-2";

            // Special styling for smaller images
            const imageStyle = (item.name === 'Mantis Blades' || item.name === 'Projectile Launch System')
                ? 'width: 32px; height: 32px; object-fit: contain; transform: scale(1.2);'
                : 'width: 32px; height: 32px; object-fit: contain;';

            itemDiv.innerHTML = `
                <img src="${getCyberwareImage(item.name)}"
                     alt="${item.name}" style="${imageStyle}" class="me-2">
                <strong class="me-2">${item.name}</strong>
                <small class="text-secondary me-2">${item.category_name || ''}</small>
                <button class="btn btn-sm btn-outline-danger" onclick="unequipItem(${item.cyberware_id})">
                    Unequip
                </button>
            `;
            equippedList.appendChild(itemDiv);
        });
    }
}

//=====================================================================================
// DISPLAY CREW
//=====================================================================================
function displayCrew(crew) {
    const crewInfo = document.getElementById("crewInfo");
    const noCrew = document.getElementById("noCrew");

    if (!crewInfo) return;

    if (!crew) {
        if (noCrew) noCrew.classList.remove("d-none");
        crewInfo.classList.add("d-none");
    } else {
        if (noCrew) noCrew.classList.add("d-none");

        crewInfo.innerHTML = `
            <div class="d-flex align-items-center justify-content-between">
                <div>
                    <h6 class="mb-1">${crew.crew_name}</h6>
                    <span class="badge bg-primary">${crew.role}</span>
                    <small class="d-block text-secondary mt-1">${crew.total_crew_points || 0} crew points</small>
                </div>
                <button class="btn btn-sm btn-danger" onclick="leaveCrew(${crew.crew_id})">
                    Leave Crew
                </button>
            </div>
        `;
        crewInfo.classList.remove("d-none");
    }
}

//=====================================================================================
// LEAVE CREW
//=====================================================================================
function leaveCrew(crewId) {
    if (!currentUserData || !currentUserData.user_id) {
        console.error("User data not available");
        return;
    }

    // Confirm before leaving
    if (!confirm("Are you sure you want to leave this crew?")) {
        return;
    }

    const callback = function (responseStatus, responseData) {
        if (responseStatus === 204 || responseStatus === 200) {
            // Update crew display immediately - show "No Crew"
            displayCrew(null);

            // Show success message
            showProfileAlert("You have left the crew successfully!", "success");
        } else {
            console.error("Failed to leave crew:", responseStatus, responseData);
            const errorMessage = responseData?.message || "Failed to leave crew. Please try again.";
            showProfileAlert(errorMessage, "danger");
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + `/crews/leave/${currentUserData.user_id}/${crewId}`,
        callback,
        "DELETE",
        data,
        authToken
    );
}

//=====================================================================================
// RARITY COLOR HELPER
//=====================================================================================
function getRarityColor(rarity) {
    const colors = {
        'Common': '#6b7280',
        'Uncommon': '#10b981',
        'Rare': '#3b82f6',
        'Epic': '#8b5cf6',
        'Legendary': '#f59e0b'
    };
    return colors[rarity] || '#6b7280';
}

//=====================================================================================
// UI HELPER FUNCTIONS
//=====================================================================================

// Show or hide loading spinner
function showLoading(isLoading) {
    const spinner = document.getElementById("loadingSpinner");
    const content = document.getElementById("profileContent");

    if (isLoading) {
        spinner.classList.remove("d-none");
        content.classList.add("d-none");
    } else {
        spinner.classList.add("d-none");
        content.classList.remove("d-none");
    }
}

//=====================================================================================
// EQUIP / UNEQUIP CYBERWARE
// Uses token - backend extracts userId from JWT
//=====================================================================================

// Equip an item from inventory
function equipItem(cyberwareId) {
    const callback = function (responseStatus, responseData) {
        if (responseStatus === 200) {
            showProfileAlert("Cyberware equipped!", "success");

            // Update inventory and equipped lists immediately using returned data
            if (responseData.data) {
                if (responseData.data.inventory) {
                    displayInventory(responseData.data.inventory);
                }
                if (responseData.data.equipped) {
                    displayEquipped(responseData.data.equipped);
                }
            }
        } else {
            showProfileAlert(responseData.message || "Failed to equip cyberware", "danger");
        }
    };

    const data = { cyberware_id: cyberwareId };

    fetchMethod(
        currentUrl + "/cyberware/equip",
        callback,
        "POST",
        data,
        authToken
    );
}

// Unequip an item
function unequipItem(cyberwareId) {
    const callback = function (responseStatus, responseData) {
        if (responseStatus === 204 || responseStatus === 200) {
            showProfileAlert("Cyberware unequipped!", "success");

            // Update inventory and equipped lists immediately using returned data
            if (responseData.data) {
                if (responseData.data.inventory) {
                    displayInventory(responseData.data.inventory);
                }
                if (responseData.data.equipped) {
                    displayEquipped(responseData.data.equipped);
                }
            }
        } else {
            showProfileAlert(responseData.message || "Failed to unequip cyberware", "danger");
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + "/cyberware/equip/" + cyberwareId,
        callback,
        "DELETE",
        data,
        authToken
    );
}

// Show inline alert on profile page
function showProfileAlert(message, type) {
    const alertEl = document.getElementById("profileAlert");
    const alertText = document.getElementById("profileAlertText");

    if (!alertEl || !alertText) return;

    alertEl.className = "alert alert-" + type;
    alertText.textContent = message;
    alertEl.classList.remove("d-none");

    setTimeout(function () {
        alertEl.classList.add("d-none");
    }, 4000);

    window.scrollTo({ top: 0, behavior: 'smooth' });
}
