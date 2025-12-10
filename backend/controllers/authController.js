const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Ensure you have JWT_SECRET in your .env
// JWT expires in 1 hour; adjust as needed.
const generateToken = (id) => {
  return jwt.sign({id}, process.env.JWT_SECRET, {expiresIn: '1h'});
};

// Helper: shape user data to return (avoid password & internals)
const sanitizeUser = (userDoc) => {
  const user = userDoc.toObject ? userDoc.toObject() : userDoc;
  delete user.password;
  delete user.__v;
  return user;
};

// Register User (demo version showing hashed password)
exports.registerUser = async (req, res) => {
  try {
    const {fullName, email, password, profileImageUrl} = req.body || {};
    if (!fullName || !email || !password) {
      return res.status(400).json(
          {message: 'Please provide fullName, email, and password.'});
    }

    const existingUser =
        await User.findOne({email: email.toLowerCase().trim()});
    if (existingUser) {
      return res.status(400).json({message: 'User already exists.'});
    }

    // Create user (password will be hashed by schema pre-save hook)
    const createdUser = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      password,
      profileImageUrl: profileImageUrl || '',
    });

    // Re-fetch with password included
    const userWithPassword =
        await User.findById(createdUser._id).select('+password');

    const token = generateToken(userWithPassword._id);

    return res.status(201).json({
      id: userWithPassword._id,
      user: userWithPassword,  // contains hashed password, timestamps, __v
      token,
    });
  } catch (err) {
    return res.status(500).json({message: 'Server error', error: err.message});
  }
};

// Login User
exports.loginUser = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object') {
      return res.status(400).json(
          {message: 'Request body is missing or invalid JSON.'});
    }

    const {email, password} = req.body;
    if (!email || !password) {
      return res.status(400).json(
          {message: 'Please provide email and password.'});
    }

    const user = await User.findOne({email: email.toLowerCase().trim()});
    if (!user) {
      return res.status(400).json({message: 'Invalid credentials.'});
    }

    // If your schema implements user.comparePassword, use that instead:
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({message: 'Invalid credentials.'});
    }

    const token = generateToken(user._id);
    return res.status(200).json({
      message: 'Login successful.',
      user: sanitizeUser(user),
      token,
    });
  } catch (error) {
    return res.status(500).json(
        {message: 'Server error', error: error.message});
  }
};

// Get User Info (requires auth middleware that sets req.user.id)
exports.getUserInfo = async (req, res) => {
  try {
    // Expect an auth middleware to verify the token and set req.user.id
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({message: 'User not found.'});
    }
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({message: 'User not found.'});
    return res.status(200).json({user: sanitizeUser(user)});
  } catch (error) {
    return res.status(500).json(
        {message: 'Server error', error: error.message});
  }
};
