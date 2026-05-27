// =====================================================================================
// DUEL ARENA
// Handles PvP battle system with stat-based combat
// =====================================================================================

let currentOpponents = [];
let selectedOpponent = null;
let currentUserStats = null;
let battleInProgress = false;

document.addEventListener("DOMContentLoaded", function () {
    // Check if user is logged in
    if (!isLoggedIn()) {
        window.location.href = "login.html";
        return;
    }

    showLoading(true);
    loadOpponents();
});

// =====================================================================================
// LOAD OPPONENTS
// =====================================================================================
function loadOpponents() {
    const callback = function (responseStatus, responseData) {
        if (responseStatus === 200) {
            currentOpponents = responseData.data.opponents || [];
            displayOpponents(currentOpponents);

            // Also load current user stats using protected endpoint
            loadCurrentUserStats();
        } else {
            console.error("Failed to load opponents:", responseStatus, responseData);
            showDuelAlert("Failed to load opponents", "danger");
            showLoading(false);
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + "/duel/opponents",
        callback,
        "GET",
        data,
        authToken
    );
}

function loadCurrentUserStats() {
    const callback = function (responseStatus, responseData) {
        if (responseStatus === 200) {
            const stats = responseData.data.playerStats;
            currentUserStats = stats;
            showLoading(false);
        } else {
            console.error("Failed to load player stats");
            showLoading(false);
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + "/duel/me/stats",
        callback,
        "GET",
        data,
        authToken
    );
}

// =====================================================================================
// DISPLAY OPPONENTS
// =====================================================================================
function displayOpponents(opponents) {
    const opponentsList = document.getElementById("opponentsList");
    const noOpponents = document.getElementById("noOpponents");

    if (!opponentsList) return;

    if (!opponents || opponents.length === 0) {
        if (noOpponents) noOpponents.classList.remove("d-none");
        opponentsList.innerHTML = "";
        return;
    }

    if (noOpponents) noOpponents.classList.add("d-none");
    opponentsList.innerHTML = "";

    opponents.forEach(function (opponent) {
        const col = document.createElement("div");
        col.className = "col-md-6 col-lg-4 mb-4";

        // Use profile picture from database
        const avatarUrl = opponent.profile_picture || 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/david_1.png';

        col.innerHTML = `
            <div class="card opponent-card h-100" onclick="selectOpponent(${opponent.id})">
                <div class="card-body text-center">
                    <div class="mb-3">
                        <img src="${avatarUrl}" alt="${opponent.username}" style="width: 80px; height: 80px; border-radius: 50%; border: 3px solid var(--bs-primary); object-fit: cover;">
                    </div>
                    <h5 class="card-title">${opponent.username}</h5>
                    <p class="text-muted mb-3">
                        <span class="badge bg-secondary">${opponent.rank_name}</span>
                        <span class="badge bg-info">Level ${opponent.level}</span>
                    </p>
                    <div class="text-start small">
                        <div class="mb-1">
                            <i class="bi bi-star-fill text-warning me-1"></i>
                            ${opponent.total_points} points
                        </div>
                    </div>
                    <button class="btn btn-primary btn-sm mt-3 w-100">
                        <i class="bi bi-crosshair me-1"></i>Challenge
                    </button>
                </div>
            </div>
        `;

        opponentsList.appendChild(col);
    });
}

// =====================================================================================
// SELECT OPPONENT
// =====================================================================================
function selectOpponent(opponentId) {
    selectedOpponent = currentOpponents.find(function (opp) {
        return opp.id === opponentId;
    });

    if (!selectedOpponent) return;

    // Load opponent's full stats
    const callback = function (responseStatus, responseData) {
        if (responseStatus === 200) {
            const opponentStats = responseData.data.playerStats;
            setupBattleArena(currentUserStats, opponentStats);
        } else {
            showDuelAlert("Failed to load opponent stats", "danger");
        }
    };

    const data = null;

    fetchMethod(
        currentUrl + "/duel/stats/" + opponentId,
        callback,
        "GET",
        data
    );
}

// =====================================================================================
// SETUP BATTLE ARENA
// =====================================================================================
function setupBattleArena(player1Stats, player2Stats) {
    // Hide opponent selection, show battle arena
    document.getElementById("opponentSelection").classList.add("d-none");
    document.getElementById("battleArena").classList.remove("d-none");

    // Update player 1 avatar with profile picture
    const player1AvatarImg = document.querySelector("#player1Avatar img");
    if (player1AvatarImg) {
        player1AvatarImg.src = player1Stats.profile_picture || 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/david_1.png';
    }

    // Update player 2 avatar with profile picture
    const player2AvatarImg = document.querySelector("#player2Avatar img");
    if (player2AvatarImg) {
        player2AvatarImg.src = player2Stats.profile_picture || 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/david_1.png';
    }

    // Set player 1 info
    document.getElementById("player1Name").textContent = player1Stats.username;
    document.getElementById("player1Rank").textContent = player1Stats.rankName + " (Level " + player1Stats.level + ")";
    document.getElementById("player1Health").style.width = "100%";
    document.getElementById("player1HealthText").textContent = player1Stats.maxHealth + " / " + player1Stats.maxHealth;

    document.getElementById("player1Stats").innerHTML = `
        <div><span class="stat-badge bg-danger"><i class="bi bi-lightning-fill"></i> ${player1Stats.attack} ATK</span></div>
        <div><span class="stat-badge bg-primary"><i class="bi bi-shield-fill"></i> ${player1Stats.defense} DEF</span></div>
        <div><span class="stat-badge bg-success"><i class="bi bi-heart-fill"></i> ${player1Stats.maxHealth} HP</span></div>
        <div class="mt-2 small text-info"><i class="bi bi-cpu-fill"></i> ${player1Stats.equippedItems} items equipped</div>
    `;

    // Set player 2 info
    document.getElementById("player2Name").textContent = player2Stats.username;
    document.getElementById("player2Rank").textContent = player2Stats.rankName + " (Level " + player2Stats.level + ")";
    document.getElementById("player2Health").style.width = "100%";
    document.getElementById("player2HealthText").textContent = player2Stats.maxHealth + " / " + player2Stats.maxHealth;

    document.getElementById("player2Stats").innerHTML = `
        <div><span class="stat-badge bg-danger"><i class="bi bi-lightning-fill"></i> ${player2Stats.attack} ATK</span></div>
        <div><span class="stat-badge bg-primary"><i class="bi bi-shield-fill"></i> ${player2Stats.defense} DEF</span></div>
        <div><span class="stat-badge bg-success"><i class="bi bi-heart-fill"></i> ${player2Stats.maxHealth} HP</span></div>
        <div class="mt-2 small text-info"><i class="bi bi-cpu-fill"></i> ${player2Stats.equippedItems} items equipped</div>
    `;

    // Store stats for battle
    window.player1Stats = player1Stats;
    window.player2Stats = player2Stats;

    // Initialize health values to prevent NaN
    if (!player1Stats.health) {
        player1Stats.health = player1Stats.maxHealth;
    }
    if (!player2Stats.health) {
        player2Stats.health = player2Stats.maxHealth;
    }

    // Reset UI
    document.getElementById("battleLogSection").classList.add("d-none");
    document.getElementById("battleResult").classList.add("d-none");
    document.getElementById("battleLog").innerHTML = "";
    document.getElementById("startBattleBtn").classList.remove("d-none");
}

// =====================================================================================
// START BATTLE
// =====================================================================================
function startBattle() {
    if (battleInProgress) return;

    battleInProgress = true;
    document.getElementById("startBattleBtn").classList.add("d-none");
    document.getElementById("backToOpponentsBtn").classList.add("d-none");
    document.getElementById("battleLogSection").classList.remove("d-none");

    // Simulate battle on backend - player1Id comes from token
    const callback = function (responseStatus, responseData) {
        if (responseStatus === 200) {
            const battleResult = responseData.data.battleResult;
            animateBattle(battleResult);
        } else {
            showDuelAlert("Battle failed to start", "danger");
            battleInProgress = false;
        }
    };

    const data = {
        player2Id: selectedOpponent.id
    };

    fetchMethod(
        currentUrl + "/duel/battle",
        callback,
        "POST",
        data,
        authToken
    );
}

// =====================================================================================
// ANIMATE BATTLE
// =====================================================================================
function animateBattle(battleResult) {
    const battleLog = battleResult.battleLog;
    let currentTurn = 0;

    const animateTurn = function () {
        if (currentTurn >= battleLog.length) {
            // Battle finished
            setTimeout(function () {
                showBattleResult(battleResult);
            }, 1000);
            return;
        }

        const turn = battleLog[currentTurn];

        // Skip non-object entries (Battle Start messages)
        if (typeof turn !== 'object' || !turn.turn) {
            currentTurn++;
            animateTurn();
            return;
        }
        const isPlayer1Attacking = turn.attacker === window.player1Stats.username;

        // Add attack animation
        const attackerAvatar = isPlayer1Attacking ? document.getElementById("player1Avatar") : document.getElementById("player2Avatar");
        const defenderAvatar = isPlayer1Attacking ? document.getElementById("player2Avatar") : document.getElementById("player1Avatar");

        attackerAvatar.classList.add("attacking");

        // Show lightning effect on attacker
        showLightningEffect(attackerAvatar);

        setTimeout(function () {
            attackerAvatar.classList.remove("attacking");
            defenderAvatar.classList.add("hit");

            // Show explosion on hit
            showExplosionEffect(defenderAvatar);

            // Show damage effect
            showDamageEffect(defenderAvatar, turn.damage);

            setTimeout(function () {
                defenderAvatar.classList.remove("hit");
            }, 500);
        }, 250);

        // Update health bars
        updateHealthBar(isPlayer1Attacking ? 2 : 1, turn.defenderHealth, isPlayer1Attacking ? window.player2Stats.maxHealth : window.player1Stats.maxHealth);

        // Add to battle log
        addBattleLogEntry(turn);

        currentTurn++;
        setTimeout(animateTurn, 1500); // 1.5 seconds per turn
    };

    animateTurn();
}

function updateHealthBar(player, currentHealth, maxHealth) {
    const healthBar = document.getElementById("player" + player + "Health");
    const healthText = document.getElementById("player" + player + "HealthText");

    // Ensure we have valid numbers
    const validCurrentHealth = isNaN(currentHealth) ? maxHealth : currentHealth;
    const validMaxHealth = isNaN(maxHealth) ? 100 : maxHealth;

    const percentage = Math.max(0, (validCurrentHealth / validMaxHealth) * 100);
    healthBar.style.width = percentage + "%";
    healthText.textContent = Math.max(0, Math.round(validCurrentHealth)) + " / " + validMaxHealth;

    // Change color based on health
    healthBar.classList.remove("low", "medium");
    if (percentage < 25) {
        healthBar.classList.add("low");
    } else if (percentage < 50) {
        healthBar.classList.add("medium");
    }
}

function showDamageEffect(targetElement, damage) {
    const effect = document.createElement("div");
    effect.className = "battle-effect text-danger fw-bold";

    // Randomly choose damage effect symbol
    const damageSymbols = ["💥 -", "⚡ -", "🔥 -", "💢 -", "☄️ -"];
    const randomSymbol = damageSymbols[Math.floor(Math.random() * damageSymbols.length)];
    effect.textContent = randomSymbol + damage;

    const rect = targetElement.getBoundingClientRect();
    effect.style.position = "fixed";
    effect.style.left = (rect.left + rect.width / 2 - 30) + "px";
    effect.style.top = rect.top + "px";

    document.body.appendChild(effect);

    setTimeout(function () {
        effect.remove();
    }, 1000);
}

function showExplosionEffect(targetElement) {
    const effect = document.createElement("div");
    effect.className = "explosion-effect";

    // Rotate between different explosion effects
    const explosions = ["💥", "💢", "☄️", "🔥"];
    effect.textContent = explosions[Math.floor(Math.random() * explosions.length)];

    const rect = targetElement.getBoundingClientRect();
    effect.style.position = "fixed";
    effect.style.left = (rect.left + rect.width / 2 - 40) + "px";
    effect.style.top = (rect.top + rect.height / 2 - 40) + "px";

    document.body.appendChild(effect);

    setTimeout(function () {
        effect.remove();
    }, 600);
}

function showLightningEffect(targetElement) {
    const effect = document.createElement("div");
    effect.className = "lightning-effect";
    effect.textContent = "⚡";

    const rect = targetElement.getBoundingClientRect();
    effect.style.position = "fixed";
    effect.style.left = (rect.left + rect.width / 2 - 30) + "px";
    effect.style.top = (rect.top - 20) + "px";

    document.body.appendChild(effect);

    setTimeout(function () {
        effect.remove();
    }, 300);
}

function addBattleLogEntry(turn) {
    const battleLog = document.getElementById("battleLog");
    const entry = document.createElement("div");
    entry.className = "log-entry";

    entry.innerHTML = `
        <strong>Turn ${turn.turn}:</strong> 
        <span class="text-warning">${turn.attacker}</span> attacks 
        <span class="text-info">${turn.defender}</span> for 
        <span class="text-danger fw-bold">${turn.damage} damage</span>
        <div class="small text-muted">
            ${turn.defender}: ${Math.max(0, Math.round(turn.defenderHealth))} HP remaining
        </div>
    `;

    battleLog.appendChild(entry);
    battleLog.scrollTop = battleLog.scrollHeight;
}

// =====================================================================================
// SHOW BATTLE RESULT
// =====================================================================================
function showBattleResult(battleResult) {
    // Check if current user is the winner by comparing with currentUserStats
    const isWinner = battleResult.winner.userId === currentUserStats.userId;

    document.getElementById("battleResult").classList.remove("d-none");

    const resultTitle = document.getElementById("resultTitle");
    const resultMessage = document.getElementById("resultMessage");

    if (isWinner) {
        resultTitle.textContent = "🏆 VICTORY! 🏆";
        resultTitle.className = "display-4 fw-bold mb-3 text-success";
        resultMessage.innerHTML = `
            You defeated <strong>${battleResult.loser.username}</strong> with 
            <strong class="text-success">${Math.max(0, Math.round(battleResult.winner.health))} HP</strong> remaining!
        `;
    } else {
        resultTitle.textContent = "💀 DEFEAT 💀";
        resultTitle.className = "display-4 fw-bold mb-3 text-danger";
        resultMessage.innerHTML = `
            You were defeated by <strong>${battleResult.winner.username}</strong>.<br>
            Train harder and come back stronger!
        `;
    }

    battleInProgress = false;
}

// =====================================================================================
// BACK TO OPPONENTS
// =====================================================================================
function backToOpponents() {
    document.getElementById("battleArena").classList.add("d-none");
    document.getElementById("opponentSelection").classList.remove("d-none");
    selectedOpponent = null;
}

// =====================================================================================
// UI HELPER FUNCTIONS
// =====================================================================================
function showLoading(isLoading) {
    const spinner = document.getElementById("loadingSpinner");
    const content = document.getElementById("duelContent");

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

function showDuelAlert(message, type) {
    const alertEl = document.getElementById("duelAlert");
    const alertText = document.getElementById("duelAlertText");

    if (!alertEl || !alertText) return;

    alertEl.className = "alert alert-" + type;
    alertText.textContent = message;
    alertEl.classList.remove("d-none");

    setTimeout(function () {
        alertEl.classList.add("d-none");
    }, 5000);
}
