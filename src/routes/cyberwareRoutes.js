const express = require('express');
const router = express.Router();

const controller = require('../controllers/cyberwareController');
const achievementController = require('../controllers/achievementController');
const response = require('../middleware/response');
const jwt = require('../middleware/jwtMiddleware');

//////////////////////////////////////////////////////
// GET ALL CYBERWARE (SHOP)
// Public: no authentication needed
//////////////////////////////////////////////////////
router.get('/',
    controller.getAllCyberware,
    response.withMessage('Shop items retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET SHOP DATA AGGREGATED
// Optional auth: returns user points if logged in
//////////////////////////////////////////////////////
router.get('/shop',
    jwt.verifyTokenOptional,
    controller.getShopCyberware,
    controller.getShopUserPoints,
    response.sendShopResponse
);

//////////////////////////////////////////////////////
// GET USER INVENTORY
// Protected: userId from token
//////////////////////////////////////////////////////
router.get('/inventory',
    jwt.verifyToken,
    controller.getUserInventory,
    response.withMessage('Inventory retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET EQUIPPED CYBERWARE
// Protected: userId from token
//////////////////////////////////////////////////////
router.get('/equipped',
    jwt.verifyToken,
    controller.getUserEquipped,
    response.withMessage('Equipped cyberware retrieved successfully.', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// PURCHASE CYBERWARE
// Protected: userId from token
//////////////////////////////////////////////////////
router.post('/purchase',
    jwt.verifyToken,
    controller.checkUserPoints,
    controller.checkCyberwareExists,
    controller.checkNotOwned,
    controller.verifySufficientPoints,
    controller.purchaseCyberware,
    controller.deductPoints,
    controller.logTransaction,
    achievementController.checkAndUnlockAchievements,
    response.withMessage('Cyberware purchased successfully!', 201),
    response.sendResponse
);

//////////////////////////////////////////////////////
// EQUIP CYBERWARE
// Protected: userId from token
//////////////////////////////////////////////////////
router.post('/equip',
    jwt.verifyToken,
    controller.checkCyberwareExists,
    controller.checkOwnershipForEquip,
    controller.checkNotEquipped,
    controller.checkCategorySlot,
    controller.equipCyberware,
    controller.getUserInventoryAfterEquip,
    controller.getUserEquippedAfterEquip,
    response.withMessage('Cyberware equipped successfully!', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// UNEQUIP CYBERWARE
// Protected: userId from token
//////////////////////////////////////////////////////
router.delete('/equip/:cyberwareId',
    jwt.verifyToken,
    controller.unequipCyberware,
    controller.getUserInventoryAfterUnequip,
    controller.getUserEquippedAfterUnequip,
    response.withMessage('Cyberware unequipped successfully', 200),
    response.sendResponse
);

//////////////////////////////////////////////////////
// GET CYBERWARE BY ID
// Public: no authentication needed
// Note: This route is placed last to avoid conflicts with /inventory, /equipped, etc.
//////////////////////////////////////////////////////
router.get('/:id',
    controller.getCyberwareById,
    response.withMessage('Cyberware retrieved successfully.', 200),
    response.sendResponse
);

module.exports = router;
