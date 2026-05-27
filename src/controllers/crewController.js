const model = require("../models/crewModel.js");
const userModel = require("../models/userModel.js");

//////////////////////////////////////////////////////
// GET ALL CREWS
//////////////////////////////////////////////////////
module.exports.getAllCrews = (req, res, next) => {
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getAllCrews:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.crews = results;
        next();
    }

    model.selectAll(callback);
}

//////////////////////////////////////////////////////
// GET CREW BY ID
//////////////////////////////////////////////////////
module.exports.getCrewById = (req, res, next) => {
    const data = {
        crew_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getCrewById:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Crew not found." });
        }

        res.locals.crew_id = results[0].crew_id;
        res.locals.crew_name = results[0].crew_name;
        res.locals.leader_id = results[0].leader_id;
        res.locals.leader_name = results[0].leader_name;
        res.locals.crew_description = results[0].crew_description;
        res.locals.total_crew_points = results[0].total_crew_points;
        res.locals.created_at = results[0].created_at;
        next();
    }

    model.selectById(data, callback);
}

//////////////////////////////////////////////////////
// GET CREW MEMBERS
//////////////////////////////////////////////////////
module.exports.getCrewMembers = (req, res, next) => {
    const data = {
        crew_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getCrewMembers:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.members = results;
        next();
    }

    model.selectCrewMembers(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK USER EXISTS
//////////////////////////////////////////////////////
module.exports.checkUserExists = (req, res, next) => {
    // User ID comes from JWT token (res.locals.userId) for protected routes
    const data = {
        user_id: res.locals.userId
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
// MIDDLEWARE: CHECK CREW NAME UNIQUE
//////////////////////////////////////////////////////
module.exports.checkCrewNameUnique = (req, res, next) => {
    if (req.body.crew_name == undefined) {
        return res.status(400).json({ message: "Missing required data." });
    }

    const crewName = req.body.crew_name;

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking crew name:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length > 0) {
            return res.status(409).json({ message: "Crew name already exists." });
        }

        next();
    }

    model.checkCrewNameExists(crewName, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK USER NOT IN ANY CREW
//////////////////////////////////////////////////////
module.exports.checkUserNotInCrew = (req, res, next) => {
    const data = {
        user_id: res.locals.userId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking user crew:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length > 0) {
            return res.status(409).json({
                message: "You are already in a crew: " + results[0].crew_name
            });
        }

        next();
    }

    model.checkUserInCrew(data, callback);
}

//////////////////////////////////////////////////////
// CREATE CREW
//////////////////////////////////////////////////////
module.exports.createCrew = (req, res, next) => {
    if (req.body.crew_description == undefined) {
        return res.status(400).json({ message: "Missing required data." });
    }

    const data = {
        crew_name: req.body.crew_name,
        leader_id: res.locals.userId,
        crew_description: req.body.crew_description
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error createCrew:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.crew_id = results.insertId;
        res.locals.crew_name = data.crew_name;
        res.locals.leader_id = data.leader_id;
        res.locals.crew_description = data.crew_description;

        // Store crew_id for next middleware
        res.locals.newCrewId = results.insertId;
        next();
    }

    model.insertCrew(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: ADD LEADER AS FIRST MEMBER
//////////////////////////////////////////////////////
module.exports.addLeaderAsMember = (req, res, next) => {
    const data = {
        crew_id: res.locals.newCrewId,
        user_id: res.locals.userId,
        role: 'LEADER',
        contribution_points: res.locals.userData.points
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error adding leader as member:", error);
            // Don't fail crew creation if this fails
        }

        next();
    }

    model.insertCrewMember(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK CREW EXISTS
//////////////////////////////////////////////////////
module.exports.checkCrewExists = (req, res, next) => {
    if (req.body.crew_id == undefined) {
        return res.status(400).json({ message: "Missing required data." });
    }

    const data = {
        crew_id: req.body.crew_id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking crew:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Crew not found." });
        }

        res.locals.crewData = results[0];
        next();
    }

    model.selectById(data, callback);
}

//////////////////////////////////////////////////////
// JOIN CREW
//////////////////////////////////////////////////////
module.exports.joinCrew = (req, res, next) => {
    const data = {
        crew_id: req.body.crew_id,
        user_id: res.locals.userId,
        role: 'MEMBER',
        contribution_points: res.locals.userData.points
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error joinCrew:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.crew_member_id = results.insertId;
        res.locals.user_id = res.locals.userId;
        res.locals.crew_id = req.body.crew_id;
        res.locals.crew_name = res.locals.crewData.crew_name;
        res.locals.role = 'MEMBER';
        next();
    }

    model.insertCrewMember(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: UPDATE CREW TOTAL POINTS
//////////////////////////////////////////////////////
module.exports.updateCrewTotalPoints = (req, res, next) => {
    const data = {
        crew_id: req.body.crew_id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error updating crew points:", error);
            // Don't fail if this fails
        }

        next();
    }

    model.updateCrewPoints(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK USER IN SPECIFIC CREW
//////////////////////////////////////////////////////
module.exports.checkUserInThisCrew = (req, res, next) => {
    const data = {
        user_id: req.params.userId,
        crew_id: req.params.crewId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking crew membership:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "You are not a member of this crew." });
        }

        next();
    }

    model.checkUserInSpecificCrew(data, callback);
}

//////////////////////////////////////////////////////
// LEAVE CREW
//////////////////////////////////////////////////////
module.exports.leaveCrew = (req, res, next) => {
    const data = {
        user_id: req.params.userId,
        crew_id: req.params.crewId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error leaveCrew:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({ message: "Crew membership not found." });
        }

        res.status(204).send();
    }

    model.deleteCrewMember(data, callback);
}

//////////////////////////////////////////////////////
// MIDDLEWARE: CHECK IS CREW LEADER
//////////////////////////////////////////////////////
module.exports.checkIsCrewLeader = (req, res, next) => {
    const data = {
        crew_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking crew leader:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Crew not found." });
        }

        // Check if user making request is the leader
        if (results[0].leader_id !== parseInt(req.body.user_id)) {
            return res.status(403).json({ message: "Forbidden: Only the crew leader can do this." });
        }

        res.locals.crewData = results[0];
        next();
    }

    model.selectById(data, callback);
}

//////////////////////////////////////////////////////
// UPDATE CREW
//////////////////////////////////////////////////////
module.exports.updateCrew = (req, res, next) => {
    if (req.body.crew_name == undefined ||
        req.body.crew_description == undefined ||
        req.body.user_id == undefined) {
        return res.status(400).json({ message: "Missing required data." });
    }

    const data = {
        crew_name: req.body.crew_name,
        crew_description: req.body.crew_description,
        crew_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error updateCrew:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        res.locals.crew_id = parseInt(req.params.id);
        res.locals.crew_name = data.crew_name;
        res.locals.crew_description = data.crew_description;
        next();
    }

    model.updateById(data, callback);
}

//////////////////////////////////////////////////////
// DELETE CREW
//////////////////////////////////////////////////////
module.exports.deleteCrew = (req, res, next) => {
    if (req.body.user_id == undefined) {
        return res.status(400).json({ message: "Missing required data." });
    }

    const data = {
        crew_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error deleteCrew:", error);
            return res.status(500).json({ message: "Internal server error." });
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({ message: "Crew not found." });
        }

        res.status(204).send();
    }

    model.deleteById(data, callback);
}

//////////////////////////////////////////////////////
// GET PROFILE CREW (for /me/profile chain)
// Saves user's crew data to res.locals.crew
//////////////////////////////////////////////////////
module.exports.getProfileCrew = (req, res, next) => {
    const data = {
        user_id: res.locals.userId // From verified JWT token
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getProfileCrew:", error);
            // Don't fail profile, just set null
            res.locals.crew = null;
            return next();
        }

        if (results.length === 0) {
            // User is not in any crew
            res.locals.crew = null;
        } else {
            res.locals.crew = {
                crew_id: results[0].crew_id,
                crew_name: results[0].crew_name,
                total_crew_points: results[0].total_crew_points,
                role: results[0].role,
                contribution_points: results[0].contribution_points,
                joined_at: results[0].joined_at
            };
        }

        next();
    }

    model.selectUserCrew(data, callback);
}