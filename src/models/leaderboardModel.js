const pool = require('../services/db');

//////////////////////////////////////////////////////
// GET TOP USERS BY POINTS
//////////////////////////////////////////////////////
module.exports.selectTopUsers = (data, callback) => {
    const SQLSTATMENT = `
        SELECT 
            u.id as user_id,
            u.username,
            u.points as current_points,
            u.total_points_earned,
            scl.level_name as user_rank,
            COUNT(DISTINCT uc.id) as challenges_completed,
            COUNT(DISTINCT ua.id) as achievements_unlocked
        FROM User u
        LEFT JOIN StreetCredLevel scl ON u.total_points_earned >= scl.min_points 
            AND (u.total_points_earned <= scl.max_points OR scl.max_points IS NULL)
        LEFT JOIN UserCompletion uc ON u.id = uc.user_id
        LEFT JOIN UserAchievement ua ON u.id = ua.user_id
        GROUP BY u.id, u.username, u.points, u.total_points_earned, scl.level_name
        ORDER BY u.total_points_earned DESC, u.points DESC
        LIMIT ?;
    `;
    const VALUES = [data.limit];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET TOP CREWS BY POINTS
//////////////////////////////////////////////////////
module.exports.selectTopCrews = (data, callback) => {
    const SQLSTATMENT = `
        SELECT 
            c.id as crew_id,
            c.crew_name,
            c.total_crew_points,
            u.username AS leader_name,
            COUNT(cm.user_id) AS member_count,
            c.created_at
        FROM Crew c
        LEFT JOIN User u ON c.leader_id = u.id
        LEFT JOIN CrewMember cm ON c.id = cm.crew_id
        GROUP BY c.id, c.crew_name, c.total_crew_points, u.username, c.created_at
        ORDER BY c.total_crew_points DESC
        LIMIT ?;
    `;
    const VALUES = [data.limit];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET TOP USERS BY ACHIEVEMENTS
//////////////////////////////////////////////////////
module.exports.selectTopByAchievements = (data, callback) => {
    const SQLSTATMENT = `
        SELECT 
            u.id as user_id,
            u.username,
            u.points as current_points,
            COUNT(ua.id) as total_achievements,
            COALESCE(SUM(a.points_reward), 0) as achievement_points_earned,
            scl.level_name as user_rank
        FROM User u
        LEFT JOIN UserAchievement ua ON u.id = ua.user_id
        LEFT JOIN Achievement a ON ua.achievement_id = a.id
        LEFT JOIN StreetCredLevel scl ON u.total_points_earned >= scl.min_points 
            AND (u.total_points_earned <= scl.max_points OR scl.max_points IS NULL)
        GROUP BY u.id, u.username, u.points, scl.level_name
        ORDER BY total_achievements DESC, achievement_points_earned DESC
        LIMIT ?;
    `;
    const VALUES = [data.limit];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET USER'S LEADERBOARD POSITION
//////////////////////////////////////////////////////
module.exports.getUserPosition = (data, callback) => {
    const SQLSTATMENT = `
        SELECT COUNT(*) + 1 as position
        FROM User
        WHERE total_points_earned > (
            SELECT total_points_earned 
            FROM User 
            WHERE id = ?
        );
    `;
    const VALUES = [data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET CREW'S LEADERBOARD POSITION
//////////////////////////////////////////////////////
module.exports.getCrewPosition = (data, callback) => {
    const SQLSTATMENT = `
        SELECT COUNT(*) + 1 as position
        FROM Crew
        WHERE total_crew_points > (
            SELECT total_crew_points 
            FROM Crew 
            WHERE id = ?
        );
    `;
    const VALUES = [data.crew_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}