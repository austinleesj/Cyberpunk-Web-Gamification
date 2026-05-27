const model = require("../models/challengeModel.js");

//////////////////////////////////////////////////////
// CREATE CHALLENGE CONTROLLER (Question 5)
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.createChallenge = (req, res, next) => {
    // Status 400: POSTMAN INPUT CHECK (Request Body)
    if (req.body.description == undefined || req.body.points == undefined) {
        res.status(400).json({ message: "Missing required data." });
        return;
    }

    // userId comes from verified JWT token (set by jwt.verifyToken middleware)
    const userId = res.locals.userId;

    // Creating a Data Object for your Model use
    const data = {
        description: req.body.description,
        creator_id: userId,
        points: req.body.points
    }

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error createChallenge:", error);
            return res.status(500).json({ message: "Internal server error." });
        }
        else {
            // Set challenge data directly on res.locals so it's accessible in response
            res.locals.challenge = {
                challenge_id: results.insertId,
                description: data.description,
                creator_id: data.creator_id,
                points: data.points,
                difficulty_id: req.body.difficulty_id || 1,
                created_at: new Date()
            };
            next();
        }
    }

    model.insertChallenge(data, callback);
}

//////////////////////////////////////////////////////
// GET ALL CHALLENGES
//////////////////////////////////////////////////////
module.exports.getAllChallenges = (req, res, next) => {
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error readAllChallenges:", error);
            res.status(500).json(error);
        }
        else {
            res.locals.challenges = results;
            next();
        }
    }

    model.selectAll(callback);
}

//////////////////////////////////////////////////////
// DELETE CHALLENGE BY ID
//////////////////////////////////////////////////////
module.exports.deleteChallengeById = (req, res, next) => {
    const data = {
        challenge_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error deleteChallenge:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.affectedRows == 0) {
            return res.status(404).json({ message: "Challenge not found." });
        }
        else {
            res.status(204).send();
        }
    }

    model.deleteById(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK CHALLENGE OWNERSHIP (Question 8)
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.checkChallengeOwnership = (req, res, next) => {
    // userId comes from verified JWT token (set by jwt.verifyToken middleware)
    const userId = res.locals.userId;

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

        if (results[0].creator_id !== userId) {
            return res.status(403).json({ message: "Forbidden: You are not the creator of this challenge." });
        }

        next();
    };

    model.selectById(data, callback);
}

//////////////////////////////////////////////////////
// UPDATE CHALLENGE BY ID CONTROLLER (Question 8)
// userId comes from res.locals.userId (set by jwt.verifyToken)
//////////////////////////////////////////////////////
module.exports.updateChallengeById = (req, res, next) => {
    // Validate required fields
    if (req.body.description == undefined || req.body.points == undefined) {
        return res.status(400).json({ message: "Missing required data." });
    }

    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const data = {
        description: req.body.description,
        points: req.body.points,
        challenge_id: req.params.id
    }

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error updateChallenge:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.challenge_id = parseInt(data.challenge_id);
        res.locals.description = data.description;
        res.locals.creator_id = userId;
        res.locals.points = data.points;
        next();
    }

    model.updateById(data, callback);
}

//////////////////////////////////////////////////////
// GET CHALLENGE DETAIL BY ID (for /challenges/:id/detail chain)
// Saves challenge data to res.locals.challenge
//////////////////////////////////////////////////////
module.exports.getChallengeDetailById = (req, res, next) => {
    const data = {
        challenge_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getChallengeDetailById:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Challenge not found." });
        }

        // Store challenge data for aggregated response
        res.locals.challenge = results[0];
        // Store challenge_id for next middleware to use
        res.locals.challengeId = results[0].challenge_id;
        next();
    };

    model.selectDetailById(data, callback);
}
