//=====================================================================================
// SHOP PAGE
// Handles cyberware shop where users can purchase equipment
// Uses single /cyberware/shop endpoint to fetch all shop data
// Token is optional - returns user points if provided
//=====================================================================================

// Store shop data globally
let shopItems = [];
let userPoints = 0;
let isUserLoggedIn = false;
let selectedItem = null;

document.addEventListener("DOMContentLoaded", function () {
    // Check if user is logged in
    isUserLoggedIn = isLoggedIn();

    // Show loading spinner
    showLoading(true);

    // Fetch all shop data in one call
    fetchShopData();

    // Setup event listeners
    setupEventListeners();
});

//=====================================================================================
// UPDATE NAVBAR POINTS
// Updates the points display in the navbar
//=====================================================================================
function updateNavbarPoints(newPoints) {
    const navPointsElement = document.getElementById("navUserPoints");
    if (navPointsElement) {
        navPointsElement.textContent = newPoints + " Eddies";
    }
}

//=====================================================================================
// FETCH SHOP DATA
// Single endpoint that returns shop items and optionally user points
//=====================================================================================
function fetchShopData() {
    const callback = function (responseStatus, responseData) {
        showLoading(false);

        if (responseStatus === 200) {
            const data = responseData.data;

            // Store shop items
            shopItems = data.cyberware || [];

            // Update user points display if logged in
            displayUserPoints(data.userPoints);

            // Display shop items
            displayShopItems(shopItems);
        } else {
            console.error("Failed to fetch shop data:", responseStatus, responseData);
            showAlert("Failed to load shop. Please try again.", "danger");
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + "/cyberware/shop",
        callback,
        "GET",
        data,
        authToken
    );
}

//=====================================================================================
// DISPLAY USER POINTS
//=====================================================================================
function displayUserPoints(userPointsData) {
    const userPointsDisplay = document.getElementById("userPointsDisplay");
    const userPointsElement = document.getElementById("userPoints");

    if (!userPointsDisplay || !userPointsElement) {
        console.error("User points elements not found in DOM");
        return;
    }

    if (userPointsData && userPointsData.points !== undefined) {
        userPoints = userPointsData.points;
        console.log("Set global userPoints to:", userPoints);
        userPointsElement.textContent = userPoints;
        userPointsDisplay.classList.remove("d-none");
    } else {
        console.log("No user points data, hiding display");
        userPointsDisplay.classList.add("d-none");
    }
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
// CALCULATE ITEM STATS
//=====================================================================================
function calculateItemStats(item) {
    const bonus = Math.floor(item.cost / 100);
    let attack = 0;
    let defense = 0;
    let health = 0;

    switch (item.category_name) {
        case 'Combat':
            attack = bonus * 2;
            defense = bonus;
            break;
        case 'Defense':
            defense = bonus * 2;
            health = bonus * 5;
            break;
        case 'Utility':
            attack = bonus;
            defense = bonus;
            health = bonus * 3;
            break;
        default:
            attack = bonus;
            defense = bonus;
            break;
    }

    return { attack, defense, health };
}

//=====================================================================================
// DISPLAY SHOP ITEMS
//=====================================================================================
function displayShopItems(items) {
    const grid = document.getElementById("shopGrid");
    const emptyShop = document.getElementById("emptyShop");

    if (!grid) return;

    if (!items || items.length === 0) {
        if (emptyShop) emptyShop.classList.remove("d-none");
        grid.classList.add("d-none");
    } else {
        if (emptyShop) emptyShop.classList.add("d-none");
        grid.classList.remove("d-none");
        grid.innerHTML = "";

        items.forEach(function (item) {
            const itemCard = createItemCard(item);
            grid.appendChild(itemCard);
        });
    }
}

// Create an item card element
function createItemCard(item) {
    const col = document.createElement("div");
    col.className = "col-md-6 col-lg-4";

    const rarityColor = getRarityColor(item.rarity);
    const stats = calculateItemStats(item);

    // Special styling for smaller images to make them fill the space better
    const imageStyle = (item.name === 'Mantis Blades' || item.name === 'Projectile Launch System')
        ? 'width: 140px; height: 140px; object-fit: contain; transform: scale(1.3);'
        : 'width: 120px; height: 120px; object-fit: contain;';

    col.innerHTML = `
        <div class="card h-100 challenge-card">
            <div class="card-body">
                <div class="text-center mb-3">
                    <img src="${getCyberwareImage(item.name)}"
                         alt="${item.name}" style="${imageStyle}">
                </div>
                <h5 class="card-title text-center">${item.name}</h5>
                <div class="text-center mb-2">
                    <span class="badge" style="background-color: ${rarityColor}">${item.rarity}</span>
                </div>
                <p class="card-text text-secondary small text-center mb-3">
                    ${item.description || 'No description available'}
                </p>
                <div class="mb-2">
                    <small class="text-secondary">Category:</small>
                    <strong>${item.category_name}</strong>
                </div>
                <div class="mb-3">
                    <small class="text-secondary d-block mb-1">Stats Bonus:</small>
                    <div class="d-flex justify-content-center gap-2 flex-wrap">
                        ${stats.attack > 0 ? `<span class="badge bg-danger"><i class="bi bi-lightning-fill"></i> +${stats.attack} ATK</span>` : ''}
                        ${stats.defense > 0 ? `<span class="badge bg-primary"><i class="bi bi-shield-fill"></i> +${stats.defense} DEF</span>` : ''}
                        ${stats.health > 0 ? `<span class="badge bg-success"><i class="bi bi-heart-fill"></i> +${stats.health} HP</span>` : ''}
                    </div>
                </div>
                <div class="text-center mb-3">
                    <h4 class="text-primary mb-0">${item.cost} pts</h4>
                </div>
                ${isUserLoggedIn ? `
                    <button class="btn btn-primary w-100" onclick="showPurchaseModal(${item.cyberware_id})">
                        Purchase
                    </button>
                ` : `
                    <p class="text-center text-secondary small mb-0">
                        <a href="login.html">Login</a> to purchase items
                    </p>
                `}
            </div>
        </div>
    `;

    return col;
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
// PURCHASE MODAL
//=====================================================================================
function showPurchaseModal(itemId) {
    // Find the item from stored data
    selectedItem = shopItems.find(function (item) {
        return item.cyberware_id === itemId;
    });

    if (!selectedItem) return;

    // Populate modal with item details
    document.getElementById("modalItemImage").src = getCyberwareImage(selectedItem.name);
    document.getElementById("modalItemName").textContent = selectedItem.name;
    document.getElementById("modalItemDescription").textContent = selectedItem.description || 'No description';
    document.getElementById("modalItemCost").textContent = selectedItem.cost + " points";
    document.getElementById("modalUserBalance").textContent = userPoints + " points";

    // Calculate balance after purchase
    const afterBalance = userPoints - selectedItem.cost;
    const afterBalanceElement = document.getElementById("modalAfterBalance");
    afterBalanceElement.textContent = afterBalance + " points";

    // Show warning if insufficient funds
    if (afterBalance < 0) {
        afterBalanceElement.classList.add("text-danger");
        document.getElementById("confirmPurchaseBtn").disabled = true;
    } else {
        afterBalanceElement.classList.remove("text-danger");
        document.getElementById("confirmPurchaseBtn").disabled = false;
    }

    // Show the modal
    const modal = new bootstrap.Modal(document.getElementById('purchaseModal'));
    modal.show();
}

//=====================================================================================
// CONFIRM PURCHASE
//=====================================================================================
function setupEventListeners() {
    const confirmBtn = document.getElementById("confirmPurchaseBtn");

    if (confirmBtn) {
        confirmBtn.addEventListener("click", confirmPurchase);
    }
}

function confirmPurchase() {
    if (!selectedItem) {
        console.error("No item selected");
        return;
    }

    if (!authToken) {
        showAlert("Please login to make purchases", "warning");
        console.error("No auth token found");
        return;
    }

    console.log("Attempting purchase:", selectedItem.name, "for", selectedItem.cost, "points");
    console.log("Current user points:", userPoints);

    const callback = function (responseStatus, responseData) {
        console.log("Purchase response:", responseStatus, responseData);

        // Close modal
        const modalElement = document.getElementById('purchaseModal');
        if (modalElement) {
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
                modal.hide();
            }
        }

        if (responseStatus === 201) {
            showAlert("Purchase successful! Item added to your inventory.", "success");
            // Refresh shop data to update points
            fetchShopData();
            // Update navbar points immediately
            if (responseData.data && responseData.data.remaining_points !== undefined) {
                updateNavbarPoints(responseData.data.remaining_points);
            }
            selectedItem = null;
        } else if (responseStatus === 400) {
            showAlert(responseData.message || "Insufficient points or invalid purchase", "danger");
        } else if (responseStatus === 409) {
            showAlert("You already own this item", "warning");
        } else {
            showAlert(responseData.message || "Purchase failed. Please try again.", "danger");
        }
    };

    const data = { cyberware_id: selectedItem.cyberware_id };

    fetchMethod(
        currentUrl + "/cyberware/purchase",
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
    const grid = document.getElementById("shopGrid");

    if (isLoading) {
        spinner.classList.remove("d-none");
        grid.classList.add("d-none");
    } else {
        spinner.classList.add("d-none");
    }
}

// Show alert message
function showAlert(message, type) {
    const alert = document.getElementById("alertMessage");
    const alertText = document.getElementById("alertText");

    if (!alert || !alertText) return;

    alert.className = "alert alert-" + type;
    alertText.textContent = message;
    alert.classList.remove("d-none");

    setTimeout(function () {
        alert.classList.add("d-none");
    }, 5000);

    window.scrollTo({ top: 0, behavior: 'smooth' });
}
