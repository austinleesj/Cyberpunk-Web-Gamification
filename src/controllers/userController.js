const model = require("../models/userModel.js");

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK USERNAME OR EMAIL EXISTS
//////////////////////////////////////////////////////
module.exports.checkUsernameOrEmailExist = (req, res, next) => {
    // 400 Check for all expected input
    if (req.body.username == undefined ||
        req.body.email == undefined ||
        req.body.password == undefined) {
        return res.status(400).json({ message: "Missing required data." });
    }

    const data = {
        username: req.body.username,
        email: req.body.email
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checkUsernameOrEmailExist:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        // If results.length > 0, username or email already exists
        if (results.length > 0) {
            return res.status(409).json({ message: "Username or email already exists." });
        }

        // No issues found, moving on
        next();
    };

    model.checkUsernameOrEmailExist(data, callback);
};

//////////////////////////////////////////////////////
// REGISTER USER
//////////////////////////////////////////////////////
module.exports.register = (req, res, next) => {
    // 400 already checked in checkUsernameOrEmailExist

    const data = {
        username: req.body.username,
        email: req.body.email,
        password: res.locals.hash, // Encrypted password from bcrypt middleware
        points: 0
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error register:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        // For sendToken: message
        res.locals.message = `User ${data.username} created successfully.`;

        // For generateToken: userId saved into token payload
        res.locals.userId = results.insertId;
        next();
    };

    model.insertUser(data, callback);
};

//////////////////////////////////////////////////////
// LOGIN USER
//////////////////////////////////////////////////////
module.exports.login = (req, res, next) => {
    // 400 Check for all expected input
    if (req.body.username == undefined ||
        req.body.password == undefined) {
        return res.status(400).json({ message: "Missing required data." });
    }

    const data = {
        username: req.body.username
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error login:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        // If results.length == 0, no such user was found
        if (results.length === 0) {
            return res.status(404).json({ message: "User not found." });
        }

        // For comparePassword: hashed password saved to res.locals
        res.locals.hash = results[0].password;

        // For generateToken: matching userId saved
        res.locals.userId = results[0].id;

        // Store username for refresh token payload
        res.locals.username = results[0].username;

        // For sendToken: success message
        res.locals.message = "User logged in successfully.";

        next();
    };

    model.selectUserByUsername(data, callback);
};

//////////////////////////////////////////////////////
// GET CURRENT USER
// Extracts userId from JWT token (res.locals.userId)
//////////////////////////////////////////////////////
module.exports.readCurrentUser = (req, res, next) => {
    const data = {
        user_id: res.locals.userId // From verified JWT token
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error readCurrentUser:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "User not found." });
        }

        // Return user data
        res.locals.user_id = results[0].user_id;
        res.locals.username = results[0].username;
        res.locals.points = results[0].points;
        res.locals.total_points_earned = results[0].total_points_earned;
        next();
    };

    model.selectById(data, callback);
};

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK USER OWNERSHIP
// Verifies logged-in user is updating their own profile
//////////////////////////////////////////////////////
module.exports.checkUserOwnership = (req, res, next) => {
    // userId comes from verified JWT token
    const tokenUserId = res.locals.userId;
    const paramUserId = parseInt(req.params.id);

    if (tokenUserId !== paramUserId) {
        return res.status(403).json({
            message: "Forbidden: You can only update your own profile."
        });
    }

    next();
};

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK IF USERNAME EXISTS
//////////////////////////////////////////////////////
module.exports.checkUsernameExists = (req, res, next) => {
    const username = req.body.username;

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking username:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length > 0) {
            return res.status(409).json({ message: "Username already exists." });
        }

        next();
    }

    model.checkUsernameExists(username, callback);
}

//////////////////////////////////////////////////////
// CREATE USER
//////////////////////////////////////////////////////
module.exports.createUser = (req, res, next) => {
    // Status 400: POSTMAN INPUT CHECK (Request Body)
    if (req.body.username == undefined) {
        res.status(400).json({ message: "Missing required data." });
        return;
    }

    // Creating a Data Object for your Model use
    const data = {
        username: req.body.username,
        points: req.body.points || 0
    }

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error createUser:", error);
            return res.status(500).json({ message: "Internal server error." });
        }
        else {
            res.locals.user_id = results.insertId;
            res.locals.username = data.username;
            res.locals.points = data.points;
            next();
        }
    }

    model.insertUser(data, callback);
}

//////////////////////////////////////////////////////
// GET ALL USERS
//////////////////////////////////////////////////////
module.exports.getAllUser = (req, res, next) => {
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error readAllUser:", error);
            res.status(500).json(error);
        }
        else {
            res.locals.users = results;
            next();
        }
    }

    model.selectAll(callback);
}

