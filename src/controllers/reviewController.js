// Import the review model
const reviewModel = require('../models/reviewModel');

//=====================================================================================
// MIDDLEWARE: CHECK EXISTING REVIEW
// Checks if user has already reviewed this challenge
//=====================================================================================
module.exports.checkExistingReview = (req, res, next) => {
    const userId = res.locals.userId;
    const challengeId = req.body.challenge_id;

    const callback = (err, results) => {
        if (err) {
            console.error('Error checking existing review:', err);
            return res.status(500).json({ message: 'Database error' });
        }

        if (results.length > 0) {
            return res.status(409).json({
                message: 'You have already reviewed this challenge. Please edit your existing review instead.'
            });
        }

        next();
    };

    reviewModel.checkExistingReview(challengeId, userId, callback);
};

//=====================================================================================
// CREATE REVIEW
// Handle creation of a new review
// userId comes from res.locals.userId (set by jwt.verifyToken)
//=====================================================================================
module.exports.createReview = (req, res, next) => {
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    const reviewData = {
        challenge_id: req.body.challenge_id,
        user_id: userId,
        rating: req.body.rating,
        review_text: req.body.review_text || ''
    };

    // Validate rating (must be between 1 and 5)
    if (!reviewData.rating || reviewData.rating < 1 || reviewData.rating > 5) {
        return res.status(400).json({
            message: 'Rating must be between 1 and 5'
        });
    }

    // Validate required fields
    if (!reviewData.challenge_id) {
        return res.status(400).json({
            message: 'Challenge ID is required'
        });
    }

    const callback = (err, results) => {
        if (err) {
            console.error('Error creating review:', err);
            return res.status(500).json({ message: 'Failed to create review' });
        }

        res.locals.reviewId = results.insertId;
        res.locals.challenge_id = reviewData.challenge_id;
        next();
    };

    reviewModel.createReview(reviewData, callback);
};

//=====================================================================================
// MIDDLEWARE: GET REVIEWS AFTER CREATE
// Fetches updated reviews for the challenge
//=====================================================================================
module.exports.getReviewsAfterCreate = (req, res, next) => {
    const challengeId = res.locals.challenge_id;

    const callback = (err, reviews) => {
        if (err) {
            console.error('Error fetching reviews:', err);
            res.locals.reviews = [];
            return next();
        }

        res.locals.reviews = reviews;
        next();
    };

    reviewModel.getReviewsByChallengeId(challengeId, callback);
};

//=====================================================================================
// MIDDLEWARE: GET AVERAGE RATING AFTER CREATE
// Fetches updated average rating for the challenge
//=====================================================================================
module.exports.getAverageRatingAfterCreate = (req, res, next) => {
    const challengeId = res.locals.challenge_id;

    const callback = (err, ratingResults) => {
        if (err) {
            console.error('Error fetching rating:', err);
            res.locals.averageRating = { average_rating: 0, review_count: 0 };
            return next();
        }

        const averageRating = {
            average_rating: ratingResults && ratingResults.length > 0 ? ratingResults[0].average_rating : 0,
            review_count: ratingResults && ratingResults.length > 0 ? ratingResults[0].review_count : 0
        };

        res.locals.averageRating = averageRating;
        next();
    };

    reviewModel.getAverageRating(challengeId, callback);
};

//=====================================================================================
// GET ALL REVIEWS
// Retrieve all reviews from the database
//=====================================================================================
module.exports.getAllReviews = (req, res, next) => {
    reviewModel.getAllReviews((err, results) => {
        if (err) {
            console.error('Error fetching reviews:', err);
            return res.status(500).json({ message: 'Failed to retrieve reviews' });
        }

        res.locals.data = results;
        next();
    });
};

//=====================================================================================
// GET REVIEWS BY CHALLENGE ID
// Retrieve all reviews for a specific challenge
//=====================================================================================
module.exports.getReviewsByChallengeId = (req, res, next) => {
    const challengeId = req.params.challengeId;

    reviewModel.getReviewsByChallengeId(challengeId, (err, results) => {
        if (err) {
            console.error('Error fetching reviews for challenge:', err);
            return res.status(500).json({ message: 'Failed to retrieve reviews' });
        }

        res.locals.data = results;
        next();
    });
};

//=====================================================================================
// GET REVIEW BY ID
// Retrieve a specific review
//=====================================================================================
module.exports.getReviewById = (req, res, next) => {
    const reviewId = req.params.id;

    reviewModel.getReviewById(reviewId, (err, results) => {
        if (err) {
            console.error('Error fetching review:', err);
            return res.status(500).json({ message: 'Failed to retrieve review' });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: 'Review not found' });
        }

        res.locals.data = results[0];
        next();
    });
};

//=====================================================================================
// GET REVIEWS BY USER ID
// Retrieve all reviews by a specific user
//=====================================================================================
module.exports.getReviewsByUserId = (req, res, next) => {
    const userId = req.params.userId;

    reviewModel.getReviewsByUserId(userId, (err, results) => {
        if (err) {
            console.error('Error fetching user reviews:', err);
            return res.status(500).json({ message: 'Failed to retrieve reviews' });
        }

        res.locals.data = results;
        next();
    });
};

