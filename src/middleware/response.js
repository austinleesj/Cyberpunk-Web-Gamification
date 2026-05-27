module.exports.withMessage = function (message, status) {
    return function (req, res, next) {
        res.locals.message = message;
        if (status) res.locals.status = status;
        next();
    }
}

module.exports.withDynamicMessage = function (builderFn, status) {
    return function (req, res, next) {
        if (typeof builderFn === 'function') {
            res.locals.message = builderFn(req, res);
        }
        if (status != null) res.locals.status = status;
        next()
    }
}

module.exports.sendResponse = function (req, res) {
    const status = res.locals.status || 200;
    const message = res.locals.message || "Success";


    const data = { ...res.locals };
    delete data.message;
    delete data.status;

    res.status(status).json({ message, data })
};

// Send profile data with all related information
// Aggregates user, rank, achievements, streak, inventory, equipment, crew
module.exports.sendProfileResponse = function (req, res) {
    res.status(200).json({
        message: "Profile retrieved successfully.",
        data: {
            user: res.locals.profileUser || null,
            rank: res.locals.rank || null,
            achievements: res.locals.achievements || [],
            streak: res.locals.streak || null,
            inventory: res.locals.inventory || [],
            equipped: res.locals.equipped || [],
            crew: res.locals.crew || null
        }
    });
};

// Send shop data with optional user points
// Includes user balance if authenticated
module.exports.sendShopResponse = function (req, res) {
    res.status(200).json({
        message: "Shop data retrieved successfully.",
        data: {
            cyberware: res.locals.cyberware || [],
            userPoints: res.locals.userPoints || null
        }
    });
};

// Send aggregated challenge detail response
// Returns challenge details, reviews, average rating, and current user info
module.exports.sendChallengeDetailResponse = function (req, res) {
    res.status(200).json({
        message: "Challenge detail retrieved successfully.",
        data: {
            challenge: res.locals.challenge || null,
            reviews: res.locals.reviews || [],
            averageRating: res.locals.averageRating || { average_rating: 0, review_count: 0 },
            currentUserId: res.locals.userId || null
        }
    });
};

// Send token response for refresh endpoint
// Returns only the new access token
module.exports.sendTokenResponse = function (req, res) {
    res.status(200).json({
        message: "Token refreshed successfully.",
        token: res.locals.token
    });
};
