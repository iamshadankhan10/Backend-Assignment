const jwt = require('jsonwebtoken');
const User = require('../user/user.model');

// Generate JWT token helper
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

const registerUser = async (userData) => {
  const { username, email, password, role } = userData;

  // Check if email already exists
  const emailExists = await User.findOne({ email });
  if (emailExists) {
    const error = new Error('Email is already registered');
    error.statusCode = 400;
    throw error;
  }

  // Check if username already exists
  const usernameExists = await User.findOne({ username });
  if (usernameExists) {
    const error = new Error('Username is already taken');
    error.statusCode = 400;
    throw error;
  }

  // Create new user
  const user = await User.create({
    username,
    email,
    password,
    role,
  });

  const token = generateToken(user._id);

  return {
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
    token,
  };
};

const loginUser = async ({ email, password }) => {
  // Find user and select password (since password field is included by default but we check it)
  const user = await User.findOne({ email });

  if (!user) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  // Compare passwords
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const token = generateToken(user._id);

  return {
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
    token,
  };
};

module.exports = {
  registerUser,
  loginUser,
};
