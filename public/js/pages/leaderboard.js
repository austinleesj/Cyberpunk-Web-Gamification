//=====================================================================================
// LEADERBOARD PAGE
// Displays global rankings
// Shows top users by points, top crews by total points, top users by achievements
//=====================================================================================

document.addEventListener("DOMContentLoaded", function () {
    // Load the default tab (top users)
    loadTopUsers();

    // Setup tab change event listeners
    setupTabListeners();
});

//=====================================================================================
// SETUP TAB LISTENERS
// Load appropriate data when user switches tabs
//=====================================================================================
function setupTabListeners() {
    const usersTab = document.getElementById("users-tab");
    const crewsTab = document.getElementById("crews-tab");
    const achievementsTab = document.getElementById("achievements-tab");

    usersTab.addEventListener("shown.bs.tab", function () {
        loadTopUsers();
    });

    crewsTab.addEventListener("shown.bs.tab", function () {
        loadTopCrews();
    });

    achievementsTab.addEventListener("shown.bs.tab", function () {
        loadTopAchievers();
    });
}

//=====================================================================================
// LOAD TOP USERS BY POINTS
//=====================================================================================
function loadTopUsers() {
    showLoading("users", true);

    const callback = function (responseStatus, responseData) {
        showLoading("users", false);

        if (responseStatus === 200) {
            // Backend sends: { message, data: { leaderboard: [...], total_shown: N } }
            const users = responseData.data.leaderboard;

            if (!users || users.length === 0) {
                showEmpty("users", true);
            } else {
                displayTopUsers(users);
            }
        } else {
            console.error("Failed to fetch top users:", responseStatus, responseData);
            showEmpty("users", true);
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + "/leaderboard/users?limit=10",
        callback,
        "GET",
        data
    );
}

// Display top users in table
function displayTopUsers(users) {
    const tbody = document.getElementById("usersTableBody");
    tbody.innerHTML = "";

    document.getElementById("usersTable").classList.remove("d-none");
    showEmpty("users", false);

    users.forEach(function (user, index) {
        const row = createUserRow(user, index + 1);
        tbody.appendChild(row);
    });
}

// Create a user table row
function createUserRow(user, position) {
    const tr = document.createElement("tr");

    // Neon styling for top 3
    if (position <= 3) {
        tr.style.opacity = "1";
    }

    // Medal icons for top 3
    let rankDisplay = position;
    if (position === 1) {
        rankDisplay = '<span style="font-size: 1.3em;">1st</span>';
    } else if (position === 2) {
        rankDisplay = '<span style="font-size: 1.2em;">2nd</span>';
    } else if (position === 3) {
        rankDisplay = '<span style="font-size: 1.1em;">3rd</span>';
    }

    // Backend field names: username, current_points, user_rank
    tr.innerHTML = `
        <td class="fw-bold">${rankDisplay}</td>
        <td>${user.username}</td>
        <td><strong>${user.current_points}</strong> pts</td>
        <td><span class="badge bg-secondary">${user.user_rank || 'Unranked'}</span></td>
    `;

    return tr;
}

//=====================================================================================
// LOAD TOP CREWS BY TOTAL POINTS
//=====================================================================================
function loadTopCrews() {
    showLoading("crews", true);

    const callback = function (responseStatus, responseData) {
        showLoading("crews", false);

        if (responseStatus === 200) {
            // Backend sends: { message, data: { leaderboard: [...], total_shown: N } }
            const crews = responseData.data.leaderboard;

            if (!crews || crews.length === 0) {
                showEmpty("crews", true);
            } else {
                displayTopCrews(crews);
            }
        } else {
            console.error("Failed to fetch top crews:", responseStatus, responseData);
            showEmpty("crews", true);
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + "/leaderboard/crews?limit=10",
        callback,
        "GET",
        data
    );
}

// Display top crews in table
function displayTopCrews(crews) {
    const tbody = document.getElementById("crewsTableBody");
    tbody.innerHTML = "";

    document.getElementById("crewsTable").classList.remove("d-none");
    showEmpty("crews", false);

    crews.forEach(function (crew, index) {
        const row = createCrewRow(crew, index + 1);
        tbody.appendChild(row);
    });
}

// Create a crew table row
function createCrewRow(crew, position) {
    const tr = document.createElement("tr");

    // Medal icons for top 3
    let rankDisplay = position;
    if (position === 1) {
        rankDisplay = '<span style="font-size: 1.3em;">1st</span>';
    } else if (position === 2) {
        rankDisplay = '<span style="font-size: 1.2em;">2nd</span>';
    } else if (position === 3) {
        rankDisplay = '<span style="font-size: 1.1em;">3rd</span>';
    }

    // Backend field names: crew_name, total_crew_points, member_count
    tr.innerHTML = `
        <td class="fw-bold">${rankDisplay}</td>
        <td>
            <strong>${crew.crew_name}</strong>
        </td>
        <td><strong>${crew.total_crew_points}</strong> pts</td>
        <td>${crew.member_count || 0} members</td>
    `;

    return tr;
}

//=====================================================================================
// LOAD TOP USERS BY ACHIEVEMENTS
//=====================================================================================
function loadTopAchievers() {
    showLoading("achievements", true);

    const callback = function (responseStatus, responseData) {
        showLoading("achievements", false);

        if (responseStatus === 200) {
            // Backend sends: { message, data: { leaderboard: [...], total_shown: N } }
            const achievers = responseData.data.leaderboard;

            if (!achievers || achievers.length === 0) {
                showEmpty("achievements", true);
            } else {
                displayTopAchievers(achievers);
            }
        } else {
            console.error("Failed to fetch top achievers:", responseStatus, responseData);
            showEmpty("achievements", true);
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + "/leaderboard/achievements?limit=10",
        callback,
        "GET",
        data
    );
}

// Display top achievers in table
function displayTopAchievers(achievers) {
    const tbody = document.getElementById("achievementsTableBody");
    tbody.innerHTML = "";

    document.getElementById("achievementsTable").classList.remove("d-none");
    showEmpty("achievements", false);

    achievers.forEach(function (achiever, index) {
        const row = createAchieverRow(achiever, index + 1);
        tbody.appendChild(row);
    });
}

// Create an achiever table row
function createAchieverRow(achiever, position) {
    const tr = document.createElement("tr");

    // Medal icons for top 3
    let rankDisplay = position;
    if (position === 1) {
        rankDisplay = '<span style="font-size: 1.3em;">1st</span>';
    } else if (position === 2) {
        rankDisplay = '<span style="font-size: 1.2em;">2nd</span>';
    } else if (position === 3) {
        rankDisplay = '<span style="font-size: 1.1em;">3rd</span>';
    }

    // Backend field names: username, total_achievements, current_points
    tr.innerHTML = `
        <td class="fw-bold">${rankDisplay}</td>
        <td>${achiever.username}</td>
        <td><strong>${achiever.total_achievements}</strong> achievements</td>
        <td>${achiever.current_points} pts</td>
    `;

    return tr;
}

//=====================================================================================
// UI HELPER FUNCTIONS
//=====================================================================================

// Show or hide loading spinner for a specific tab
function showLoading(tabName, isLoading) {
    const spinner = document.getElementById(tabName + "Loading");
    const table = document.getElementById(tabName + "Table");

    if (isLoading) {
        spinner.classList.remove("d-none");
        table.classList.add("d-none");
    } else {
        spinner.classList.add("d-none");
    }
}

// Show or hide empty state for a specific tab
function showEmpty(tabName, isEmpty) {
    const empty = document.getElementById(tabName + "Empty");

    if (isEmpty) {
        empty.classList.remove("d-none");
    } else {
        empty.classList.add("d-none");
    }
}
