//////////////////////////////////////////////////////
// BATTLE SERVICE
// Contains all battle simulation and stat calculation logic
//////////////////////////////////////////////////////

//////////////////////////////////////////////////////
// CALCULATE PLAYER STATS
// Calculate total stats from level + equipped cyberware
//////////////////////////////////////////////////////
module.exports.calculatePlayerStats = (user, equippedCyberware) => {
    const baseLevel = user.rank_level || 1;
    const cyberwareList = equippedCyberware || [];

    // Base stats from level
    const baseAttack = baseLevel * 10;
    const baseDefense = baseLevel * 8;
    const baseHealth = 100 + (baseLevel * 20);

    // Cyberware bonuses (each item adds stats based on cost)
    let cyberwareAttack = 0;
    let cyberwareDefense = 0;
    let cyberwareHealth = 0;

    cyberwareList.forEach(item => {
        const bonus = Math.floor(item.cost / 100); // Each 100 points = 1 stat point

        switch (item.category_name) {
            case 'Combat':
                cyberwareAttack += bonus * 2;
                cyberwareDefense += bonus;
                break;
            case 'Defense':
                cyberwareDefense += bonus * 2;
                cyberwareHealth += bonus * 5;
                break;
            case 'Utility':
                cyberwareAttack += bonus;
                cyberwareDefense += bonus;
                cyberwareHealth += bonus * 3;
                break;
            default:
                cyberwareAttack += bonus;
                cyberwareDefense += bonus;
                break;
        }
    });

    return {
        userId: user.id,
        username: user.username,
        level: baseLevel,
        rankName: user.rank_name || 'Newbie',
        totalPoints: user.total_points_earned || 0,
        profile_picture: user.profile_picture || 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/david_1.png',
        attack: baseAttack + cyberwareAttack,
        defense: baseDefense + cyberwareDefense,
        maxHealth: baseHealth + cyberwareHealth,
        health: baseHealth + cyberwareHealth,
        equippedItems: cyberwareList.length,
        cyberware: cyberwareList.map(c => c.cyberware_name)
    };
};

//////////////////////////////////////////////////////
// SIMULATE BATTLE
// Turn-based battle simulation between two players
//////////////////////////////////////////////////////
module.exports.simulateBattle = (player1Stats, player2Stats) => {
    // Clone stats so we don't modify originals
    const p1 = { ...player1Stats, health: player1Stats.maxHealth };
    const p2 = { ...player2Stats, health: player2Stats.maxHealth };

    const battleLog = [];
    const maxTurns = 50; // Prevent infinite loops
    let turn = 1;

    battleLog.push(`Battle Start!`);
    battleLog.push(`${p1.username} (Lv.${p1.level}) vs ${p2.username} (Lv.${p2.level})`);
    battleLog.push(`---`);

    while (p1.health > 0 && p2.health > 0 && turn <= maxTurns) {
        // Player 1's turn
        if (p1.health > 0) {
            const damage = calculateDamage(p1.attack, p2.defense);
            p2.health -= damage;
            battleLog.push({
                turn: turn,
                attacker: p1.username,
                defender: p2.username,
                damage: damage,
                attackerHealth: p1.health,
                defenderHealth: Math.max(0, p2.health)
            });

            if (p2.health <= 0) {
                return {
                    winner: p1,
                    loser: p2,
                    battleLog: battleLog,
                    turns: turn
                };
            }
        }

        // Player 2's turn
        if (p2.health > 0) {
            const damage = calculateDamage(p2.attack, p1.defense);
            p1.health -= damage;
            battleLog.push({
                turn: turn,
                attacker: p2.username,
                defender: p1.username,
                damage: damage,
                attackerHealth: p2.health,
                defenderHealth: Math.max(0, p1.health)
            });

            if (p1.health <= 0) {
                return {
                    winner: p2,
                    loser: p1,
                    battleLog: battleLog,
                    turns: turn
                };
            }
        }

        turn++;
    }

    // If we hit max turns, higher health wins
    const winner = p1.health > p2.health ? p1 : p2;
    const loser = p1.health > p2.health ? p2 : p1;

    return {
        winner: winner,
        loser: loser,
        battleLog: battleLog,
        turns: turn
    };
};

//////////////////////////////////////////////////////
// CALCULATE DAMAGE
// Damage formula: attack - (defense * 0.5) with random variance
//////////////////////////////////////////////////////
function calculateDamage(attack, defense) {
    const baseDamage = Math.max(1, attack - (defense * 0.5));
    const variance = Math.random() * 0.3 + 0.85; // 85% - 115% damage
    return Math.floor(baseDamage * variance);
}

//////////////////////////////////////////////////////
// CALCULATE POINTS AWARDED
// Winner gets points based on level difference
//////////////////////////////////////////////////////
module.exports.calculatePointsAwarded = (winnerLevel, loserLevel) => {
    const basePoints = 50;
    const levelDifference = loserLevel - winnerLevel;

    // More points for beating higher level opponents
    let bonus = 0;
    if (levelDifference > 0) {
        bonus = levelDifference * 10;
    } else if (levelDifference < 0) {
        bonus = Math.max(-30, levelDifference * 5); // Penalty for beating lower level
    }

    return Math.max(10, basePoints + bonus); // Minimum 10 points
};

//////////////////////////////////////////////////////
// FORMAT OPPONENT DATA
// Format opponent list for API response
//////////////////////////////////////////////////////
module.exports.formatOpponents = (users, currentUserId) => {
    return users
        .filter(user => user.id !== currentUserId)
        .map(user => ({
            id: user.id,
            username: user.username,
            level: user.rank_level || 1,
            rank_name: user.rank_name || 'Newbie',
            total_points: user.total_points_earned || 0,
            profile_picture: user.profile_picture || 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/david_1.png'
        }));
};

//////////////////////////////////////////////////////
// FORMAT DUEL HISTORY
// Format duel records for API response
//////////////////////////////////////////////////////
module.exports.formatDuelHistory = (duels, currentUserId) => {
    return duels.map(duel => {
        const isPlayer1 = duel.player1_id === currentUserId;
        const isWinner = duel.winner_id === currentUserId;

        return {
            id: duel.id,
            date: duel.created_at,
            opponent: {
                id: isPlayer1 ? duel.player2_id : duel.player1_id,
                username: isPlayer1 ? duel.player2_username : duel.player1_username,
                profile_picture: isPlayer1 ? duel.player2_picture : duel.player1_picture
            },
            result: isWinner ? 'Victory' : 'Defeat',
            pointsAwarded: isWinner ? duel.points_awarded : 0,
            battleLog: JSON.parse(duel.battle_log)
        };
    });
};