//////////////////////////////////////////////////////
// GET USER BY ID
//////////////////////////////////////////////////////
module.exports.readUsersById = (req, res, next) => {
    const data = {
        user_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error readUserById:", error);
            return res.status(500).json(error);
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Return single object, not array
        res.locals.user_id = results[0].user_id;
        res.locals.username = results[0].username;
        res.locals.points = results[0].points;
        res.locals.total_points_earned = results[0].total_points_earned;
        next();
    };

    model.selectById(data, callback);
};

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK USERNAME FOR UPDATE
//////////////////////////////////////////////////////
module.exports.checkUsernameForUpdate = (req, res, next) => {
    if (req.body.username == undefined || req.body.points == undefined) {
        return res.status(400).json({ message: "Missing required data." });
    }

    const username = req.body.username;
    const userId = req.params.id;

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking username:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length > 0) {
            return res.status(409).json({ message: "Username already exists." });
        }

        next();
    }

    model.checkUsernameExistsForOtherUser(username, userId, callback);
}

//////////////////////////////////////////////////////
// UPDATE USER BY ID
//////////////////////////////////////////////////////
module.exports.updateUsersById = (req, res, next) => {
    const data = {
        username: req.body.username,
        points: req.body.points,
        user_id: req.params.id
    }

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error updateUser:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.affectedRows == 0) {
            return res.status(404).json({ message: "User not found." });
        }
        else {
            res.locals.user_id = parseInt(data.user_id);
            res.locals.username = data.username;
            res.locals.points = data.points;
            next();
        }
    }

    model.updateById(data, callback);
}

//////////////////////////////////////////////////////
// GET PROFILE USER (for /me/profile chain)
// Saves user data to res.locals.profileUser
//////////////////////////////////////////////////////
module.exports.getProfileUser = (req, res, next) => {
    const data = {
        user_id: res.locals.userId // From verified JWT token
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getProfileUser:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "User not found." });
        }

        // Save to unique key for profile aggregation
        res.locals.profileUser = {
            user_id: results[0].user_id,
            username: results[0].username,
            points: results[0].points,
            total_points_earned: results[0].total_points_earned,
            profile_picture: results[0].profile_picture || 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/david_1.png'
        };
        next();
    };

    model.selectById(data, callback);
}

//////////////////////////////////////////////////////
// GET CURRENT USER POINTS ONLY
// For navbar display - lightweight endpoint
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.getCurrentUserPoints = (req, res, next) => {
    const data = {
        user_id: res.locals.userId // From verified JWT token
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getCurrentUserPoints:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "User not found." });
        }

        // Return only points
        res.locals.points = results[0].points;
        next();
    };

    model.selectById(data, callback);
};

//////////////////////////////////////////////////////
// SAVE REFRESH TOKEN TO DATABASE
//////////////////////////////////////////////////////
const refreshTokenModel = require('../models/refreshTokenModel');

module.exports.saveRefreshToken = (req, res, next) => {
    const refreshToken = res.locals.refreshToken;
    const userId = res.locals.userId;

    // Calculate expiration (7 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const data = {
        userId: userId,
        token: refreshToken,
        expiresAt: expiresAt
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error saving refresh token:", error);
            return res.status(500).json({ message: "Failed to save refresh token" });
        }
        next();
    };

    refreshTokenModel.saveRefreshToken(data, callback);
};

//////////////////////////////////////////////////////
// REFRESH ACCESS TOKEN
//////////////////////////////////////////////////////
module.exports.refreshAccessToken = (req, res, next) => {
    const refreshToken = res.locals.refreshToken;
    const userId = res.locals.userId;

    // Verify refresh token exists in database
    const data = {
        userId: userId,
        token: refreshToken
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error validating refresh token:", error);
            return res.status(500).json({ message: "Internal server error" });
        }

        if (results.length === 0) {
            return res.status(401).json({ error: "Invalid or expired refresh token" });
        }

        // Refresh token is valid, proceed to generate new access token
        next();
    };

    refreshTokenModel.getRefreshTokenByUserId(data, callback);
};

//////////////////////////////////////////////////////
// LOGOUT - DELETE REFRESH TOKEN
//////////////////////////////////////////////////////
module.exports.logout = (req, res, next) => {
    const refreshToken = req.body.refreshToken;
    const userId = res.locals.userId;

    if (!refreshToken) {
        return res.status(200).json({ message: "Logged out successfully" });
    }

    const data = {
        userId: userId,
        token: refreshToken
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error deleting refresh token:", error);
        }

        res.locals.message = "Logged out successfully";
        next();
    };

    refreshTokenModel.deleteRefreshToken(data, callback);
};
