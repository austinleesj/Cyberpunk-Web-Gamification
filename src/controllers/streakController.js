const model = require("../models/streakModel.js");
const userModel = require("../models/userModel.js");

//////////////////////////////////////////////////////
// GET USER STREAK (public - uses URL param)
//////////////////////////////////////////////////////
module.exports.getUserStreak = (req, res, next) => {
    const data = {
        user_id: req.params.userId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getUserStreak:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            // No streak record found, return default
            res.locals.user_id = parseInt(req.params.userId);
            res.locals.current_streak = 0;
            res.locals.longest_streak = 0;
            res.locals.last_activity_date = null;
            res.locals.message_note = "No streak data found. Complete a challenge to start your streak!";
        } else {
            res.locals.streak_id = results[0].streak_id;
            res.locals.user_id = results[0].user_id;
            res.locals.current_streak = results[0].current_streak;
            res.locals.longest_streak = results[0].longest_streak;
            res.locals.last_activity_date = results[0].last_activity_date;
        }

        next();
    }

    model.selectByUserId(data, callback);
}

//////////////////////////////////////////////////////
// GET CURRENT USER STREAK (protected - uses token)
//////////////////////////////////////////////////////
module.exports.getCurrentUserStreak = (req, res, next) => {
    const data = {
        user_id: res.locals.userId // From verified JWT token
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getCurrentUserStreak:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            // No streak record found, return default
            res.locals.user_id = res.locals.userId;
            res.locals.current_streak = 0;
            res.locals.longest_streak = 0;
            res.locals.last_activity_date = null;
            res.locals.message_note = "No streak data found. Complete a challenge to start your streak!";
        } else {
            res.locals.streak_id = results[0].streak_id;
            res.locals.user_id = results[0].user_id;
            res.locals.current_streak = results[0].current_streak;
            res.locals.longest_streak = results[0].longest_streak;
            res.locals.last_activity_date = results[0].last_activity_date;
        }

        next();
    }

    model.selectByUserId(data, callback);
}

//////////////////////////////////////////////////////
// GET PROFILE STREAK (for /me/profile chain)
// Saves streak data to res.locals.streak
//////////////////////////////////////////////////////
module.exports.getProfileStreak = (req, res, next) => {
    const data = {
        user_id: res.locals.userId // From verified JWT token
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getProfileStreak:", error);
            // Don't fail profile, just set default
            res.locals.streak = {
                current_streak: 0,
                longest_streak: 0,
                last_activity_date: null
            };
            return next();
        }

        if (results.length === 0) {
            res.locals.streak = {
                current_streak: 0,
                longest_streak: 0,
                last_activity_date: null
            };
        } else {
            res.locals.streak = {
                current_streak: results[0].current_streak,
                longest_streak: results[0].longest_streak,
                last_activity_date: results[0].last_activity_date
            };
        }

        next();
    }

    model.selectByUserId(data, callback);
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

        res.locals.userData = results[0];
        next();
    }

    userModel.selectById(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK IF STREAK EXISTS
//////////////////////////////////////////////////////
module.exports.checkStreakExists = (req, res, next) => {
    const data = {
        user_id: req.params.userId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking streak:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        // Store whether streak exists
        res.locals.streakExists = results.length > 0;

        if (results.length > 0) {
            // Get full streak data for update logic
            const streakData = {
                user_id: req.params.userId
            };

            const streakCallback = (error, streakResults, fields) => {
                if (error) {
                    console.error("Error getting streak:", error);
                    return res.status(500).json({ message: "Internal server error." });
                }

                res.locals.existingStreak = streakResults[0];
                next();
            };

            model.selectByUserId(streakData, streakCallback);
        } else {
            next();
        }
    }

    model.checkStreakExists(data, callback);
}

//////////////////////////////////////////////////////
// UPDATE STREAK
//////////////////////////////////////////////////////
module.exports.updateStreak = (req, res, next) => {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format

    let currentStreak = 1;
    let longestStreak = 1;

    if (res.locals.streakExists) {
        const lastActivity = res.locals.existingStreak.last_activity_date;
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        // Check if last activity was yesterday (consecutive)
        if (lastActivity === yesterdayStr) {
            currentStreak = res.locals.existingStreak.current_streak + 1;
            longestStreak = Math.max(currentStreak, res.locals.existingStreak.longest_streak);
        }
        // Check if last activity was today (already updated today)
        else if (lastActivity === today) {
            return res.status(409).json({
                message: "Streak already updated today. Come back tomorrow!"
            });
        }
        // Streak broken (last activity was before yesterday)
        else {
            currentStreak = 1;
            longestStreak = res.locals.existingStreak.longest_streak;
        }
    }

    const data = {
        user_id: req.params.userId,
        current_streak: currentStreak,
        longest_streak: longestStreak,
        last_activity_date: today
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error updateStreak:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.user_id = parseInt(req.params.userId);
        res.locals.current_streak = currentStreak;
        res.locals.longest_streak = longestStreak;
        res.locals.last_activity_date = today;
        res.locals.streak_status = currentStreak > 1 ? "Streak continued! 🔥" : "Streak started!";
        next();
    }

    if (res.locals.streakExists) {
        model.updateStreak(data, callback);
    } else {
        model.insertStreak(data, callback);
    }
}