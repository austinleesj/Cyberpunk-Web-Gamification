const model = require("../models/leaderboardModel.js");

//////////////////////////////////////////////////////
// GET TOP USERS LEADERBOARD
//////////////////////////////////////////////////////
module.exports.getTopUsers = (req, res, next) => {
    // Get limit from query parameter, default to 10, max 100
    let limit = parseInt(req.query.limit) || 10;
    if (limit > 100) limit = 100;
    if (limit < 1) limit = 10;

    const data = {
        limit: limit
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getTopUsers:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        // Add position/rank numbers
        const rankedUsers = results.map((user, index) => ({
            position: index + 1,
            ...user
        }));

        res.locals.leaderboard = rankedUsers;
        res.locals.total_shown = rankedUsers.length;
        next();
    }

    model.selectTopUsers(data, callback);
}

//////////////////////////////////////////////////////
// GET TOP CREWS LEADERBOARD
//////////////////////////////////////////////////////
module.exports.getTopCrews = (req, res, next) => {
    // Get limit from query parameter, default to 10, max 100
    let limit = parseInt(req.query.limit) || 10;
    if (limit > 100) limit = 100;
    if (limit < 1) limit = 10;

    const data = {
        limit: limit
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getTopCrews:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        // Add position/rank numbers
        const rankedCrews = results.map((crew, index) => ({
            position: index + 1,
            ...crew
        }));

        res.locals.leaderboard = rankedCrews;
        res.locals.total_shown = rankedCrews.length;
        next();
    }

    model.selectTopCrews(data, callback);
}

//////////////////////////////////////////////////////
// GET TOP USERS BY ACHIEVEMENTS
//////////////////////////////////////////////////////
module.exports.getTopByAchievements = (req, res, next) => {
    // Get limit from query parameter, default to 10, max 100
    let limit = parseInt(req.query.limit) || 10;
    if (limit > 100) limit = 100;
    if (limit < 1) limit = 10;

    const data = {
        limit: limit
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getTopByAchievements:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        // Add position/rank numbers
        const rankedUsers = results.map((user, index) => ({
            position: index + 1,
            ...user
        }));

        res.locals.leaderboard = rankedUsers;
        res.locals.total_shown = rankedUsers.length;
        next();
    }

    model.selectTopByAchievements(data, callback);
}

//////////////////////////////////////////////////////
// GET USER'S POSITION IN LEADERBOARD
//////////////////////////////////////////////////////
module.exports.getUserPosition = (req, res, next) => {
    const data = {
        user_id: req.params.userId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getUserPosition:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "User not found." });
        }

        res.locals.user_id = parseInt(req.params.userId);
        res.locals.leaderboard_position = results[0].position;
        next();
    }

    model.getUserPosition(data, callback);
}

//////////////////////////////////////////////////////
// GET CREW'S POSITION IN LEADERBOARD
//////////////////////////////////////////////////////
module.exports.getCrewPosition = (req, res, next) => {
    const data = {
        crew_id: req.params.crewId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getCrewPosition:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Crew not found." });
        }

        res.locals.crew_id = parseInt(req.params.crewId);
        res.locals.leaderboard_position = results[0].position;
        next();
    }

    model.getCrewPosition(data, callback);
}