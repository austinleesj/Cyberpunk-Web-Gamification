//////////////////////////////////////////////////////
// IMPORT MODULES
//////////////////////////////////////////////////////
const express = require("express");
const router = express.Router();

//////////////////////////////////////////////////////
// IMPORT CONTROLLERS & MIDDLEWARES
//////////////////////////////////////////////////////
const userController = require('../controllers/userController');
const jwtMiddleware = require('../middleware/jwtMiddleware');
const bcryptMiddleware = require('../middleware/bcryptMiddleware');

//////////////////////////////////////////////////////
// IMPORT ROUTE GROUPS
//////////////////////////////////////////////////////
const userRoutes = require('./userRoutes');
const challengeRoutes = require('./challengeRoutes');
const cyberwareRoutes = require('./cyberwareRoutes');
const achievementRoutes = require('./achievementRoutes');
const crewRoutes = require('./crewRoutes');
const streetCredRoutes = require('./streetCredRoutes');
const streakRoutes = require('./streakRoutes');
const leaderboardRoutes = require('./leaderboardRoutes');
const duelRoutes = require('./duelRoutes');

//////////////////////////////////////////////////////
// AUTHENTICATION ROUTES
//////////////////////////////////////////////////////
router.post("/register",
    userController.checkUsernameOrEmailExist,
    bcryptMiddleware.hashPassword,
    userController.register,
    jwtMiddleware.generateToken,
    jwtMiddleware.generateRefreshToken,
    userController.saveRefreshToken,
    jwtMiddleware.sendTokens
);

router.post("/login",
    userController.login,
    bcryptMiddleware.comparePassword,
    jwtMiddleware.generateToken,
    jwtMiddleware.generateRefreshToken,
    userController.saveRefreshToken,
    jwtMiddleware.sendTokens
);

//////////////////////////////////////////////////////
// ATTACH ROUTE GROUPS
//////////////////////////////////////////////////////
router.use("/users", userRoutes);
router.use("/challenges", challengeRoutes);
router.use("/cyberware", cyberwareRoutes);
router.use("/achievements", achievementRoutes);
router.use("/crews", crewRoutes);
router.use("/streetcred", streetCredRoutes);
router.use("/streaks", streakRoutes);
router.use("/leaderboard", leaderboardRoutes);
router.use("/duel", duelRoutes);

module.exports = router;