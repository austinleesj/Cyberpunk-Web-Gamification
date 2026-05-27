//=====================================================================================
// CREWS PAGE
// Handles crew viewing, joining, leaving, and member leaderboards
// Backend extracts userId from JWT token for authentication
//=====================================================================================

document.addEventListener("DOMContentLoaded", function () {
    // Show create button if logged in
    if (isLoggedIn()) {
        document.getElementById("createCrewBtn").classList.remove("d-none");
    }

    // Show loading spinner
    showLoading(true);

    // Fetch all crews
    fetchCrews();

    // Setup event listeners
    setupEventListeners();
});

//=====================================================================================
// FETCH CREWS
//=====================================================================================
function fetchCrews() {
    const callback = function (responseStatus, responseData) {
        if (responseStatus === 200) {
            displayCrews(responseData.data.crews);
            showLoading(false);
        } else {
            console.error("Failed to fetch crews:", responseStatus, responseData);
            showCrewAlert("Failed to load crews", "danger");
            showLoading(false);
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + "/crews",
        callback,
        "GET",
        data
    );
}

//=====================================================================================
// DISPLAY CREWS
//=====================================================================================
function displayCrews(crews) {
    const crewsList = document.getElementById("crewsList");
    const noCrews = document.getElementById("noCrews");

    if (!crewsList) return;

    if (!crews || crews.length === 0) {
        if (noCrews) noCrews.classList.remove("d-none");
        crewsList.innerHTML = "";
    } else {
        if (noCrews) noCrews.classList.add("d-none");
        crewsList.innerHTML = "";

        crews.forEach(function (crew) {
            const crewCard = createCrewCard(crew);
            crewsList.appendChild(crewCard);
        });
    }
}

// Create a crew card element
function createCrewCard(crew) {
    const col = document.createElement("div");
    col.className = "col-md-6 col-lg-4 mb-4";

    const memberCount = crew.member_count || 0;
    const totalPoints = crew.total_crew_points || 0;

    col.innerHTML = `
        <div class="card h-100 challenge-card">
            <div class="card-body">
                <h5 class="card-title text-center">${crew.crew_name}</h5>
                <p class="card-text text-secondary text-center small">
                    ${crew.crew_description || 'No description'}
                </p>
                <div class="text-center mb-3">
                    <span class="badge bg-primary me-2">
                        <i class="bi bi-people-fill me-1"></i>${memberCount} members
                    </span>
                    <span class="badge bg-success">
                        <i class="bi bi-trophy-fill me-1"></i>${totalPoints} pts
                    </span>
                </div>
                <div class="text-center mb-2">
                    <small class="text-muted">Leader: ${crew.leader_name || 'Unknown'}</small>
                </div>
                <div class="d-grid gap-2">
                    <button class="btn btn-outline-primary" onclick="viewCrewDetails(${crew.crew_id})">
                        <i class="bi bi-info-circle me-2"></i>View Details
                    </button>
                    ${isLoggedIn() ? `
                        <button class="btn btn-primary" onclick="joinCrew(${crew.crew_id})">
                            <i class="bi bi-person-plus me-2"></i>Join Crew
                        </button>
                    ` : `
                        <p class="text-center text-secondary small mb-0 mt-2">
                            <a href="login.html">Login</a> to join crews
                        </p>
                    `}
                </div>
            </div>
        </div>
    `;

    return col;
}

//=====================================================================================
// CREATE CREW
//=====================================================================================
function setupEventListeners() {
    const createBtn = document.getElementById("createCrewBtn");
    const submitBtn = document.getElementById("submitCrewBtn");

    if (createBtn) {
        createBtn.addEventListener("click", openCreateModal);
    }

    if (submitBtn) {
        submitBtn.addEventListener("click", createCrew);
    }
}

function openCreateModal() {
    const modal = new bootstrap.Modal(document.getElementById("createCrewModal"));
    document.getElementById("createCrewForm").reset();
    document.getElementById("modalAlert").classList.add("d-none");
    modal.show();
}

function createCrew() {
    if (!authToken) {
        showCrewAlert("Please login to create a crew", "warning");
        return;
    }

    const crewName = document.getElementById("crewName").value.trim();
    const crewDescription = document.getElementById("crewDescription").value.trim();

    // Validation
    if (!crewName) {
        showModalAlert("Please enter a crew name", "danger");
        return;
    }

    if (!crewDescription) {
        showModalAlert("Please enter a description", "danger");
        return;
    }

    if (crewName.length < 3) {
        showModalAlert("Crew name must be at least 3 characters", "danger");
        return;
    }

    const callback = function (responseStatus, responseData) {
        if (responseStatus === 201) {
            const modal = bootstrap.Modal.getInstance(document.getElementById("createCrewModal"));
            modal.hide();
            showCrewAlert("Crew created successfully!", "success");
            fetchCrews(); // Refresh list
        } else if (responseStatus === 409) {
            showModalAlert(responseData.message || "Crew name already exists", "danger");
        } else if (responseStatus === 400) {
            showModalAlert(responseData.message || "Invalid input. Please check your data.", "danger");
        } else if (responseStatus === 404) {
            showModalAlert(responseData.message || "User not found", "danger");
        } else {
            showModalAlert(responseData.message || "Failed to create crew. Please try again.", "danger");
        }
    };

    const data = {
        crew_name: crewName,
        crew_description: crewDescription
    };

    fetchMethod(
        currentUrl + "/crews/create",
        callback,
        "POST",
        data,
        authToken
    );
}

//=====================================================================================
// JOIN CREW
//=====================================================================================
function joinCrew(crewId) {
    if (!authToken) {
        showCrewAlert("Please login to join a crew", "warning");
        return;
    }

    const confirmJoin = confirm("Do you want to join this crew?");
    if (!confirmJoin) return;

    const callback = function (responseStatus, responseData) {
        if (responseStatus === 201) {
            showCrewAlert("Successfully joined the crew!", "success");
            fetchCrews(); // Refresh list
        } else if (responseStatus === 409) {
            showCrewAlert(responseData.message || "You are already in a crew", "warning");
        } else if (responseStatus === 404) {
            showCrewAlert(responseData.message || "Crew or user not found", "danger");
        } else if (responseStatus === 400) {
            showCrewAlert(responseData.message || "Invalid request", "danger");
        } else {
            showCrewAlert(responseData.message || "Failed to join crew. Please try again.", "danger");
        }
    };

    const data = {
        crew_id: crewId
    };

    fetchMethod(
        currentUrl + "/crews/join",
        callback,
        "POST",
        data,
        authToken
    );
}

//=====================================================================================
// VIEW CREW DETAILS
//=====================================================================================
function viewCrewDetails(crewId) {
    showLoading(true);

    const callback = function (responseStatus, responseData) {
        if (responseStatus === 200) {
            const crew = responseData.data;
            loadCrewMembers(crewId, crew);
        } else {
            showCrewAlert("Failed to load crew details", "danger");
            showLoading(false);
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + "/crews/" + crewId,
        callback,
        "GET",
        data
    );
}

function loadCrewMembers(crewId, crew) {
    const callback = function (responseStatus, responseData) {
        showLoading(false);

        if (responseStatus === 200) {
            openDetailsModal(crew, responseData.data.members);
        } else {
            openDetailsModal(crew, []);
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + "/crews/" + crewId + "/members",
        callback,
        "GET",
        data
    );
}

function openDetailsModal(crew, members) {
    const modal = new bootstrap.Modal(document.getElementById("crewDetailsModal"));
    const title = document.getElementById("crewDetailsTitle");
    const body = document.getElementById("crewDetailsBody");

    title.textContent = crew.crew_name;

    let membersHtml = '<p class="text-muted">No members yet.</p>';

    if (members && members.length > 0) {
        membersHtml = '<div class="list-group">';
        members.forEach(function (member) {
            const roleClass = member.role === 'Leader' ? 'text-warning' : 'text-secondary';
            membersHtml += `
                <div class="list-group-item d-flex justify-content-between align-items-center">
                    <div>
                        <strong>${member.username}</strong>
                        <span class="badge bg-secondary ms-2">${member.role}</span>
                    </div>
                    <span class="${roleClass}">
                        <i class="bi bi-star-fill me-1"></i>${member.points_contributed || 0} pts
                    </span>
                </div>
            `;
        });
        membersHtml += '</div>';
    }

    body.innerHTML = `
        <div class="row mb-3">
            <div class="col-md-6">
                <p><strong>Leader:</strong> ${crew.leader_name || 'Unknown'}</p>
                <p><strong>Total Points:</strong> <span class="badge bg-success">${crew.total_crew_points || 0}</span></p>
            </div>
            <div class="col-md-6">
                <p><strong>Members:</strong> ${members ? members.length : 0}</p>
                <p><strong>Created:</strong> ${formatDate(crew.created_at)}</p>
            </div>
        </div>
        <div class="mb-3">
            <h6>Description:</h6>
            <p class="text-secondary">${crew.crew_description || 'No description'}</p>
        </div>
        <div>
            <h6>Members:</h6>
            ${membersHtml}
        </div>
    `;

    modal.show();
}

//=====================================================================================

// UI HELPER FUNCTIONS
//=====================================================================================

// Show or hide loading spinner
function showLoading(isLoading) {
    const spinner = document.getElementById("loadingSpinner");
    const content = document.getElementById("crewsContent");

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

// Show alert on crews page
function showCrewAlert(message, type) {
    const alertEl = document.getElementById("crewAlert");
    const alertText = document.getElementById("crewAlertText");

    if (!alertEl || !alertText) return;

    alertEl.className = "alert alert-" + type;
    alertText.textContent = message;
    alertEl.classList.remove("d-none");

    setTimeout(function () {
        alertEl.classList.add("d-none");
    }, 5000);

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Show alert in modal
function showModalAlert(message, type) {
    const alertEl = document.getElementById("modalAlert");
    const alertText = document.getElementById("modalAlertText");

    if (!alertEl || !alertText) return;

    alertEl.className = "alert alert-" + type;
    alertText.textContent = message;
    alertEl.classList.remove("d-none");

    setTimeout(function () {
        alertEl.classList.add("d-none");
    }, 3000);
}
