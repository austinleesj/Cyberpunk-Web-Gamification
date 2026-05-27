const model = require("../models/achievementModel.js");
const userModel = require("../models/userModel.js");
const achievementService = require("../services/achievementService.js");

//////////////////////////////////////////////////////
// GET ALL ACHIEVEMENTS
//////////////////////////////////////////////////////
module.exports.getAllAchievements = (req, res, next) => {
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getAllAchievements:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.achievements = results;
        next();
    }

    model.selectAll(callback);
}

//////////////////////////////////////////////////////
// GET ACHIEVEMENT BY ID
//////////////////////////////////////////////////////
module.exports.getAchievementById = (req, res, next) => {
    const data = {
        achievement_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getAchievementById:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Achievement not found." });
        }

        res.locals.achievement_id = results[0].achievement_id;
        res.locals.achievement_name = results[0].achievement_name;
        res.locals.description = results[0].description;
        res.locals.requirement_type = results[0].requirement_type;
        res.locals.requirement_value = results[0].requirement_value;
        res.locals.points_reward = results[0].points_reward;
        next();
    }

    model.selectById(data, callback);
}

//////////////////////////////////////////////////////
// GET USER'S UNLOCKED ACHIEVEMENTS (public - uses URL param)
//////////////////////////////////////////////////////
module.exports.getUserAchievements = (req, res, next) => {
    const data = {
        user_id: req.params.id  // Route uses /:id, not /:userId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getUserAchievements:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.achievements = results;
        next();
    }

    model.selectUserAchievements(data, callback);
}

//////////////////////////////////////////////////////
// GET CURRENT USER'S ACHIEVEMENTS (protected - uses token)
//////////////////////////////////////////////////////
module.exports.getCurrentUserAchievements = (req, res, next) => {
    const data = {
        user_id: res.locals.userId // From verified JWT token
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getCurrentUserAchievements:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.achievements = results;
        next();
    }

    model.selectUserAchievements(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK USER EXISTS
//////////////////////////////////////////////////////
module.exports.checkUserExists = (req, res, next) => {
    const data = {
        user_id: req.params.userId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking user:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "User not found." });
        }

        // Store user data for later use
        res.locals.userData = results[0];
        next();
    }

    userModel.selectById(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK ACHIEVEMENT EXISTS
//////////////////////////////////////////////////////
module.exports.checkAchievementExists = (req, res, next) => {
    if (req.body.achievement_id == undefined) {
        return res.status(400).json({ message: "Missing required data." });
    }

    const data = {
        achievement_id: req.body.achievement_id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking achievement:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Achievement not found." });
        }

        // Store achievement data for later use
        res.locals.achievementData = results[0];
        next();
    }

    model.selectById(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK NOT ALREADY UNLOCKED
//////////////////////////////////////////////////////
module.exports.checkNotUnlocked = (req, res, next) => {
    const data = {
        user_id: req.params.userId,
        achievement_id: req.body.achievement_id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking achievement unlock:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length > 0) {
            return res.status(409).json({ message: "Achievement already unlocked." });
        }

        next();
    }

    model.checkUserHasAchievement(data, callback);
}

//////////////////////////////////////////////////////
// UNLOCK ACHIEVEMENT
//////////////////////////////////////////////////////
module.exports.unlockAchievement = (req, res, next) => {
    const data = {
        user_id: req.params.userId,
        achievement_id: req.body.achievement_id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error unlockAchievement:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.user_achievement_id = results.insertId;
        next();
    }

    model.insertUserAchievement(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: AWARD BONUS POINTS
//////////////////////////////////////////////////////
module.exports.awardBonusPoints = (req, res, next) => {
    const currentPoints = res.locals.userData.points;
    const bonusPoints = res.locals.achievementData.points_reward;
    const newPoints = currentPoints + bonusPoints;

    const updateData = {
        username: res.locals.userData.username,
        points: newPoints,
        user_id: req.params.userId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error awarding bonus points:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        // Prepare response
        res.locals.user_id = parseInt(req.params.userId);
        res.locals.achievement_id = res.locals.achievementData.achievement_id;
        res.locals.achievement_name = res.locals.achievementData.achievement_name;
        res.locals.points_awarded = bonusPoints;
        res.locals.new_total_points = newPoints;
        next();
    }

    userModel.updateById(updateData, callback);
}

//////////////////////////////////////////////////////
// AUTO-CHECK AND UNLOCK ACHIEVEMENTS
// Call this after actions that may trigger achievements
//////////////////////////////////////////////////////
module.exports.checkAndUnlockAchievements = (req, res, next) => {
    const userId = res.locals.userId || req.params.userId;

    if (!userId) {
        // No user to check, skip
        return next();
    }

    const callback = (error) => {
        // Continue regardless of achievement check result
        next();
    };

    achievementService.checkAllAchievements(userId, callback);
};
