const bcrypt = require("bcryptjs");
const User = require("../models/user");
const jwt = require("jsonwebtoken");

// REGISTER
exports.register = async (req, res) => {
  console.log("BODY:", req.body);

  const { fullName, email, password } = req.body;

  if (!fullName || !email || !password) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }

  User.findByEmail(email, async (err, result) => {
    if (err) {
      console.error("MYSQL FIND BY EMAIL ERROR:", err);
      return res.status(500).json({ message: "Internal server error occurred." });
    }

    if (result.length > 0) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    User.create(
      fullName,
      email,
      hashedPassword,
      (err, result) => {
        if (err) {
          console.error("MYSQL USER CREATE ERROR:", err);
          return res.status(500).json({ message: "Internal server error occurred." });
        }

        res.status(201).json({
          message: "User registered successfully",
        });
      }
    );
  });
};

// LOGIN
exports.login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required",
    });
  }

  User.findByEmail(email, async (err, result) => {
    if (err) {
      console.error("MYSQL FIND BY EMAIL ERROR:", err);
      return res.status(500).json({ message: "Internal server error occurred." });
    }

    if (result.length === 0) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const user = result[0];

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
      },
    });
  });
};

// FIREBASE SOCIAL LOGIN
exports.firebaseLogin = (req, res) => {
  const { email, fullName } = req.body;

  if (!email || !fullName) {
    return res.status(400).json({
      message: "Email and Full Name are required",
    });
  }

  // Check if user already exists
  User.findByEmail(email, (err, result) => {
    if (err) {
      console.error("MYSQL FIND BY EMAIL ERROR:", err);
      return res.status(500).json({ message: "Internal server error occurred." });
    }

    const handleJwtGeneration = (userRecord) => {
      const token = jwt.sign(
        {
          id: userRecord.id,
          email: userRecord.email,
        },
        process.env.JWT_SECRET,
        {
          expiresIn: "7d",
        }
      );

      res.status(200).json({
        message: "Login successful",
        token,
        user: {
          id: userRecord.id,
          fullName: userRecord.full_name,
          email: userRecord.email,
        },
      });
    };

    if (result.length > 0) {
      // User exists - sign JWT token and respond
      handleJwtGeneration(result[0]);
    } else {
      // User does not exist - create a new user with password = null
      User.create(fullName, email, null, (err, createResult) => {
        if (err) {
          console.error("MYSQL USER CREATE ERROR:", err);
          return res.status(500).json({ message: "Internal server error occurred." });
        }

        // Fetch the newly created user to generate JWT correctly
        User.findByEmail(email, (err, newResult) => {
          if (err || newResult.length === 0) {
            return res.status(500).json({ message: "Internal server error occurred." });
          }
          handleJwtGeneration(newResult[0]);
        });
      });
    }
  });
};