const pool = require('../services/db');

//////////////////////////////////////////////////////
// GET ALL CYBERWARE FOR SHOP
//////////////////////////////////////////////////////
module.exports.selectAll = (callback) => {
    const SQLSTATMENT = `
        SELECT 
            c.id as cyberware_id,
            c.name,
            c.description,
            c.cost,
            c.rarity,
            c.effect,
            c.category_id,
            cc.category_name
        FROM Cyberware c
        LEFT JOIN CyberwareCategory cc ON c.category_id = cc.id
        ORDER BY c.cost ASC;
    `;

    pool.query(SQLSTATMENT, callback);
}

//////////////////////////////////////////////////////
// GET CYBERWARE BY ID
//////////////////////////////////////////////////////
module.exports.selectById = (data, callback) => {
    const SQLSTATMENT = `
        SELECT 
            c.id as cyberware_id,
            c.name,
            c.description,
            c.cost,
            c.rarity,
            c.effect,
            c.category_id,
            cc.category_name
        FROM Cyberware c
        LEFT JOIN CyberwareCategory cc ON c.category_id = cc.id
        WHERE c.id = ?;
    `;
    const VALUES = [data.cyberware_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET USER INVENTORY
//////////////////////////////////////////////////////
module.exports.selectUserInventory = (data, callback) => {
    const SQLSTATMENT = `
        SELECT 
            uc.id as user_cyberware_id,
            c.id as cyberware_id,
            c.name,
            c.description,
            c.cost,
            c.rarity,
            c.effect,
            cc.category_name,
            uc.purchased_date
        FROM UserCyberware uc
        JOIN Cyberware c ON uc.cyberware_id = c.id
        LEFT JOIN CyberwareCategory cc ON c.category_id = cc.id
        WHERE uc.user_id = ?
        ORDER BY uc.purchased_date DESC;
    `;
    const VALUES = [data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// PURCHASE CYBERWARE
//////////////////////////////////////////////////////
module.exports.insertPurchase = (data, callback) => {
    const SQLSTATMENT = `
        INSERT INTO UserCyberware (user_id, cyberware_id)
        VALUES (?, ?);
    `;
    const VALUES = [data.user_id, data.cyberware_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// LOG TRANSACTION
//////////////////////////////////////////////////////
module.exports.insertTransaction = (data, callback) => {
    const SQLSTATMENT = `
        INSERT INTO Transaction (user_id, cyberware_id, cost, transaction_type)
        VALUES (?, ?, ?, ?);
    `;
    const VALUES = [data.user_id, data.cyberware_id, data.cost, data.transaction_type];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// CHECK IF USER OWNS CYBERWARE
//////////////////////////////////////////////////////
module.exports.checkOwnership = (data, callback) => {
    const SQLSTATMENT = `
        SELECT id FROM UserCyberware
        WHERE user_id = ? AND cyberware_id = ?;
    `;
    const VALUES = [data.user_id, data.cyberware_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET USER EQUIPPED CYBERWARE
//////////////////////////////////////////////////////
module.exports.selectUserEquipped = (data, callback) => {
    const SQLSTATMENT = `
        SELECT 
            uec.id as equipped_id,
            c.id as cyberware_id,
            c.name,
            c.description,
            c.cost,
            c.rarity,
            c.effect,
            cc.category_name,
            uec.equipped_at
        FROM UserEquippedCyberware uec
        JOIN Cyberware c ON uec.cyberware_id = c.id
        LEFT JOIN CyberwareCategory cc ON c.category_id = cc.id
        WHERE uec.user_id = ?;
    `;
    const VALUES = [data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// EQUIP CYBERWARE
//////////////////////////////////////////////////////
module.exports.insertEquipped = (data, callback) => {
    const SQLSTATMENT = `
        INSERT INTO UserEquippedCyberware (user_id, cyberware_id)
        VALUES (?, ?);
    `;
    const VALUES = [data.user_id, data.cyberware_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// UNEQUIP CYBERWARE
//////////////////////////////////////////////////////
module.exports.deleteEquipped = (data, callback) => {
    const SQLSTATMENT = `
        DELETE FROM UserEquippedCyberware
        WHERE user_id = ? AND cyberware_id = ?;
    `;
    const VALUES = [data.user_id, data.cyberware_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// CHECK IF CYBERWARE IS EQUIPPED
//////////////////////////////////////////////////////
module.exports.checkEquipped = (data, callback) => {
    const SQLSTATMENT = `
        SELECT id FROM UserEquippedCyberware
        WHERE user_id = ? AND cyberware_id = ?;
    `;
    const VALUES = [data.user_id, data.cyberware_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// CHECK CATEGORY SLOT
//////////////////////////////////////////////////////
module.exports.checkCategoryEquipped = (data, callback) => {
    const SQLSTATMENT = `
        SELECT uec.id, c.name
        FROM UserEquippedCyberware uec
        JOIN Cyberware c ON uec.cyberware_id = c.id
        WHERE uec.user_id = ? AND c.category_id = ?;
    `;
    const VALUES = [data.user_id, data.category_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}