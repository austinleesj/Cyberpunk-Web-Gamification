const express = require('express');
const router = express.Router();

const controller = require('../controllers/userController');
const streetCredController = require('../controllers/streetCredController');
const achievementController = require('../controllers/achievementController');
const streakController = require('../controllers/streakController');
const cyberwareController = require('../controllers/cyberwareController');
const crewController = require('../controllers/crewController');
const response = require('../middleware/response');
const jwt = require('../middleware/jwtMiddleware');

//////////////////////////////////////////////////////
// CREATE USER
// Public: no authentication needed
//////////////////////////////////////////////////////
router.post('/',
    controller.checkUsernameExists,
    controller.createUser,
    response.withMessage('User created successfully.', 201),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET ALL USERS
// Public: no authentication needed
//////////////////////////////////////////////////////
router.get('/',
    controller.getAllUser,
    response.withMessage('Users successfully retrieved.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET CURRENT USER (Lab 7 Pattern)
// Protected: uses token to get current user data
// Must be placed BEFORE /:id route
//////////////////////////////////////////////////////
router.get('/me',
    jwt.verifyToken,
    controller.readCurrentUser,
    response.withMessage('Current user retrieved.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET CURRENT USER POINTS ONLY
// Protected: lightweight endpoint for navbar points display
// Must be placed BEFORE /:id route
//////////////////////////////////////////////////////
router.get('/me/points',
    jwt.verifyToken,
    controller.getCurrentUserPoints,
    response.withMessage('User points retrieved.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET FULL PROFILE (Lab 7 Pattern - Aggregated)
// Protected: returns all profile data in one call
// Chains multiple controllers to aggregate data
//////////////////////////////////////////////////////
router.get('/me/profile',
    jwt.verifyToken,
    controller.getProfileUser,
    streetCredController.getProfileRank,
    achievementController.getCurrentUserAchievements,
    streakController.getProfileStreak,
    cyberwareController.getUserInventory,
    cyberwareController.getUserEquipped,
    crewController.getProfileCrew,
    response.sendProfileResponse
);

//////////////////////////////////////////////////////
// GET CURRENT USER'S ACHIEVEMENTS
// Protected: uses token to get current user's achievements
//////////////////////////////////////////////////////
router.get('/me/achievements',
    jwt.verifyToken,
    achievementController.getCurrentUserAchievements,
    response.withMessage('User achievements retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET USER BY ID
// Public: no authentication needed
//////////////////////////////////////////////////////
router.get('/:id',
    controller.readUsersById,
    response.withMessage('User successfully retrieved.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET USER'S ACHIEVEMENTS BY ID
// Public: no authentication needed
//////////////////////////////////////////////////////
router.get('/:id/achievements',
    achievementController.getUserAchievements,
    response.withMessage('User achievements retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// MANUALLY TRIGGER ACHIEVEMENT CHECK FOR CURRENT USER
// Protected: uses token
// Useful for retroactively unlocking achievements for existing users
//////////////////////////////////////////////////////
router.post('/me/check-achievements',
    jwt.verifyToken,
    achievementController.checkAndUnlockAchievements,
    response.withMessage('Achievement check completed.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// UPDATING USER BY ID (Question 4)
// Protected: requires login, can only update own profile
//////////////////////////////////////////////////////
router.put('/:id',
    jwt.verifyToken,
    controller.checkUserOwnership,
    controller.checkUsernameForUpdate,
    controller.updateUsersById,
    response.withMessage('User successfully updated.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// REFRESH TOKEN ENDPOINT
// Public: validates refresh token and issues new access token
//////////////////////////////////////////////////////
router.post('/refresh',
    jwt.verifyRefreshToken,
    controller.refreshAccessToken,
    jwt.generateToken,
    response.sendTokenResponse
);

//////////////////////////////////////////////////////
// LOGOUT ENDPOINT
// Protected: deletes refresh token from database
//////////////////////////////////////////////////////
router.post('/logout',
    jwt.verifyToken,
    controller.logout,
    response.sendResponse
);

module.exports = router;
