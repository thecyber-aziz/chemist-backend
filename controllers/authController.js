const jwt = require('jsonwebtoken');
const User = require('../models/User');

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

const buildToken = (user) =>
  jwt.sign(
    {
      uid: user._id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

const buildUserPayload = (user) => ({
  _id: user._id,
  email: user.email,
  displayName: user.displayName,
  photoURL: user.photoURL,
  role: user.role,
});

const authController = {
  simpleAuth: async (req, res) => {
    try {
      const email = normalizeEmail(req.body.email);

      if (!email) {
        return res.status(400).json({ error: 'Email is required' });
      }

      // Check if user exists in DB
      let user = await User.findOne({ email });

      if (!user) {
        // Create new user with default role 'customer'
        user = new User({
          uid: 'user_' + Date.now(),
          email,
          displayName: email.split('@')[0],
          role: 'customer',
        });
        await user.save();
      }

      // Generate JWT token for frontend
        const jwtToken = buildToken(user);

      res.json({
        success: true,
        token: jwtToken,
          user: buildUserPayload(user),
      });
    } catch (error) {
      console.error('Auth Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },

    signup: async (req, res) => {
      try {
        const email = normalizeEmail(req.body.email);

        if (!email) {
          return res.status(400).json({ error: 'Email is required' });
        }

        let user = await User.findOne({ email });

        if (!user) {
          user = new User({
            uid: 'user_' + Date.now(),
            email,
            displayName: email.split('@')[0],
            role: 'customer',
          });
          await user.save();
        }

        const jwtToken = buildToken(user);

        res.status(201).json({
          success: true,
          message: 'Account created successfully',
          token: jwtToken,
          user: buildUserPayload(user),
        });
      } catch (error) {
        console.error('Signup Error:', error.message);
        res.status(500).json({ error: error.message });
      }
    },
};

module.exports = authController;
