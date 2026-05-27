const pool = require('../services/db');

//////////////////////////////////////////////////////
// GET ALL STREET CRED LEVELS
//////////////////////////////////////////////////////
module.exports.selectAll = (callback) => {
    const SQLSTATMENT = `
        SELECT 
            id as level_id,
            level_name,
            min_points,
            max_points,
            level_description
        FROM StreetCredLevel
        ORDER BY min_points ASC;
    `;

    pool.query(SQLSTATMENT, callback);
}

//////////////////////////////////////////////////////
// GET STREET CRED LEVEL BY ID
//////////////////////////////////////////////////////
module.exports.selectById = (data, callback) => {
    const SQLSTATMENT = `
        SELECT 
            id as level_id,
            level_name,
            min_points,
            max_points,
            level_description
        FROM StreetCredLevel
        WHERE id = ?;
    `;
    const VALUES = [data.level_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET USER'S CURRENT RANK
//////////////////////////////////////////////////////
module.exports.getUserRank = (data, callback) => {
    const SQLSTATMENT = `
        SELECT 
            u.id as user_id,
            u.username,
            u.points as current_points,
            u.total_points_earned,
            scl.id as level_id,
            scl.level_name,
            scl.min_points,
            scl.max_points,
            scl.level_description
        FROM User u
        LEFT JOIN StreetCredLevel scl ON u.total_points_earned >= scl.min_points 
            AND (u.total_points_earned <= scl.max_points OR scl.max_points IS NULL)
        WHERE u.id = ?;
    `;
    const VALUES = [data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}