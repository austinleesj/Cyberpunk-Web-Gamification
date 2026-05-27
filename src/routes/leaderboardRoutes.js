const express = require('express');
const router = express.Router();

const controller = require('../controllers/leaderboardController');
const response = require('../middleware/response');

//////////////////////////////////////////////////////
// GET TOP USERS LEADERBOARD
//////////////////////////////////////////////////////
router.get('/users',
    controller.getTopUsers,
    response.withMessage('User leaderboard retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET TOP CREWS LEADERBOARD
//////////////////////////////////////////////////////
router.get('/crews',
    controller.getTopCrews,
    response.withMessage('Crew leaderboard retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET TOP USERS BY ACHIEVEMENTS
//////////////////////////////////////////////////////
router.get('/achievements',
    controller.getTopByAchievements,
    response.withMessage('Achievement leaderboard retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET USER'S LEADERBOARD POSITION
//////////////////////////////////////////////////////
router.get('/users/position/:userId',
    controller.getUserPosition,
    response.withMessage('User position retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET CREW'S LEADERBOARD POSITION
//////////////////////////////////////////////////////
router.get('/crews/position/:crewId',
    controller.getCrewPosition,
    response.withMessage('Crew position retrieved successfully.', 200),
    response.sendResponse
);

module.exports = router;