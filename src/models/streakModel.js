const pool = require('../services/db');

//////////////////////////////////////////////////////
// GET USER STREAK
//////////////////////////////////////////////////////
module.exports.selectByUserId = (data, callback) => {
    const SQLSTATMENT = `
        SELECT 
            id as streak_id,
            user_id,
            current_streak,
            longest_streak,
            last_activity_date
        FROM DailyStreak
        WHERE user_id = ?;
    `;
    const VALUES = [data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// CREATE STREAK RECORD
//////////////////////////////////////////////////////
module.exports.insertStreak = (data, callback) => {
    const SQLSTATMENT = `
        INSERT INTO DailyStreak (user_id, current_streak, longest_streak, last_activity_date)
        VALUES (?, ?, ?, ?);
    `;
    const VALUES = [data.user_id, data.current_streak, data.longest_streak, data.last_activity_date];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// UPDATE STREAK
//////////////////////////////////////////////////////
module.exports.updateStreak = (data, callback) => {
    const SQLSTATMENT = `
        UPDATE DailyStreak
        SET current_streak = ?, 
            longest_streak = ?, 
            last_activity_date = ?
        WHERE user_id = ?;
    `;
    const VALUES = [data.current_streak, data.longest_streak, data.last_activity_date, data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// CHECK IF STREAK EXISTS
//////////////////////////////////////////////////////
module.exports.checkStreakExists = (data, callback) => {
    const SQLSTATMENT = `
        SELECT id FROM DailyStreak
        WHERE user_id = ?;
    `;
    const VALUES = [data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}