//=====================================================================================
// UPDATE REVIEW
// Update an existing review (with ownership check)
//=====================================================================================
module.exports.updateReview = (req, res, next) => {
    const reviewId = req.params.id;
    const reviewData = {
        rating: req.body.rating,
        review_text: req.body.review_text || ''
    };

    // Validate rating
    if (!reviewData.rating || reviewData.rating < 1 || reviewData.rating > 5) {
        return res.status(400).json({
            message: 'Rating must be between 1 and 5'
        });
    }

    // Update the review
    reviewModel.updateReview(reviewId, reviewData, (err, results) => {
        if (err) {
            console.error('Error updating review:', err);
            return res.status(500).json({ message: 'Failed to update review' });
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({ message: 'Review not found' });
        }

        // Fetch updated reviews and rating for this challenge
        const challengeId = req.body.challenge_id;
        if (challengeId) {
            reviewModel.getReviewsByChallengeId(challengeId, (err, reviews) => {
                if (err) {
                    res.locals.data = { id: reviewId, ...reviewData };
                    return next();
                }

                reviewModel.getAverageRating(challengeId, (err, ratingResults) => {
                    const averageRating = {
                        average_rating: ratingResults && ratingResults.length > 0 ? ratingResults[0].average_rating : 0,
                        review_count: ratingResults && ratingResults.length > 0 ? ratingResults[0].review_count : 0
                    };

                    res.locals.data = {
                        id: reviewId,
                        reviews: reviews,
                        averageRating: averageRating
                    };
                    next();
                });
            });
        } else {
            res.locals.data = { id: reviewId, ...reviewData };
            next();
        }
    });
};

//=====================================================================================
// DELETE REVIEW
// Delete a review (with ownership check)
//=====================================================================================
module.exports.deleteReview = (req, res, next) => {
    const reviewId = req.params.id;
    const challengeId = req.body.challenge_id;

    reviewModel.deleteReview(reviewId, (err, results) => {
        if (err) {
            console.error('Error deleting review:', err);
            return res.status(500).json({ message: 'Failed to delete review' });
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({ message: 'Review not found' });
        }

        // Fetch updated reviews and rating for this challenge
        if (challengeId) {
            reviewModel.getReviewsByChallengeId(challengeId, (err, reviews) => {
                if (err) {
                    return res.status(200).json({ message: 'Review deleted successfully' });
                }

                reviewModel.getAverageRating(challengeId, (err, ratingResults) => {
                    const averageRating = {
                        average_rating: ratingResults && ratingResults.length > 0 ? ratingResults[0].average_rating : 0,
                        review_count: ratingResults && ratingResults.length > 0 ? ratingResults[0].review_count : 0
                    };

                    return res.status(200).json({
                        message: 'Review deleted successfully',
                        data: {
                            reviews: reviews,
                            averageRating: averageRating
                        }
                    });
                });
            });
        } else {
            return res.status(200).json({ message: 'Review deleted successfully' });
        }
    });
};

//=====================================================================================
// CHECK REVIEW OWNERSHIP
// Middleware to verify that the user owns the review they're trying to modify
// userId comes from res.locals.userId (set by jwt.verifyToken)
//=====================================================================================
module.exports.checkReviewOwnership = (req, res, next) => {
    const reviewId = req.params.id;
    // userId comes from verified JWT token
    const userId = res.locals.userId;

    reviewModel.getReviewById(reviewId, (err, results) => {
        if (err) {
            console.error('Error checking review ownership:', err);
            return res.status(500).json({ message: 'Database error' });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: 'Review not found' });
        }

        const review = results[0];

        if (review.user_id !== userId) {
            return res.status(403).json({
                message: 'You can only modify your own reviews'
            });
        }

        next();
    });
};

//=====================================================================================
// GET AVERAGE RATING
// Calculate and return the average rating for a challenge
//=====================================================================================
module.exports.getAverageRating = (req, res, next) => {
    const challengeId = req.params.challengeId;

    reviewModel.getAverageRating(challengeId, (err, results) => {
        if (err) {
            console.error('Error calculating average rating:', err);
            return res.status(500).json({ message: 'Failed to calculate rating' });
        }

        const data = {
            challenge_id: challengeId,
            average_rating: results[0].average_rating || 0,
            review_count: results[0].review_count || 0
        };

        res.locals.data = data;
        next();
    });
};

//=====================================================================================
// GET DETAIL REVIEWS (for /challenges/:id/detail chain)
// Uses res.locals.challengeId from previous middleware
// Saves reviews to res.locals.reviews
//=====================================================================================
module.exports.getDetailReviews = (req, res, next) => {
    const challengeId = res.locals.challengeId;

    reviewModel.getReviewsByChallengeId(challengeId, (err, results) => {
        if (err) {
            console.error('Error getDetailReviews:', err);
            // Don't fail the chain, just set empty reviews
            res.locals.reviews = [];
            return next();
        }

        res.locals.reviews = results || [];
        next();
    });
};

//=====================================================================================
// GET DETAIL AVERAGE RATING (for /challenges/:id/detail chain)
// Uses res.locals.challengeId from previous middleware
// Saves average rating to res.locals.averageRating
//=====================================================================================
module.exports.getDetailAverageRating = (req, res, next) => {
    const challengeId = res.locals.challengeId;

    reviewModel.getAverageRating(challengeId, (err, results) => {
        if (err) {
            console.error('Error getDetailAverageRating:', err);
            // Don't fail the chain, just set default values
            res.locals.averageRating = {
                average_rating: 0,
                review_count: 0
            };
            return next();
        }

        res.locals.averageRating = {
            average_rating: results[0].average_rating || 0,
            review_count: results[0].review_count || 0
        };
        next();
    });
};
