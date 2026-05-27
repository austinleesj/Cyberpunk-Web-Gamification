//=====================================================================================
// RANKS PAGE SCRIPT
// Displays all street cred ranks and shows user's current progress
//=====================================================================================

// Get token from localStorage
const token = localStorage.getItem('token');

//=====================================================================================
// FETCH ALL RANKS
//=====================================================================================
function fetchRanks() {
    const callback = function (status, data) {
        if (status === 200) {
            displayRanks(data.data.levels);

            // If user is logged in, fetch their current rank
            if (token) {
                fetchCurrentUserRank();
            }
        } else {
            console.error('Error fetching ranks:', status);
            document.getElementById('ranksContainer').innerHTML = `
                <div class="col-12">
                    <div class="alert alert-danger">
                        Failed to load ranks. Please try again later.
                    </div>
                </div>
            `;
        }
    };

    fetchMethod(currentUrl + '/streetcred', callback, 'GET');
}

//=====================================================================================
// FETCH CURRENT USER'S RANK
//=====================================================================================
function fetchCurrentUserRank() {
    const callback = function (status, data) {
        if (status === 200) {
            displayCurrentRank(data.data);
        } else {
            console.error('Error fetching current user rank:', status);
        }
    };

    // No need to decode token - backend does it  
    fetchMethod(currentUrl + '/streetcred/me', callback, 'GET', null, token);
}

//=====================================================================================
// DISPLAY ALL RANKS
//=====================================================================================
function displayRanks(ranks) {
    const container = document.getElementById('ranksContainer');

    if (!ranks || ranks.length === 0) {
        container.innerHTML = `
            <div class="col-12">
                <div class="alert alert-info">
                    No ranks available.
                </div>
            </div>
        `;
        return;
    }

    // Define rank colors
    const rankStyles = {
        1: { color: '#CD7F32', bgColor: 'rgba(205, 127, 50, 0.1)' }, // Bronze
        2: { color: '#C0C0C0', bgColor: 'rgba(192, 192, 192, 0.1)' }, // Silver
        3: { color: '#FFD700', bgColor: 'rgba(255, 215, 0, 0.1)' }, // Gold
        4: { color: '#E5E4E2', bgColor: 'rgba(229, 228, 226, 0.1)' }, // Platinum
        5: { color: '#B9F2FF', bgColor: 'rgba(185, 242, 255, 0.1)' }, // Diamond
        6: { color: '#FF00FF', bgColor: 'rgba(255, 0, 255, 0.1)' }  // Chrome God
    };

    container.innerHTML = ranks.map((rank, index) => {
        const style = rankStyles[rank.level_id] || { color: '#FFF', bgColor: 'rgba(255, 255, 255, 0.1)' };
        const maxPoints = rank.max_points ? rank.max_points.toLocaleString() : '∞';

        return `
            <div class="col-md-6 col-lg-4">
                <div class="card h-100 neon-border" style="background: linear-gradient(135deg, ${style.bgColor}, rgba(0,0,0,0.3));">
                    <div class="card-body text-center">
                        <h4 class="mb-2 fw-bold" style="color: ${style.color}">${rank.level_name}</h4>
                        <p class="text-light-gray mb-3">${rank.level_description}</p>
                        <div class="rank-requirement">
                            <div class="d-flex justify-content-between align-items-center bg-dark bg-opacity-50 p-3 rounded">
                                <div>
                                    <small class="text-muted d-block">Required Points</small>
                                    <strong class="text-primary">${rank.min_points.toLocaleString()}</strong>
                                </div>
                                <span class="text-muted">→</span>
                                <div>
                                    <small class="text-muted d-block">Max Points</small>
                                    <strong class="text-success">${maxPoints}</strong>
                                </div>
                            </div>
                        </div>
                        ${index === 0 ? `
                            <div class="mt-3">
                                <span class="badge bg-success">
                                    Starting Rank
                                </span>
                            </div>
                        ` : ''}
                        ${rank.level_id === 6 ? `
                            <div class="mt-3">
                                <span class="badge" style="background: linear-gradient(135deg, #FF00FF, #00FFFF);">
                                    Legendary Rank
                                </span>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

//=====================================================================================
// DISPLAY CURRENT USER'S RANK
//=====================================================================================
function displayCurrentRank(data) {
    const section = document.getElementById('currentRankSection');
    section.classList.remove('d-none');

    const rankName = document.getElementById('currentRankName');
    const rankDescription = document.getElementById('currentRankDescription');
    const totalPoints = document.getElementById('currentTotalPoints');
    const progressBar = document.getElementById('rankProgressBar');
    const progressText = document.getElementById('progressText');
    const nextRankText = document.getElementById('nextRankText');

    // Set current rank info
    rankName.textContent = data.rank.level_name;
    rankDescription.textContent = data.rank.level_description;
    totalPoints.textContent = data.total_points_earned.toLocaleString();

    // Calculate progress to next rank
    if (data.rank.max_points) {
        const minPoints = data.rank.min_points;
        const maxPoints = data.rank.max_points;
        const currentPoints = data.total_points_earned;
        const pointsInRank = currentPoints - minPoints;
        const pointsNeeded = maxPoints - minPoints;
        const percentage = Math.min(100, (pointsInRank / pointsNeeded) * 100);

        progressBar.style.width = `${percentage}%`;
        progressText.textContent = `${Math.round(percentage)}%`;

        const pointsToNext = maxPoints - currentPoints;
        if (pointsToNext > 0) {
            nextRankText.textContent = `${pointsToNext.toLocaleString()} points until next rank`;
            nextRankText.classList.remove('text-success');
            nextRankText.classList.add('text-light-gray');
        } else {
            nextRankText.textContent = 'Ready to rank up!';
            nextRankText.classList.remove('text-light-gray');
            nextRankText.classList.add('text-success');
        }
    } else {
        // Max rank reached
        progressBar.style.width = '100%';
        progressBar.classList.remove('bg-primary');
        progressBar.classList.add('bg-success');
        progressText.textContent = 'MAX RANK';
        nextRankText.textContent = 'You have reached the highest rank in Night City!';
        nextRankText.classList.remove('text-light-gray');
        nextRankText.classList.add('text-success');
    }
}

//=====================================================================================
// INITIALIZE PAGE
//=====================================================================================
document.addEventListener('DOMContentLoaded', () => {
    fetchRanks();
});
