// Import modules
require("dotenv").config();
const bcrypt = require("bcrypt");

// Salt rounds for bcrypt hashing
const saltRounds = 10;

// Pepper from environment for additional security layer
const pepper = process.env.BCRYPT_PEPPER || "";

// Compare password during login
// Takes raw password from request and hashed password from database
// Adds pepper before comparing for extra security
module.exports.comparePassword = (req, res, next) => {
  const callback = (err, isMatch) => {
    if (err) {
      console.error("Error bcrypt:", err);
      res.status(500).json(err);
    } else {
      if (isMatch) {
        next();
      } else {
        res.status(401).json({
          message: "Wrong password",
        });
      }
    }
  };
  // Add pepper to password before comparing
  const pepperedPassword = req.body.password + pepper;
  bcrypt.compare(pepperedPassword, res.locals.hash, callback);
};

// Hash password during registration
// Adds pepper before hashing for extra security
// Stores hashed password in res.locals.hash for next middleware
module.exports.hashPassword = (req, res, next) => {
  const callback = (err, hash) => {
    if (err) {
      console.error("Error bcrypt:", err);
      res.status(500).json(err);
    } else {
      res.locals.hash = hash;
      next();
    }
  };

  // Add pepper to password before hashing
  const pepperedPassword = req.body.password + pepper;
  bcrypt.hash(pepperedPassword, saltRounds, callback);
};