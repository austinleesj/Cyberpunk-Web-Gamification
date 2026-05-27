const pool = require('../services/db');

//////////////////////////////////////////////////////
// CREATE CHALLENGE
//////////////////////////////////////////////////////
module.exports.insertChallenge = (data, callback) => {
    const SQLSTATMENT = `
        INSERT INTO WellnessChallenge (description, creator_id, points)
        VALUES (?, ?, ?);
    `;
    const VALUES = [data.description, data.creator_id, data.points];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// GET ALL CHALLENGES
//////////////////////////////////////////////////////
module.exports.selectAll = (callback) => {
    const SQLSTATMENT = `
        SELECT id as challenge_id, description, creator_id, points, difficulty_id, created_at FROM WellnessChallenge
        ORDER BY points ASC;
    `;

    pool.query(SQLSTATMENT, callback);
}

//////////////////////////////////////////////////////
// GET CHALLENGE BY ID
//////////////////////////////////////////////////////
module.exports.selectById = (data, callback) => {
    const SQLSTATMENT = `
        SELECT id as challenge_id, description, creator_id, points FROM WellnessChallenge
        WHERE id = ?;
    `;
    const VALUES = [data.challenge_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// DELETE CHALLENGE BY ID
//////////////////////////////////////////////////////
module.exports.deleteById = (data, callback) => {
    const SQLSTATMENT = `
        DELETE FROM WellnessChallenge
        WHERE id = ?;
    `;
    const VALUES = [data.challenge_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// UPDATE CHALLENGE BY ID
//////////////////////////////////////////////////////
module.exports.updateById = (data, callback) => {
    const SQLSTATMENT = `
        UPDATE WellnessChallenge
        SET description = ?, points = ?
        WHERE id = ?;
    `;
    const VALUES = [data.description, data.points, data.challenge_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}

//////////////////////////////////////////////////////
// MODEL FOR GETTING CHALLENGE DETAIL BY ID
// Includes all fields for detail page
//////////////////////////////////////////////////////
module.exports.selectDetailById = (data, callback) => {
    const SQLSTATMENT = `
        SELECT id as challenge_id, description, creator_id, points, difficulty_id, created_at
        FROM WellnessChallenge
        WHERE id = ?;
    `;
    const VALUES = [data.challenge_id];

    pool.query(SQLSTATMENT, VALUES, callback);
}