//=====================================================================================
// UI UTILITIES
// Common UI functions for alerts, loading spinners, and data formatting
//=====================================================================================

/**
 * Formats a date for display
 * @param {string} dateString - ISO date string
 * @returns {string} - Formatted date string
 */
function formatDate(dateString) {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

/**
 * Shows an alert message on the page
 * Flexible function that works with different page structures
 * @param {string} message - The message to display
 * @param {string} type - Alert type: 'success', 'danger', 'warning', 'info'
 * @param {string} containerId - Optional custom container ID (defaults to common IDs)
 */
function showAlert(message, type, containerId) {
    // Try different common alert container IDs if not specified
    const possibleIds = containerId ? [containerId] : [
        'alertMessage',
        'alert',
        'pageAlert',
        'achievementsAlert',
        'crewAlert',
        'shopAlert'
    ];

    let alertEl = null;
    let alertText = null;

    // Find the first existing alert container
    for (const id of possibleIds) {
        alertEl = document.getElementById(id);
        if (alertEl) {
            // Try to find text span inside
            alertText = alertEl.querySelector('span') ||
                document.getElementById(id + 'Text') ||
                document.getElementById('alertText');
            break;
        }
    }

    if (!alertEl) return;

    // Set alert class and message
    alertEl.className = 'alert alert-' + type;
    alertEl.classList.remove('d-none');

    if (alertText) {
        alertText.textContent = message;
    } else {
        alertEl.textContent = message;
    }

    // Auto-hide after 5 seconds
    setTimeout(function () {
        alertEl.classList.add('d-none');
    }, 5000);

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Shows or hides a loading spinner
 * @param {boolean} isLoading - True to show spinner, false to hide
 * @param {string} spinnerId - Optional custom spinner ID
 * @param {string} contentId - Optional custom content ID
 */
function showLoading(isLoading, spinnerId, contentId) {
    const spinnerIds = spinnerId ? [spinnerId] : ['loadingSpinner', 'loading'];
    const contentIds = contentId ? [contentId] : [
        'challengesGrid',
        'achievementsContent',
        'crewsGrid',
        'shopGrid',
        'leaderboardContent'
    ];

    // Handle spinner
    for (const id of spinnerIds) {
        const spinner = document.getElementById(id);
        if (spinner) {
            if (isLoading) {
                spinner.classList.remove('d-none');
            } else {
                spinner.classList.add('d-none');
            }
            break;
        }
    }

    // Handle content
    if (!isLoading) {
        for (const id of contentIds) {
            const content = document.getElementById(id);
            if (content) {
                content.classList.remove('d-none');
            }
        }
    }
}

/**
 * Gets the color for a rarity level
 * @param {string} rarity - The rarity name (Common, Uncommon, Rare, Epic, Legendary)
 * @returns {string} - The hex color code
 */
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

/**
 * Gets difficulty badge info
 * @param {number} difficultyId - The difficulty ID (1-4)
 * @returns {object} - Object with text and class properties
 */
function getDifficultyInfo(difficultyId) {
    const difficulties = {
        1: { text: "Easy", class: "bg-success" },
        2: { text: "Medium", class: "bg-warning" },
        3: { text: "Hard", class: "bg-danger" },
        4: { text: "Extreme", class: "bg-dark" }
    };
    return difficulties[difficultyId] || { text: "Unknown", class: "bg-secondary" };
}

/**
 * Generates a star rating display string
 * @param {number} rating - The rating value (1-5)
 * @returns {string} - Stars string (e.g., "★★★☆☆")
 */
function generateStarDisplay(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        stars += i <= rating ? '★' : '☆';
    }
    return stars;
}

/**
 * Gets cyberware category image URL from GitHub
 * @param {string} categoryName - The category name (Optics, Arms, Legs, Neural, Dermal)
 * @returns {string} - The image URL
 */
function getCategoryImage(categoryName) {
    const images = {
        'Optics': 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/optics.jpg',
        'Arms': 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/arms.jpg',
        'Legs': 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/legs.jpg',
        'Neural': 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/neural.jpg',
        'Dermal': 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/dermal.jpg'
    };
    return images[categoryName] || 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/optics.jpg';
}

/**
 * Calculates total stats from cyberware items
 * @param {Array} items - Array of cyberware items with stat_bonus
 * @returns {number} - Total stat bonus
 */
function calculateTotalStats(items) {
    if (!items || items.length === 0) return 0;
    return items.reduce(function (total, item) {
        return total + (item.stat_bonus || 0);
    }, 0);
}
