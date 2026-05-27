const express = require('express');
const router = express.Router();

const controller = require('../controllers/duelController');
const jwt = require('../middleware/jwtMiddleware');
const response = require('../middleware/response');

//////////////////////////////////////////////////////
// GET AVAILABLE OPPONENTS
// Protected: requires login
//////////////////////////////////////////////////////
router.get('/opponents',
    jwt.verifyToken,
    controller.getAvailableOpponents,
    response.withMessage('Opponents retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET CURRENT USER'S STATS
// Protected: uses token to get current user's combat stats
//////////////////////////////////////////////////////
router.get('/me/stats',
    jwt.verifyToken,
    controller.getUserWithRank,
    controller.getEquippedCyberware,
    controller.calculatePlayerStats,
    response.withMessage('Player stats retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET PLAYER STATS BY ID
// Public: anyone can view stats
//////////////////////////////////////////////////////
router.get('/stats/:userId',
    controller.getUserWithRank,
    controller.getEquippedCyberware,
    controller.calculatePlayerStats,
    response.withMessage('Player stats retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// SIMULATE BATTLE
// Protected: requires login, uses player1Id from token
//////////////////////////////////////////////////////
router.post('/battle',
    jwt.verifyToken,
    controller.getUserWithRank,
    controller.getEquippedCyberware,
    controller.calculatePlayerStats,
    controller.getPlayer2WithRank,
    controller.getPlayer2Cyberware,
    controller.calculatePlayer2Stats,
    controller.runBattleSimulation,
    controller.calculatePoints,
    controller.saveDuel,
    controller.getWinnerData,
    controller.updateWinnerPoints,
    controller.updateWinnerTotalPoints,
    response.withMessage('Battle completed successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET DUEL HISTORY FOR CURRENT USER
// Protected: requires login
//////////////////////////////////////////////////////
router.get('/history',
    jwt.verifyToken,
    controller.getDuelHistory,
    response.withMessage('Duel history retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET RECENT GLOBAL DUELS
// Public: anyone can view recent duels
//////////////////////////////////////////////////////
router.get('/recent',
    controller.getRecentDuels,
    response.withMessage('Recent duels retrieved successfully.', 200),
    response.sendResponse
);

module.exports = router;
