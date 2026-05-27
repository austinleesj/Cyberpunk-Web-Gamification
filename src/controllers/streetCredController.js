const model = require("../models/streetCredModel.js");

//////////////////////////////////////////////////////
// GET ALL STREET CRED LEVELS
//////////////////////////////////////////////////////
module.exports.getAllStreetCredLevels = (req, res, next) => {
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getAllStreetCredLevels:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.levels = results;
        next();
    }

    model.selectAll(callback);
}

//////////////////////////////////////////////////////
// GET USER'S CURRENT RANK (public - uses URL param)
//////////////////////////////////////////////////////
module.exports.getUserRank = (req, res, next) => {
    const data = {
        user_id: req.params.userId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getUserRank:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "User not found." });
        }

        const userData = results[0];

        // If no rank found (shouldn't happen with proper data), set to lowest
        if (!userData.level_id) {
            res.locals.user_id = userData.user_id;
            res.locals.username = userData.username;
            res.locals.current_points = userData.current_points;
            res.locals.total_points_earned = userData.total_points_earned;
            res.locals.rank = {
                level_name: "Unranked",
                level_description: "Complete challenges to earn your first rank!"
            };
        } else {
            res.locals.user_id = userData.user_id;
            res.locals.username = userData.username;
            res.locals.current_points = userData.current_points;
            res.locals.total_points_earned = userData.total_points_earned;
            res.locals.rank = {
                level_id: userData.level_id,
                level_name: userData.level_name,
                min_points: userData.min_points,
                max_points: userData.max_points,
                level_description: userData.level_description
            };
        }

        next();
    }

    model.getUserRank(data, callback);
}

//////////////////////////////////////////////////////
// GET CURRENT USER'S RANK (protected - uses token)
//////////////////////////////////////////////////////
module.exports.getCurrentUserRank = (req, res, next) => {
    const data = {
        user_id: res.locals.userId // From verified JWT token
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getUserRank:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "User not found." });
        }

        const userData = results[0];

        // If no rank found (shouldn't happen with proper data), set to lowest
        if (!userData.level_id) {
            res.locals.user_id = userData.user_id;
            res.locals.username = userData.username;
            res.locals.current_points = userData.current_points;
            res.locals.total_points_earned = userData.total_points_earned;
            res.locals.rank = {
                level_name: "Unranked",
                level_description: "Complete challenges to earn your first rank!"
            };
        } else {
            res.locals.user_id = userData.user_id;
            res.locals.username = userData.username;
            res.locals.current_points = userData.current_points;
            res.locals.total_points_earned = userData.total_points_earned;
            res.locals.rank = {
                level_id: userData.level_id,
                level_name: userData.level_name,
                min_points: userData.min_points,
                max_points: userData.max_points,
                level_description: userData.level_description
            };
        }

        next();
    }

    model.getUserRank(data, callback);
}

//////////////////////////////////////////////////////
// GET PROFILE RANK (for /me/profile chain)
// Only saves rank data to res.locals.rank
//////////////////////////////////////////////////////
module.exports.getProfileRank = (req, res, next) => {
    const data = {
        user_id: res.locals.userId // From verified JWT token
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getProfileRank:", error);
            // Don't fail profile, just set default
            res.locals.rank = {
                level_name: "Unranked",
                level_description: "Complete challenges to earn your first rank!"
            };
            return next();
        }

        if (results.length === 0) {
            res.locals.rank = {
                level_name: "Unranked",
                level_description: "Complete challenges to earn your first rank!"
            };
        } else {
            const userData = results[0];

            if (!userData.level_id) {
                res.locals.rank = {
                    level_name: "Unranked",
                    level_description: "Complete challenges to earn your first rank!"
                };
            } else {
                res.locals.rank = {
                    level_id: userData.level_id,
                    level_name: userData.level_name,
                    min_points: userData.min_points,
                    max_points: userData.max_points,
                    level_description: userData.level_description
                };
            }
        }

        next();
    }

    model.getUserRank(data, callback);
}