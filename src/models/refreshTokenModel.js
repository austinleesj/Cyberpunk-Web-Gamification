const pool = require('../services/db');

//////////////////////////////////////////////////////
// SAVE REFRESH TOKEN
//////////////////////////////////////////////////////
module.exports.saveRefreshToken = (data, callback) => {
    const SQLSTATEMENT = `
        INSERT INTO RefreshToken (user_id, token, expires_at)
        VALUES (?, ?, ?);
    `;
    const VALUES = [data.userId, data.token, data.expiresAt];

    pool.query(SQLSTATEMENT, VALUES, callback);
};

//////////////////////////////////////////////////////
// GET REFRESH TOKEN BY USER ID
//////////////////////////////////////////////////////
module.exports.getRefreshTokenByUserId = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT * FROM RefreshToken
        WHERE user_id = ? AND token = ? AND expires_at > NOW()
        ORDER BY created_at DESC
        LIMIT 1;
    `;
    const VALUES = [data.userId, data.token];

    pool.query(SQLSTATEMENT, VALUES, callback);
};

//////////////////////////////////////////////////////
// DELETE REFRESH TOKEN (LOGOUT)
//////////////////////////////////////////////////////
module.exports.deleteRefreshToken = (data, callback) => {
    const SQLSTATEMENT = `
        DELETE FROM RefreshToken
        WHERE user_id = ? AND token = ?;
    `;
    const VALUES = [data.userId, data.token];

    pool.query(SQLSTATEMENT, VALUES, callback);
};

//////////////////////////////////////////////////////
// DELETE ALL USER REFRESH TOKENS
//////////////////////////////////////////////////////
module.exports.deleteAllUserRefreshTokens = (data, callback) => {
    const SQLSTATEMENT = `
        DELETE FROM RefreshToken
        WHERE user_id = ?;
    `;
    const VALUES = [data.userId];

    pool.query(SQLSTATEMENT, VALUES, callback);
};

//////////////////////////////////////////////////////
// DELETE EXPIRED REFRESH TOKENS (CLEANUP)
//////////////////////////////////////////////////////
module.exports.deleteExpiredTokens = (callback) => {
    const SQLSTATEMENT = `
        DELETE FROM RefreshToken
        WHERE expires_at < NOW();
    `;

    pool.query(SQLSTATEMENT, callback);
};
