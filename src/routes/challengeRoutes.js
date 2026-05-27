const express = require('express');
const router = express.Router();

const controller = require('../controllers/challengeController');
const completionController = require('../controllers/completionController');
const achievementController = require('../controllers/achievementController');
const response = require('../middleware/response');
const jwt = require('../middleware/jwtMiddleware');

//////////////////////////////////////////////////////
// CREATE CHALLENGE
// Protected: requires login, userId from token
//////////////////////////////////////////////////////
router.post('/',
    jwt.verifyToken,
    controller.createChallenge,
    response.withMessage('Challenge created successfully.', 201),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET ALL CHALLENGES
// Public: no authentication needed
//////////////////////////////////////////////////////
router.get('/',
    controller.getAllChallenges,
    response.withMessage('Challenges successfully retrieved.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET CHALLENGE DETAIL
// Public with optional auth: returns challenge details
//////////////////////////////////////////////////////
router.get('/:id/detail',
    jwt.verifyTokenOptional,
    controller.getChallengeDetailById,
    response.withMessage('Challenge detail retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// DELETE CHALLENGE BY ID
// Protected: requires login and ownership check
//////////////////////////////////////////////////////
router.delete('/:id',
    jwt.verifyToken,
    controller.checkChallengeOwnership,
    controller.deleteChallengeById
);

//////////////////////////////////////////////////////
// UPDATE CHALLENGE BY ID
// Protected: requires login and ownership check
//////////////////////////////////////////////////////
router.put('/:id',
    jwt.verifyToken,
    controller.checkChallengeOwnership,
    controller.updateChallengeById,
    response.withMessage('Challenge successfully updated.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// CREATE COMPLETION RECORD
// Protected: requires login
//////////////////////////////////////////////////////
router.post('/:id/',
    jwt.verifyToken,
    completionController.checkChallengeExists,
    completionController.checkUserExists,
    completionController.createCompletion,
    completionController.updateUserPoints,
    completionController.updateTotalPointsEarned,
    achievementController.checkAndUnlockAchievements,
    response.withMessage('Completion record created successfully.', 201),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET COMPLETIONS BY CHALLENGE ID
// Public: no authentication needed
//////////////////////////////////////////////////////
router.get('/:id/',
    completionController.getCompletionsByChallengeId,
    response.withMessage('Challenge completions successfully retrieved.', 200),
    response.sendResponse
);

module.exports = router;
