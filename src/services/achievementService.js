const achievementModel = require("../models/achievementModel.js");
const userModel = require("../models/userModel.js");

//////////////////////////////////////////////////////
// ACHIEVEMENT SERVICE
// Contains achievement checking and unlocking logic
//////////////////////////////////////////////////////

//////////////////////////////////////////////////////
// CHECK ALL ACHIEVEMENTS FOR USER
// Coordinates all achievement checks
//////////////////////////////////////////////////////
module.exports.checkAllAchievements = (userId, callback) => {
    const data = { user_id: userId };

    // Check challenges completed
    achievementModel.selectChallengesCompletedCount(data, (error, results) => {
        if (!error && results && results.length > 0) {
            const count = results[0].count;

            // Achievement 1: First Steps (1 challenge)
            if (count >= 1) {
                unlockIfNotExists(userId, 1, () => { });
            }
        }

        // Check streak days
        achievementModel.selectUserStreak(data, (error, results) => {
            if (!error && results && results.length > 0) {
                const streak = results[0].current_streak;

                // Achievement 2: Dedicated (7 days)
                if (streak >= 7) {
                    unlockIfNotExists(userId, 2, () => { });
                }
            }

            // Check cyberware owned
            achievementModel.selectCyberwareCount(data, (error, results) => {
                if (!error && results && results.length > 0) {
                    const count = results[0].count;

                    // Achievement 3: Shopaholic (5 cyberware)
                    if (count >= 5) {
                        unlockIfNotExists(userId, 3, () => { });
                    }

                    // Achievement 4: Chrome Collector (10 cyberware)
                    if (count >= 10) {
                        unlockIfNotExists(userId, 4, () => { });
                    }
                }

                // Check crew status
                achievementModel.selectUserCrewInfo(data, (error, results) => {
                    if (!error && results && results.length > 0) {
                        const crew = results[0];
                        const isLeader = crew.leader_id == userId;

                        // Achievement 5: Team Player (joined a crew)
                        unlockIfNotExists(userId, 5, () => { });

                        // Achievement 6: Leader (created a crew)
                        if (isLeader) {
                            unlockIfNotExists(userId, 6, () => { });
                        }
                    }

                    // Check total points
                    achievementModel.selectUserTotalPoints(data, (error, results) => {
                        if (!error && results && results.length > 0) {
                            const totalPoints = results[0].total_points_earned;

                            // Achievement 8: Point Hoarder (1000 points)
                            if (totalPoints >= 1000) {
                                unlockIfNotExists(userId, 8, () => { });
                            }
                        }

                        // All checks done
                        callback();
                    });
                });
            });
        });
    });
};

//////////////////////////////////////////////////////
// UNLOCK ACHIEVEMENT IF NOT EXISTS
// Helper function to unlock achievement
//////////////////////////////////////////////////////
function unlockIfNotExists(userId, achievementId, callback) {
    const checkData = {
        user_id: userId,
        achievement_id: achievementId
    };

    achievementModel.checkUserHasAchievement(checkData, (error, results) => {
        if (error || (results && results.length > 0)) {
            // Already unlocked or error
            return callback();
        }

        // Unlock the achievement
        const insertData = {
            user_id: userId,
            achievement_id: achievementId
        };

        achievementModel.insertUserAchievement(insertData, (error, results) => {
            if (!error) {
                // Award bonus points
                awardBonus(userId, achievementId, callback);
            } else {
                callback();
            }
        });
    });
}

//////////////////////////////////////////////////////
// AWARD ACHIEVEMENT BONUS POINTS
// Updates user points when achievement is unlocked
//////////////////////////////////////////////////////
function awardBonus(userId, achievementId, callback) {
    const data = { achievement_id: achievementId };

    achievementModel.selectById(data, (error, results) => {
        if (error || !results || results.length === 0) {
            return callback();
        }

        const bonusPoints = results[0].points_reward;
        const userData = { user_id: userId };

        userModel.selectById(userData, (error, userResults) => {
            if (error || !userResults || userResults.length === 0) {
                return callback();
            }

            const user = userResults[0];
            const updateData = {
                username: user.username,
                points: user.points + bonusPoints,
                user_id: userId
            };

            userModel.updateById(updateData, (updateError) => {
                if (!updateError) {
                    // Also update total points earned
                    const totalData = {
                        points_to_add: bonusPoints,
                        user_id: userId
                    };

                    userModel.updateTotalPointsEarned(totalData, callback);
                } else {
                    callback();
                }
            });
        });
    });
}
