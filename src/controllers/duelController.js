const duelModel = require("../models/duelModel.js");
const userModel = require("../models/userModel.js");
const battleService = require("../services/battleService.js");

//////////////////////////////////////////////////////
// GET AVAILABLE OPPONENTS
// Returns list of other users with their stats
//////////////////////////////////////////////////////
module.exports.getAvailableOpponents = (req, res, next) => {
    const currentUserId = res.locals.userId;

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getAvailableOpponents:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        const opponents = battleService.formatOpponents(results, currentUserId);
        res.locals.opponents = opponents;
        next();
    };

    duelModel.selectAllUsersWithRank(callback);
};

//////////////////////////////////////////////////////
// MIDDLEWARE: GET USER WITH RANK
//////////////////////////////////////////////////////
module.exports.getUserWithRank = (req, res, next) => {
    const userId = req.params.userId || res.locals.userId;
    const data = { user_id: userId };

    const callback = (error, results, fields) => {
        if (error || !results || results.length === 0) {
            console.error("Error getting user:", error);
            return res.status(404).json({ message: "User not found." });
        }

        res.locals.user = results[0];
        next();
    };

    duelModel.selectUserWithRankById(data, callback);
};

//////////////////////////////////////////////////////
// MIDDLEWARE: GET EQUIPPED CYBERWARE
//////////////////////////////////////////////////////
module.exports.getEquippedCyberware = (req, res, next) => {
    const userId = req.params.userId || res.locals.userId;
    const data = { user_id: userId };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getting cyberware:", error);
            res.locals.equippedCyberware = [];
        } else {
            res.locals.equippedCyberware = results || [];
        }
        next();
    };

    duelModel.selectEquippedCyberware(data, callback);
};

//////////////////////////////////////////////////////
// MIDDLEWARE: CALCULATE PLAYER STATS
//////////////////////////////////////////////////////
module.exports.calculatePlayerStats = (req, res, next) => {
    const user = res.locals.user;
    const equippedCyberware = res.locals.equippedCyberware;

    const stats = battleService.calculatePlayerStats(user, equippedCyberware);
    res.locals.playerStats = stats;
    next();
};

//////////////////////////////////////////////////////
// MIDDLEWARE: GET PLAYER 2 USER WITH RANK
//////////////////////////////////////////////////////
module.exports.getPlayer2WithRank = (req, res, next) => {
    const player2Id = req.body.player2Id;

    if (!player2Id) {
        return res.status(400).json({ message: "Opponent ID is required." });
    }

    const data = { user_id: player2Id };

    const callback = (error, results, fields) => {
        if (error || !results || results.length === 0) {
            console.error("Error getting player2:", error);
            return res.status(404).json({ message: "Opponent not found." });
        }

        res.locals.player2User = results[0];
        next();
    };

    duelModel.selectUserWithRankById(data, callback);
};

//////////////////////////////////////////////////////
// MIDDLEWARE: GET PLAYER 2 CYBERWARE
//////////////////////////////////////////////////////
module.exports.getPlayer2Cyberware = (req, res, next) => {
    const player2Id = req.body.player2Id;
    const data = { user_id: player2Id };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getting player2 cyberware:", error);
            res.locals.player2Cyberware = [];
        } else {
            res.locals.player2Cyberware = results || [];
        }
        next();
    };

    duelModel.selectEquippedCyberware(data, callback);
};

//////////////////////////////////////////////////////
// MIDDLEWARE: CALCULATE PLAYER 2 STATS
//////////////////////////////////////////////////////
module.exports.calculatePlayer2Stats = (req, res, next) => {
    const player2User = res.locals.player2User;
    const player2Cyberware = res.locals.player2Cyberware;

    const stats = battleService.calculatePlayerStats(player2User, player2Cyberware);
    res.locals.player2Stats = stats;
    next();
};

