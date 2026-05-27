const express = require('express');
const router = express.Router();

const controller = require('../controllers/achievementController');
const response = require('../middleware/response');

//////////////////////////////////////////////////////
// GET ALL ACHIEVEMENTS
//////////////////////////////////////////////////////
router.get('/',
    controller.getAllAchievements,
    response.withMessage('Achievements retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET ACHIEVEMENT BY ID
//////////////////////////////////////////////////////
router.get('/:id',
    controller.getAchievementById,
    response.withMessage('Achievement retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET USER'S UNLOCKED ACHIEVEMENTS
//////////////////////////////////////////////////////
router.get('/user/:userId',
    controller.getUserAchievements,
    response.withMessage('User achievements retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// UNLOCK ACHIEVEMENT
//////////////////////////////////////////////////////
router.post('/unlock/:userId',
    controller.checkUserExists,
    controller.checkAchievementExists,
    controller.checkNotUnlocked,
    controller.unlockAchievement,
    controller.awardBonusPoints,
    response.withMessage('Achievement unlocked! Bonus points awarded.', 201),
    response.sendResponse
);

module.exports = router;
