const express = require('express');
const router = express.Router();
const jwt = require('../middleware/jwtMiddleware');
const controller = require('../controllers/crewController');
const achievementController = require('../controllers/achievementController');
const response = require('../middleware/response');

//////////////////////////////////////////////////////
// GET ALL CREWS
//////////////////////////////////////////////////////
router.get('/',
    controller.getAllCrews,
    response.withMessage('Crews retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET CREW BY ID
//////////////////////////////////////////////////////
router.get('/:id',
    controller.getCrewById,
    response.withMessage('Crew retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET CREW MEMBERS
//////////////////////////////////////////////////////
router.get('/:id/members',
    controller.getCrewMembers,
    response.withMessage('Crew members retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// CREATE CREW
//////////////////////////////////////////////////////
router.post('/create',
    jwt.verifyToken,
    controller.checkUserExists,
    controller.checkCrewNameUnique,
    controller.checkUserNotInCrew,
    controller.createCrew,
    controller.addLeaderAsMember,
    achievementController.checkAndUnlockAchievements,
    response.withMessage('Crew created successfully!', 201),
    response.sendResponse
);

//////////////////////////////////////////////////////
// JOIN CREW
//////////////////////////////////////////////////////
router.post('/join',
    jwt.verifyToken,
    controller.checkUserExists,
    controller.checkUserNotInCrew,
    controller.checkCrewExists,
    controller.joinCrew,
    controller.updateCrewTotalPoints,
    achievementController.checkAndUnlockAchievements,
    response.withMessage('Successfully joined the crew!', 201),
    response.sendResponse
);

//////////////////////////////////////////////////////
// LEAVE CREW
//////////////////////////////////////////////////////
router.delete('/leave/:userId/:crewId',
    controller.checkUserInThisCrew,
    controller.leaveCrew
);

//////////////////////////////////////////////////////
// UPDATE CREW
//////////////////////////////////////////////////////
router.put('/:id',
    controller.checkIsCrewLeader,
    controller.updateCrew,
    response.withMessage('Crew updated successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// DELETE CREW
//////////////////////////////////////////////////////
router.delete('/:id',
    controller.checkIsCrewLeader,
    controller.deleteCrew
);

module.exports = router;