//////////////////////////////////////////////////////
// MIDDLEWARE: SIMULATE BATTLE
//////////////////////////////////////////////////////
module.exports.runBattleSimulation = (req, res, next) => {
    const player1Stats = res.locals.playerStats;
    const player2Stats = res.locals.player2Stats;

    const battleResult = battleService.simulateBattle(player1Stats, player2Stats);

    res.locals.battleResult = {
        player1: player1Stats,
        player2: player2Stats,
        winner: battleResult.winner,
        loser: battleResult.loser,
        battleLog: battleResult.battleLog,
        turns: battleResult.turns
    };

    next();
};

//////////////////////////////////////////////////////
// MIDDLEWARE: CALCULATE POINTS AWARDED
//////////////////////////////////////////////////////
module.exports.calculatePoints = (req, res, next) => {
    const winner = res.locals.battleResult.winner;
    const loser = res.locals.battleResult.loser;

    const pointsAwarded = battleService.calculatePointsAwarded(winner.level, loser.level);
    res.locals.pointsAwarded = pointsAwarded;
    next();
};

//////////////////////////////////////////////////////
// MIDDLEWARE: SAVE DUEL RECORD
//////////////////////////////////////////////////////
module.exports.saveDuel = (req, res, next) => {
    const battleResult = res.locals.battleResult;
    const pointsAwarded = res.locals.pointsAwarded;

    const data = {
        player1_id: battleResult.player1.userId,
        player2_id: battleResult.player2.userId,
        winner_id: battleResult.winner.userId,
        battle_log: JSON.stringify(battleResult.battleLog),
        points_awarded: pointsAwarded
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error saving duel:", error);
            // Don't fail the request if save fails
        } else {
            res.locals.duelId = results.insertId;
        }
        next();
    };

    duelModel.insertDuel(data, callback);
};

//////////////////////////////////////////////////////
// MIDDLEWARE: GET WINNER DATA
//////////////////////////////////////////////////////
module.exports.getWinnerData = (req, res, next) => {
    const winnerId = res.locals.battleResult.winner.userId;
    const data = { user_id: winnerId };

    const callback = (error, results, fields) => {
        if (error || !results || results.length === 0) {
            console.error("Error getting winner data:", error);
            return next();
        }

        res.locals.winnerData = results[0];
        next();
    };

    userModel.selectById(data, callback);
};

//////////////////////////////////////////////////////
// MIDDLEWARE: UPDATE WINNER POINTS
//////////////////////////////////////////////////////
module.exports.updateWinnerPoints = (req, res, next) => {
    const winnerData = res.locals.winnerData;
    const winnerId = res.locals.battleResult.winner.userId;
    const pointsAwarded = res.locals.pointsAwarded;

    if (!winnerData) {
        return next();
    }

    const updateData = {
        username: winnerData.username,
        points: winnerData.points + pointsAwarded,
        user_id: winnerId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error updating winner points:", error);
        }
        next();
    };

    userModel.updateById(updateData, callback);
};

//////////////////////////////////////////////////////
// MIDDLEWARE: UPDATE WINNER TOTAL POINTS
//////////////////////////////////////////////////////
module.exports.updateWinnerTotalPoints = (req, res, next) => {
    const winnerId = res.locals.battleResult.winner.userId;
    const pointsAwarded = res.locals.pointsAwarded;

    const data = {
        points_to_add: pointsAwarded,
        user_id: winnerId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error updating winner total points:", error);
        }
        next();
    };

    userModel.updateTotalPointsEarned(data, callback);
};

//////////////////////////////////////////////////////
// GET DUEL HISTORY BY USER ID
//////////////////////////////////////////////////////
module.exports.getDuelHistory = (req, res, next) => {
    const userId = req.params.userId || res.locals.userId;
    const data = { user_id: userId };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getting duel history:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        const duels = battleService.formatDuelHistory(results, userId);
        res.locals.duels = duels;
        next();
    };

    duelModel.selectDuelsByUserId(data, callback);
};

//////////////////////////////////////////////////////
// GET RECENT DUELS (GLOBAL)
//////////////////////////////////////////////////////
module.exports.getRecentDuels = (req, res, next) => {
    const limit = parseInt(req.query.limit) || 10;
    const data = { limit: limit };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getting recent duels:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.recentDuels = results;
        next();
    };

    duelModel.selectRecentDuels(data, callback);
};
