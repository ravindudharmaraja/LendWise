const jwt = require('jsonwebtoken');
const { User, UserProfile, ActivityLog } = require('../models');
const { Op } = require('sequelize');

// Validation helpers
const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const validatePassword = (password) => {
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
  const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
  return re.test(password);
};

exports.register = async (req, res) => {
  try {
    const { email, password, full_name, phone } = req.body;

    // Log the request for debugging
    console.log('Registration request:', { email, full_name, phone, passwordLength: password?.length });

    // Validate input
    if (!email || !password || !full_name) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['email', 'password', 'full_name']
      });
    }

    // Validate email format
    if (!validateEmail(email)) {
      return res.status(400).json({ 
        error: 'Invalid email format',
        details: 'Please enter a valid email address'
      });
    }

    // Validate password - Make it simple
    if (!password || password.length < 6) {
      return res.status(400).json({ 
        error: 'Password too short',
        details: 'Password must be at least 6 characters'
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({ 
      where: { 
        [Op.or]: [
          { email: email.toLowerCase() }
        ]
      } 
    });

    if (existingUser) {
      return res.status(400).json({ 
        error: 'Email already registered',
        details: 'This email is already in use. Please try logging in.'
      });
    }

    // Create user
    const user = await User.create({
      email: email.toLowerCase(),
      password_hash: password,
      full_name,
      phone: phone || null
    });

    // Create user profile
    await UserProfile.create({
      user_id: user.id,
      currency: 'LKR',
      timezone: 'UTC'
    });

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Return user data
    const userData = user.toJSON();
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: userData.id,
        email: userData.email,
        full_name: userData.full_name,
        phone: userData.phone,
        avatar_url: userData.avatar_url,
        subscription_tier: userData.subscription_tier
      }
    });
  } catch (error) {
    console.error('Registration error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
      errors: error.errors
    });
    
    // Handle Sequelize validation errors
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        error: 'Validation error',
        details: error.errors.map(e => ({
          field: e.path,
          message: e.message
        }))
      });
    }

    // Handle Sequelize unique constraint errors
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        error: 'Duplicate entry',
        details: error.errors.map(e => ({
          field: e.path,
          message: e.message
        }))
      });
    }

    res.status(500).json({ 
      error: 'Registration failed', 
      message: error.message 
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ 
        error: 'Email and password are required' 
      });
    }

    // Find user
    const user = await User.findOne({ 
      where: { email: email.toLowerCase() }
    });

    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid credentials',
        message: 'User not found'
      });
    }

    // Check if user is active
    if (!user.is_active) {
      return res.status(401).json({ 
        error: 'Account is deactivated. Please contact support.'
      });
    }

    // Verify password
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ 
        error: 'Invalid credentials',
        message: 'Incorrect password'
      });
    }

    // Log activity
    await ActivityLog.create({
      user_id: user.id,
      action: 'login',
      entity_type: 'user',
      entity_id: user.id,
      details: { email: user.email },
      ip_address: req.ip || req.connection.remoteAddress,
      user_agent: req.get('user-agent')
    });

    // Generate token
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email,
        full_name: user.full_name
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Return user data
    const userData = user.toJSON();

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: userData.id,
        email: userData.email,
        full_name: userData.full_name,
        phone: userData.phone,
        avatar_url: userData.avatar_url,
        subscription_tier: userData.subscription_tier,
        email_verified: userData.email_verified
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      error: 'Login failed',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

exports.logout = async (req, res) => {
  try {
    // Log logout activity if user is authenticated
    if (req.userId) {
      await ActivityLog.create({
        user_id: req.userId,
        action: 'logout',
        entity_type: 'user',
        entity_id: req.userId,
        ip_address: req.ip || req.connection.remoteAddress,
        user_agent: req.get('user-agent')
      });
    }

    res.json({ 
      success: true,
      message: 'Logged out successfully' 
    });
  } catch (error) {
    res.status(500).json({ error: 'Logout failed' });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId, {
      include: [{ 
        model: UserProfile, 
        as: 'profile' 
      }],
      attributes: { exclude: ['password_hash'] }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { full_name, phone, avatar_url, currency, timezone } = req.body;
    
    // Update user
    await User.update(
      { full_name, phone, avatar_url },
      { where: { id: req.userId } }
    );

    // Update profile if provided
    if (currency || timezone) {
      await UserProfile.update(
        { currency, timezone },
        { where: { user_id: req.userId } }
      );
    }

    // Log activity
    await ActivityLog.create({
      user_id: req.userId,
      action: 'update_profile',
      entity_type: 'user',
      entity_id: req.userId,
      details: { updated_fields: Object.keys(req.body) },
      ip_address: req.ip || req.connection.remoteAddress,
      user_agent: req.get('user-agent')
    });

    // Fetch updated user
    const updatedUser = await User.findByPk(req.userId, {
      attributes: { exclude: ['password_hash'] }
    });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({ 
        error: 'Current password and new password are required' 
      });
    }

    if (!validatePassword(new_password)) {
      return res.status(400).json({ 
        error: 'Password must be at least 8 characters with uppercase, lowercase and number'
      });
    }

    const user = await User.findByPk(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isValid = await user.comparePassword(current_password);
    if (!isValid) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Update password
    user.password_hash = new_password;
    await user.save();

    // Log activity
    await ActivityLog.create({
      user_id: req.userId,
      action: 'change_password',
      entity_type: 'user',
      entity_id: req.userId,
      ip_address: req.ip || req.connection.remoteAddress,
      user_agent: req.get('user-agent')
    });

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
};

// Refresh token endpoint
exports.refreshToken = async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // Verify existing token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Generate new token
    const newToken = jwt.sign(
      { id: decoded.id, email: decoded.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      success: true,
      token: newToken
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      // Try to refresh anyway
      try {
        const decoded = jwt.decode(token);
        if (decoded) {
          const user = await User.findByPk(decoded.id);
          if (user) {
            const newToken = jwt.sign(
              { id: user.id, email: user.email },
              process.env.JWT_SECRET,
              { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
            );
            return res.json({
              success: true,
              token: newToken
            });
          }
        }
      } catch (e) {
        // Ignore
      }
    }
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Verify email (for future email verification feature)
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;
    // Implementation for email verification
    res.json({ message: 'Email verification coming soon' });
  } catch (error) {
    res.status(500).json({ error: 'Verification failed' });
  }
};