const express = require('express');
const router = express.Router();

const controller = require('../controllers/streetCredController');
const response = require('../middleware/response');

//////////////////////////////////////////////////////
// GET ALL STREET CRED LEVELS
//////////////////////////////////////////////////////
router.get('/',
    controller.getAllStreetCredLevels,
    response.withMessage('Street Cred levels retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET USER'S CURRENT RANK
//////////////////////////////////////////////////////
router.get('/:userId',
    controller.getUserRank,
    response.withMessage('User rank retrieved successfully.', 200),
    response.sendResponse
);

module.exports = router;
