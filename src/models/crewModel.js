const pool = require('../services/db');

//////////////////////////////////////////////////////
// CREATE CREW
//////////////////////////////////////////////////////
module.exports.insertCrew = (data, callback) => {
    const SQLSTATMENT = `
        INSERT INTO Crew (crew_name, leader_id, crew_description)
        VALUES (?, ?, ?);
    `;
    const VALUES = [data.crew_name, data.leader_id, data.crew_description];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET ALL CREWS
//////////////////////////////////////////////////////
module.exports.selectAll = (callback) => {
    const SQLSTATMENT = `
        SELECT 
            c.id as crew_id,
            c.crew_name,
            c.leader_id,
            u.username as leader_name,
            c.crew_description,
            c.total_crew_points,
            c.created_at,
            COUNT(cm.id) as member_count
        FROM Crew c
        LEFT JOIN User u ON c.leader_id = u.id
        LEFT JOIN CrewMember cm ON c.id = cm.crew_id
        GROUP BY c.id
        ORDER BY c.total_crew_points DESC;
    `;

    pool.query(SQLSTATMENT, callback);
}

//////////////////////////////////////////////////////
// GET CREW BY ID
//////////////////////////////////////////////////////
module.exports.selectById = (data, callback) => {
    const SQLSTATMENT = `
        SELECT 
            c.id as crew_id,
            c.crew_name,
            c.leader_id,
            u.username as leader_name,
            c.crew_description,
            c.total_crew_points,
            c.created_at
        FROM Crew c
        LEFT JOIN User u ON c.leader_id = u.id
        WHERE c.id = ?;
    `;
    const VALUES = [data.crew_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET CREW MEMBERS
//////////////////////////////////////////////////////
module.exports.selectCrewMembers = (data, callback) => {
    const SQLSTATMENT = `
        SELECT 
            cm.id as crew_member_id,
            u.id as user_id,
            u.username,
            u.points,
            cm.role,
            cm.joined_at,
            cm.contribution_points
        FROM CrewMember cm
        JOIN User u ON cm.user_id = u.id
        WHERE cm.crew_id = ?
        ORDER BY cm.role DESC, cm.contribution_points DESC;
    `;
    const VALUES = [data.crew_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// ADD CREW MEMBER
//////////////////////////////////////////////////////
module.exports.insertCrewMember = (data, callback) => {
    const SQLSTATMENT = `
        INSERT INTO CrewMember (crew_id, user_id, role, contribution_points)
        VALUES (?, ?, ?, ?);
    `;
    const VALUES = [data.crew_id, data.user_id, data.role, data.contribution_points];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// CHECK IF USER IS IN ANY CREW
//////////////////////////////////////////////////////
module.exports.checkUserInCrew = (data, callback) => {
    const SQLSTATMENT = `
        SELECT cm.id, c.crew_name
        FROM CrewMember cm
        JOIN Crew c ON cm.crew_id = c.id
        WHERE cm.user_id = ?;
    `;
    const VALUES = [data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// CHECK SPECIFIC CREW MEMBERSHIP
//////////////////////////////////////////////////////
module.exports.checkUserInSpecificCrew = (data, callback) => {
    const SQLSTATMENT = `
        SELECT id FROM CrewMember
        WHERE user_id = ? AND crew_id = ?;
    `;
    const VALUES = [data.user_id, data.crew_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// REMOVE CREW MEMBER
//////////////////////////////////////////////////////
module.exports.deleteCrewMember = (data, callback) => {
    const SQLSTATMENT = `
        DELETE FROM CrewMember
        WHERE user_id = ? AND crew_id = ?;
    `;
    const VALUES = [data.user_id, data.crew_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// UPDATE CREW
//////////////////////////////////////////////////////
module.exports.updateById = (data, callback) => {
    const SQLSTATMENT = `
        UPDATE Crew
        SET crew_name = ?, crew_description = ?
        WHERE id = ?;
    `;
    const VALUES = [data.crew_name, data.crew_description, data.crew_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// DELETE CREW
//////////////////////////////////////////////////////
module.exports.deleteById = (data, callback) => {
    const SQLSTATMENT = `
        DELETE FROM Crew
        WHERE id = ?;
    `;
    const VALUES = [data.crew_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// CHECK IF CREW NAME EXISTS
//////////////////////////////////////////////////////
module.exports.checkCrewNameExists = (crewName, callback) => {
    const SQLSTATMENT = `
        SELECT id FROM Crew
        WHERE crew_name = ?;
    `;
    const VALUES = [crewName];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// UPDATE CREW TOTAL POINTS
//////////////////////////////////////////////////////
module.exports.updateCrewPoints = (data, callback) => {
    const SQLSTATMENT = `
        UPDATE Crew
        SET total_crew_points = (
            SELECT COALESCE(SUM(contribution_points), 0)
            FROM CrewMember
            WHERE crew_id = ?
        )
        WHERE id = ?;
    `;
    const VALUES = [data.crew_id, data.crew_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET USER'S CREW FOR PROFILE
//////////////////////////////////////////////////////
module.exports.selectUserCrew = (data, callback) => {
    const SQLSTATMENT = `
        SELECT
            c.id as crew_id,
            c.crew_name,
            c.total_crew_points,
            cm.role,
            cm.contribution_points,
            cm.joined_at
        FROM CrewMember cm
        JOIN Crew c ON cm.crew_id = c.id
        WHERE cm.user_id = ?;
    `;
    const VALUES = [data.user_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}