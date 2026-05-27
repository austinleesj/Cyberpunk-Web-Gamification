const model = require("../models/cyberwareModel.js");
const userModel = require("../models/userModel.js");

//////////////////////////////////////////////////////
// GET ALL CYBERWARE (SHOP)
//////////////////////////////////////////////////////
module.exports.getAllCyberware = (req, res, next) => {
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getAllCyberware:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.cyberware = results;
        next();
    }

    model.selectAll(callback);
}

//////////////////////////////////////////////////////
// GET CYBERWARE BY ID
//////////////////////////////////////////////////////
module.exports.getCyberwareById = (req, res, next) => {
    const data = {
        cyberware_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getCyberwareById:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Cyberware not found." });
        }

        res.locals.cyberware_id = results[0].cyberware_id;
        res.locals.name = results[0].name;
        res.locals.description = results[0].description;
        res.locals.cost = results[0].cost;
        res.locals.rarity = results[0].rarity;
        res.locals.effect = results[0].effect;
        res.locals.category_name = results[0].category_name;
        next();
    }

    model.selectById(data, callback);
}

//////////////////////////////////////////////////////
// GET USER INVENTORY
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.getUserInventory = (req, res, next) => {
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const data = {
        user_id: userId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getUserInventory:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.inventory = results;
        next();
    }

    model.selectUserInventory(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK USER HAS ENOUGH POINTS
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.checkUserPoints = (req, res, next) => {
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const data = {
        user_id: userId
    };

    const callback = (error, userResults, fields) => {
        if (error) {
            console.error("Error checking user:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (userResults.length === 0) {
            return res.status(404).json({ message: "User not found." });
        }

        // Store user data for later use
        res.locals.userData = userResults[0];
        next();
    }

    userModel.selectById(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK CYBERWARE EXISTS
//////////////////////////////////////////////////////
module.exports.checkCyberwareExists = (req, res, next) => {
    const data = {
        cyberware_id: req.body.cyberware_id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking cyberware:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Cyberware not found." });
        }

        // Store cyberware data
        res.locals.cyberwareData = results[0];
        next();
    }

    model.selectById(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK NOT ALREADY OWNED
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.checkNotOwned = (req, res, next) => {
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const data = {
        user_id: userId,
        cyberware_id: req.body.cyberware_id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking ownership:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length > 0) {
            return res.status(409).json({ message: "You already own this cyberware." });
        }

        next();
    }

    model.checkOwnership(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: VERIFY SUFFICIENT POINTS
//////////////////////////////////////////////////////
module.exports.verifySufficientPoints = (req, res, next) => {
    const userPoints = res.locals.userData.points;
    const itemCost = res.locals.cyberwareData.cost;

    if (userPoints < itemCost) {
        return res.status(400).json({
            message: "Insufficient eddies. You need " + itemCost + " but only have " + userPoints + "."
        });
    }

    next();
}

//////////////////////////////////////////////////////
// PURCHASE CYBERWARE
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.purchaseCyberware = (req, res, next) => {
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const data = {
        user_id: userId,
        cyberware_id: req.body.cyberware_id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error purchaseCyberware:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.purchase_id = results.insertId;
        next();
    }

    model.insertPurchase(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: DEDUCT POINTS
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.deductPoints = (req, res, next) => {
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const currentPoints = res.locals.userData.points;
    const itemCost = res.locals.cyberwareData.cost;
    const newPoints = currentPoints - itemCost;

    const updateData = {
        username: res.locals.userData.username,
        points: newPoints,
        user_id: userId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error deducting points:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        // Store new points for response
        res.locals.newPoints = newPoints;
        res.locals.itemCost = itemCost;
        next();
    }

    userModel.updateById(updateData, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: LOG TRANSACTION
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.logTransaction = (req, res, next) => {
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const data = {
        user_id: userId,
        cyberware_id: req.body.cyberware_id,
        cost: res.locals.cyberwareData.cost,
        transaction_type: 'PURCHASE'
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error logging transaction:", error);
            // Don't fail the purchase if logging fails
        }

        // Prepare response
        res.locals.user_id = userId;
        res.locals.cyberware_id = res.locals.cyberwareData.cyberware_id;
        res.locals.name = res.locals.cyberwareData.name;
        res.locals.cost = res.locals.cyberwareData.cost;
        res.locals.remaining_points = res.locals.userData.points - res.locals.cyberwareData.cost;
        next();
    }

    model.insertTransaction(data, callback);
}

//////////////////////////////////////////////////////
// GET USER EQUIPPED CYBERWARE
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.getUserEquipped = (req, res, next) => {
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const data = {
        user_id: userId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getUserEquipped:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.equipped = results;
        next();
    }

    model.selectUserEquipped(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK OWNERSHIP FOR EQUIP
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.checkOwnershipForEquip = (req, res, next) => {
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const data = {
        user_id: userId,
        cyberware_id: req.body.cyberware_id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking ownership:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "You don't own this cyberware." });
        }

        next();
    }

    model.checkOwnership(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK NOT ALREADY EQUIPPED
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.checkNotEquipped = (req, res, next) => {
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const data = {
        user_id: userId,
        cyberware_id: req.body.cyberware_id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking equipped:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length > 0) {
            return res.status(409).json({ message: "This cyberware is already equipped." });
        }

        next();
    }

    model.checkEquipped(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK CATEGORY SLOT AVAILABLE
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.checkCategorySlot = (req, res, next) => {
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const categoryId = res.locals.cyberwareData.category_id;

    if (!categoryId) {
        // No category restriction
        return next();
    }

    const data = {
        user_id: userId,
        category_id: categoryId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking category slot:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length > 0) {
            return res.status(409).json({
                message: "You already have cyberware equipped in this slot: " + results[0].name
            });
        }

        next();
    }

    model.checkCategoryEquipped(data, callback);
}

//////////////////////////////////////////////////////
// EQUIP CYBERWARE
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.equipCyberware = (req, res, next) => {
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const data = {
        user_id: userId,
        cyberware_id: req.body.cyberware_id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error equipCyberware:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.user_id = userId;
        res.locals.cyberware_id = res.locals.cyberwareData.cyberware_id;
        res.locals.name = res.locals.cyberwareData.name;
        next();
    }

    model.insertEquipped(data, callback);
}

//////////////////////////////////////////////////////
// GET USER INVENTORY AFTER EQUIP
// Fetches updated inventory list after equipping
//////////////////////////////////////////////////////
module.exports.getUserInventoryAfterEquip = (req, res, next) => {
    const userId = res.locals.userId;

    const callback = (error, results) => {
        if (error) {
            console.error("Error getting inventory:", error);
            res.locals.inventory = [];
            return next();
        }

        res.locals.inventory = results;
        next();
    };

    model.selectUserInventory({ user_id: userId }, callback);
}

//////////////////////////////////////////////////////
// GET USER EQUIPPED AFTER EQUIP
// Fetches updated equipped list after equipping
//////////////////////////////////////////////////////
module.exports.getUserEquippedAfterEquip = (req, res, next) => {
    const userId = res.locals.userId;

    const callback = (error, results) => {
        if (error) {
            console.error("Error getting equipped:", error);
            res.locals.equipped = [];
            return next();
        }

        res.locals.equipped = results;
        next();
    };

    model.selectUserEquipped({ user_id: userId }, callback);
}

//////////////////////////////////////////////////////
// UNEQUIP CYBERWARE
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.unequipCyberware = (req, res, next) => {
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const data = {
        user_id: userId,
        cyberware_id: req.params.cyberwareId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error unequipCyberware:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({ message: "Cyberware is not equipped." });
        }

        next();
    };

    model.deleteEquipped(data, callback);
}

//////////////////////////////////////////////////////
// GET USER INVENTORY AFTER UNEQUIP
// Fetches updated inventory list
//////////////////////////////////////////////////////
module.exports.getUserInventoryAfterUnequip = (req, res, next) => {
    const userId = res.locals.userId;

    const callback = (error, results) => {
        if (error) {
            console.error("Error getting inventory:", error);
            res.locals.inventory = [];
            return next();
        }

        res.locals.inventory = results;
        next();
    };

    model.selectUserInventory({ user_id: userId }, callback);
}

//////////////////////////////////////////////////////
// GET USER EQUIPPED AFTER UNEQUIP
// Fetches updated equipped list
//////////////////////////////////////////////////////
module.exports.getUserEquippedAfterUnequip = (req, res, next) => {
    const userId = res.locals.userId;

    const callback = (error, results) => {
        if (error) {
            console.error("Error getting equipped:", error);
            res.locals.equipped = [];
            return next();
        }

        res.locals.equipped = results;
        next();
    };

    model.selectUserEquipped({ user_id: userId }, callback);
}

//////////////////////////////////////////////////////
// GET SHOP DATA (for /cyberware/shop chain)
// Saves all cyberware items to res.locals.cyberware
//////////////////////////////////////////////////////
module.exports.getShopCyberware = (req, res, next) => {
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getShopCyberware:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.cyberware = results;
        next();
    }

    model.selectAll(callback);
}

//////////////////////////////////////////////////////
// GET SHOP USER POINTS (for /cyberware/shop chain)
// Saves user points to res.locals.userPoints if authenticated
//////////////////////////////////////////////////////
module.exports.getShopUserPoints = (req, res, next) => {
    // Check if user is authenticated (userId set by optional token verification)
    if (!res.locals.userId) {
        res.locals.userPoints = null;
        return next();
    }

    const data = {
        user_id: res.locals.userId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getShopUserPoints:", error);
            res.locals.userPoints = null;
            return next();
        }

        if (results.length === 0) {
            res.locals.userPoints = null;
        } else {
            res.locals.userPoints = {
                points: results[0].points,
                username: results[0].username
            };
        }

        next();
    }

    userModel.selectById(data, callback);
}
