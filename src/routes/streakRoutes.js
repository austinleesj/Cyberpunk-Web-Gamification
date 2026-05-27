const express = require('express');
const router = express.Router();

const controller = require('../controllers/streakController');
const response = require('../middleware/response');

//////////////////////////////////////////////////////
// GET USER STREAK
//////////////////////////////////////////////////////
router.get('/:userId',
    controller.getUserStreak,
    response.withMessage('Streak retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// UPDATE STREAK
//////////////////////////////////////////////////////
router.post('/update/:userId',
    controller.checkUserExists,
    controller.checkStreakExists,
    controller.updateStreak,
    response.withMessage('Streak updated successfully!', 200),
    response.sendResponse
);

module.exports = router;
