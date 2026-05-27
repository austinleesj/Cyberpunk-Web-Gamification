const pool = require('../services/db');

//////////////////////////////////////////////////////
// CHECK USERNAME OR EMAIL EXISTS
//////////////////////////////////////////////////////
module.exports.checkUsernameOrEmailExist = (data, callback) => {
    const SQLSTATMENT = `
        SELECT id FROM User
        WHERE username = ? OR email = ?;
    `;
    const VALUES = [data.username, data.email];

    pool.query(SQLSTATMENT, VALUES, callback);
};

//////////////////////////////////////////////////////
// INSERT USER
//////////////////////////////////////////////////////
module.exports.insertUser = (data, callback) => {
    const SQLSTATMENT = `
        INSERT INTO User (username, email, password, points, profile_picture)
        VALUES (?, ?, ?, ?, ?);
    `;
    const VALUES = [
        data.username,
        data.email,
        data.password,
        data.points || 0,
        data.profile_picture || 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/david_1.png'
    ];

    pool.query(SQLSTATMENT, VALUES, callback);
};

//////////////////////////////////////////////////////
// SELECT USER BY USERNAME
//////////////////////////////////////////////////////
module.exports.selectUserByUsername = (data, callback) => {
    const SQLSTATMENT = `
        SELECT id, username, email, password, points, total_points_earned, profile_picture 
        FROM User
        WHERE username = ?;
    `;
    const VALUES = [data.username];

    pool.query(SQLSTATMENT, VALUES, callback);
};

//////////////////////////////////////////////////////
// GET ALL USERS
//////////////////////////////////////////////////////
module.exports.selectAll = (callback) => {
    const SQLSTATMENT = `
        SELECT id as user_id, username, points FROM User;
    `;

    pool.query(SQLSTATMENT, callback);
};

//////////////////////////////////////////////////////
// GET USER BY ID
//////////////////////////////////////////////////////
module.exports.selectById = (data, callback) => {
    const SQLSTATMENT = `   
        SELECT id as user_id, username, points, total_points_earned, profile_picture FROM User
        WHERE id = ?;
    `;
    const VALUES = [data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
};

//////////////////////////////////////////////////////
// UPDATE USER BY ID
//////////////////////////////////////////////////////
module.exports.updateById = (data, callback) => {
    const SQLSTATMENT = `
        UPDATE User
        SET username = ?, points = ?
        WHERE id = ?;
    `;
    const VALUES = [data.username, data.points, data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
};

//////////////////////////////////////////////////////
// CHECK IF USERNAME EXISTS
//////////////////////////////////////////////////////
module.exports.checkUsernameExists = (username, callback) => {
    const SQLSTATMENT = `
        SELECT id FROM User
        WHERE username = ?;
    `;
    const VALUES = [username];

    pool.query(SQLSTATMENT, VALUES, callback);
};

//////////////////////////////////////////////////////
// CHECK IF USERNAME EXISTS FOR OTHER USER
//////////////////////////////////////////////////////
module.exports.checkUsernameExistsForOtherUser = (username, userId, callback) => {
    const SQLSTATMENT = `
        SELECT id FROM User
        WHERE username = ? AND id != ?;
    `;
    const VALUES = [username, userId];

    pool.query(SQLSTATMENT, VALUES, callback);
};

//////////////////////////////////////////////////////
// UPDATE TOTAL POINTS EARNED
//////////////////////////////////////////////////////
module.exports.updateTotalPointsEarned = (data, callback) => {
    const SQLSTATMENT = `
        UPDATE User
        SET total_points_earned = total_points_earned + ?
        WHERE id = ?;
    `;
    const VALUES = [data.points_to_add, data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
};