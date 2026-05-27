const pool = require('../services/db');

//////////////////////////////////////////////////////
// GET ALL ACHIEVEMENTS
//////////////////////////////////////////////////////
module.exports.selectAll = (callback) => {
    const SQLSTATMENT = `
        SELECT 
            id as achievement_id,
            achievement_name,
            description,
            requirement_type,
            requirement_value,
            points_reward
        FROM Achievement
        ORDER BY points_reward ASC;
    `;

    pool.query(SQLSTATMENT, callback);
}

//////////////////////////////////////////////////////
// GET ACHIEVEMENT BY ID
//////////////////////////////////////////////////////
module.exports.selectById = (data, callback) => {
    const SQLSTATMENT = `
        SELECT 
            id as achievement_id,
            achievement_name,
            description,
            requirement_type,
            requirement_value,
            points_reward
        FROM Achievement
        WHERE id = ?;
    `;
    const VALUES = [data.achievement_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET USER'S UNLOCKED ACHIEVEMENTS
//////////////////////////////////////////////////////
module.exports.selectUserAchievements = (data, callback) => {
    const SQLSTATMENT = `
        SELECT 
            ua.id as user_achievement_id,
            a.id as achievement_id,
            a.achievement_name,
            a.description,
            a.points_reward,
            ua.unlocked_date
        FROM UserAchievement ua
        JOIN Achievement a ON ua.achievement_id = a.id
        WHERE ua.user_id = ?
        ORDER BY ua.unlocked_date DESC;
    `;
    const VALUES = [data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// CHECK IF USER HAS ACHIEVEMENT
//////////////////////////////////////////////////////
module.exports.checkUserHasAchievement = (data, callback) => {
    const SQLSTATMENT = `
        SELECT id FROM UserAchievement
        WHERE user_id = ? AND achievement_id = ?;
    `;
    const VALUES = [data.user_id, data.achievement_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// UNLOCK ACHIEVEMENT FOR USER
//////////////////////////////////////////////////////
module.exports.insertUserAchievement = (data, callback) => {
    const SQLSTATMENT = `
        INSERT INTO UserAchievement (user_id, achievement_id)
        VALUES (?, ?);
    `;
    const VALUES = [data.user_id, data.achievement_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET USER'S CHALLENGES COMPLETED COUNT
//////////////////////////////////////////////////////
module.exports.selectChallengesCompletedCount = (data, callback) => {
    const SQLSTATMENT = `
        SELECT COUNT(*) as count FROM UserCompletion WHERE user_id = ?;
    `;
    const VALUES = [data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET USER'S CURRENT STREAK
//////////////////////////////////////////////////////
module.exports.selectUserStreak = (data, callback) => {
    const SQLSTATMENT = `
        SELECT current_streak FROM DailyStreak WHERE user_id = ?;
    `;
    const VALUES = [data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET USER'S CYBERWARE COUNT
//////////////////////////////////////////////////////
module.exports.selectCyberwareCount = (data, callback) => {
    const SQLSTATMENT = `
        SELECT COUNT(*) as count FROM UserCyberware WHERE user_id = ?;
    `;
    const VALUES = [data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET USER'S CREW INFO
//////////////////////////////////////////////////////
module.exports.selectUserCrewInfo = (data, callback) => {
    const SQLSTATMENT = `
        SELECT 
            c.id as crew_id,
            c.leader_id,
            c.crew_name
        FROM CrewMember cm
        JOIN Crew c ON cm.crew_id = c.id
        WHERE cm.user_id = ?;
    `;
    const VALUES = [data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET USER'S TOTAL POINTS
//////////////////////////////////////////////////////
module.exports.selectUserTotalPoints = (data, callback) => {
    const SQLSTATMENT = `
        SELECT total_points_earned FROM User WHERE id = ?;
    `;
    const VALUES = [data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}
