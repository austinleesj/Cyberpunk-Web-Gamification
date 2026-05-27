const model = require("../models/completionModel.js");
const userModel = require("../models/userModel.js");
const challengeModel = require("../models/challengeModel.js");

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK CHALLENGE EXISTS (Question 9)
//////////////////////////////////////////////////////
module.exports.checkChallengeExists = (req, res, next) => {
    // Validate details field
    if (req.body.details == undefined) {
        return res.status(400).json({ message: "Missing required data." });
    }

    const data = {
        challenge_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking challenge:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Challenge not found." });
        }

        res.locals.challengeData = results[0];
        next();
    };

    challengeModel.selectById(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK USER EXISTS
// Loads user data using userId from token
//////////////////////////////////////////////////////
module.exports.checkUserExists = (req, res, next) => {
    const userId = res.locals.userId;
    const userData = { user_id: userId };

    const callback = (userError, userResults) => {
        if (userError) {
            console.error("Error checking user:", userError);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (userResults.length === 0) {
            return res.status(404).json({ message: "User not found." });
        }

        res.locals.userData = userResults[0];
        next();
    };

    userModel.selectById(userData, callback);
}

//////////////////////////////////////////////////////
// CREATE COMPLETION CONTROLLER (Question 9)
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.createCompletion = (req, res, next) => {
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const data = {
        challenge_id: req.params.id,
        user_id: userId,
        details: req.body.details
    }

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error createCompletion:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.complete_id = results.insertId;
        res.locals.challenge_id = parseInt(data.challenge_id);
        res.locals.user_id = data.user_id;
        res.locals.details = data.details;
        next();
    }

    model.insertCompletion(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: UPDATE USER POINTS (Question 9)
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.updateUserPoints = (req, res, next) => {
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const currentPoints = res.locals.userData.points;
    const challengePoints = res.locals.challengeData.points;
    const newPoints = currentPoints + challengePoints;

    const updateData = {
        username: res.locals.userData.username,
        points: newPoints,
        user_id: userId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error updating user points:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        // Store updated points for response
        res.locals.newPoints = newPoints;
        res.locals.pointsEarned = challengePoints;
        next();
    };

    userModel.updateById(updateData, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: UPDATE TOTAL POINTS EARNED (Question 9 FIX)
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.updateTotalPointsEarned = (req, res, next) => {
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const challengePoints = res.locals.challengeData.points;

    const updateData = {
        points_to_add: challengePoints,
        user_id: userId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error updating total points:", error);
            // Don't fail completion if this fails
        }
        next();
    };

    userModel.updateTotalPointsEarned(updateData, callback);
}

//////////////////////////////////////////////////////
// GET COMPLETIONS BY CHALLENGE ID
//////////////////////////////////////////////////////
module.exports.getCompletionsByChallengeId = (req, res, next) => {
    const data = {
        challenge_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getCompletionsByChallengeId:", error);
            return res.status(500).json(error);
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "No user attempts found for this challenge"
            });
        }

        res.locals.completions = results;
        next();
    };

    model.selectByChallengeId(data, callback);
};
