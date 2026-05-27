// Import modules
require("dotenv").config();
const jwt = require("jsonwebtoken");

// JWT configuration from environment
const secretKey = process.env.JWT_SECRET_KEY;
const tokenDuration = process.env.JWT_EXPIRES_IN;
const tokenAlgorithm = process.env.JWT_ALGORITHM;
const refreshSecretKey = process.env.JWT_REFRESH_SECRET_KEY;
const refreshTokenDuration = process.env.JWT_REFRESH_EXPIRES_IN;

// Generate access token for register and login routes
// Creates JWT with userId and timestamp
module.exports.generateToken = (req, res, next) => {
  const payload = {
    userId: res.locals.userId,
    timestamp: new Date()
  };

  const options = {
    algorithm: tokenAlgorithm,
    expiresIn: tokenDuration,
  };

  const callback = (err, token) => {
    if (err) {
      console.error("Error jwt:", err);
      res.status(500).json(err);
    } else {
      res.locals.token = token;
      next();
    }
  };

  const token = jwt.sign(payload, secretKey, options, callback);
};

// Generate refresh token for persistent authentication
// Long-lived token (7 days) for automatic access token renewal
module.exports.generateRefreshToken = (req, res, next) => {
  const payload = {
    userId: res.locals.userId,
    timestamp: new Date()
  };

  const options = {
    algorithm: tokenAlgorithm,
    expiresIn: refreshTokenDuration,
  };

  const callback = (err, refreshToken) => {
    if (err) {
      console.error("Error generating refresh token:", err);
      res.status(500).json(err);
    } else {
      res.locals.refreshToken = refreshToken;
      next();
    }
  };

  const refreshToken = jwt.sign(payload, refreshSecretKey, options, callback);
};

// Send both access and refresh tokens in response
// Called after successful login or registration
module.exports.sendTokens = (req, res, next) => {
  res.status(200).json({
    message: res.locals.message,
    token: res.locals.token,
    refreshToken: res.locals.refreshToken
  });
};

// Send only access token in response
// Original version before refresh token implementation
module.exports.sendToken = (req, res, next) => {
  res.status(200).json({
    message: res.locals.message,
    token: res.locals.token
  });
};

// Verify JWT token and extract userId
// Used in protected routes to authenticate requests
module.exports.verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.substring(7);

  if (!token) {
    return res.status(401).json({ error: "No token provided" });
  }

  const callback = (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: "Invalid token" });
    }

    res.locals.userId = decoded.userId;
    res.locals.tokenTimestamp = decoded.timestamp;

    next();
  };

  jwt.verify(token, secretKey, callback);
};

// Optional token verification
// Continues even if no token provided, sets userId to null
module.exports.verifyTokenOptional = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // No token provided - continue without userId
    res.locals.userId = null;
    return next();
  }

  const token = authHeader.substring(7);

  if (!token) {
    res.locals.userId = null;
    return next();
  }

  const callback = (err, decoded) => {
    if (err) {
      // Invalid token - continue without userId
      res.locals.userId = null;
      return next();
    }

    res.locals.userId = decoded.userId;
    res.locals.tokenTimestamp = decoded.timestamp;
    next();
  };

  jwt.verify(token, secretKey, callback);
};

// Verify refresh token for token renewal
// Validates refresh token using separate secret key
module.exports.verifyRefreshToken = (req, res, next) => {
  const refreshToken = req.body.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({ error: "No refresh token provided" });
  }

  const callback = (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: "Invalid refresh token" });
    }

    res.locals.userId = decoded.userId;
    res.locals.refreshToken = refreshToken;
    next();
  };

  jwt.verify(refreshToken, refreshSecretKey, callback);
};