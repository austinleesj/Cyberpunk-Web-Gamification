const pool = require("../services/db");

//////////////////////////////////////////////////////
// SELECT ALL USERS WITH RANK INFO
//////////////////////////////////////////////////////
module.exports.selectAllUsersWithRank = (callback) => {
    const sql = `
        SELECT 
            u.id,
            u.username,
            u.total_points_earned,
            u.profile_picture,
            r.id as rank_level,
            r.level_name as rank_name
        FROM User u
        LEFT JOIN StreetCredLevel r ON u.total_points_earned >= r.min_points 
            AND (u.total_points_earned <= r.max_points OR r.max_points IS NULL)
        ORDER BY u.total_points_earned DESC
    `;

    pool.query(sql, callback);
};

//////////////////////////////////////////////////////
// SELECT USER BY ID WITH RANK
//////////////////////////////////////////////////////
module.exports.selectUserWithRankById = (data, callback) => {
    const sql = `
        SELECT 
            u.id,
            u.username,
            u.total_points_earned,
            u.profile_picture,
            r.id as rank_level,
            r.level_name as rank_name
        FROM User u
        LEFT JOIN StreetCredLevel r ON u.total_points_earned >= r.min_points 
            AND (u.total_points_earned <= r.max_points OR r.max_points IS NULL)
        WHERE u.id = ?
    `;

    pool.query(sql, [data.user_id], callback);
};

//////////////////////////////////////////////////////
// SELECT EQUIPPED CYBERWARE BY USER ID
//////////////////////////////////////////////////////
module.exports.selectEquippedCyberware = (data, callback) => {
    const sql = `
        SELECT 
            c.name as cyberware_name,
            c.cost,
            cc.category_name
        FROM UserEquippedCyberware uec
        JOIN Cyberware c ON uec.cyberware_id = c.id
        LEFT JOIN CyberwareCategory cc ON c.category_id = cc.id
        WHERE uec.user_id = ?
    `;

    pool.query(sql, [data.user_id], callback);
};

//////////////////////////////////////////////////////
// INSERT DUEL RECORD
//////////////////////////////////////////////////////
module.exports.insertDuel = (data, callback) => {
    const sql = `
        INSERT INTO Duel (player1_id, player2_id, winner_id, battle_log, points_awarded, created_at)
        VALUES (?, ?, ?, ?, ?, NOW())
    `;

    const values = [
        data.player1_id,
        data.player2_id,
        data.winner_id,
        data.battle_log,
        data.points_awarded
    ];

    pool.query(sql, values, callback);
};

//////////////////////////////////////////////////////
// SELECT DUEL HISTORY BY USER ID
//////////////////////////////////////////////////////
module.exports.selectDuelsByUserId = (data, callback) => {
    const sql = `
        SELECT 
            d.id,
            d.player1_id,
            d.player2_id,
            d.winner_id,
            d.battle_log,
            d.points_awarded,
            d.created_at,
            p1.username as player1_username,
            p1.profile_picture as player1_picture,
            p2.username as player2_username,
            p2.profile_picture as player2_picture,
            w.username as winner_username
        FROM Duel d
        JOIN User p1 ON d.player1_id = p1.id
        JOIN User p2 ON d.player2_id = p2.id
        LEFT JOIN User w ON d.winner_id = w.id
        WHERE d.player1_id = ? OR d.player2_id = ?
        ORDER BY d.created_at DESC
    `;

    pool.query(sql, [data.user_id, data.user_id], callback);
};

//////////////////////////////////////////////////////
// SELECT RECENT DUELS (GLOBAL)
//////////////////////////////////////////////////////
module.exports.selectRecentDuels = (data, callback) => {
    const sql = `
        SELECT 
            d.id,
            d.player1_id,
            d.player2_id,
            d.winner_id,
            d.battle_log,
            d.points_awarded,
            d.created_at,
            p1.username as player1_username,
            p1.profile_picture as player1_picture,
            p2.username as player2_username,
            p2.profile_picture as player2_picture,
            w.username as winner_username
        FROM Duel d
        JOIN User p1 ON d.player1_id = p1.id
        JOIN User p2 ON d.player2_id = p2.id
        LEFT JOIN User w ON d.winner_id = w.id
        ORDER BY d.created_at DESC
        LIMIT ?
    `;

    pool.query(sql, [data.limit], callback);
};
