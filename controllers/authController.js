const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const admin = require('firebase-admin');
const User = require('../models/User');

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });
  } catch (error) {
    console.error('Firebase Admin initialization error:', error.message);
  }
}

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
  // Login with email and password
  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      const normalizedEmail = normalizeEmail(email);

      if (!normalizedEmail) {
        return res.status(400).json({ error: 'Email is required' });
      }

      if (!password) {
        return res.status(400).json({ error: 'Password is required' });
      }

      // Find user by email
      const user = await User.findOne({ email: normalizedEmail });

      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Check if user has a password (email/password signup)
      if (!user.password) {
        return res.status(401).json({
          error: 'This account was created with Google. Please sign in with Google.',
        });
      }

      // Compare passwords
      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Generate JWT token
      const jwtToken = buildToken(user);

      res.json({
        success: true,
        token: jwtToken,
        user: buildUserPayload(user),
      });
    } catch (error) {
      console.error('Login Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },

  // Signup with email, name, and password
  signup: async (req, res) => {
    try {
      const { email, password, name } = req.body;
      const normalizedEmail = normalizeEmail(email);

      if (!normalizedEmail) {
        return res.status(400).json({ error: 'Email is required' });
      }

      if (!password || password.length < 6) {
        return res
          .status(400)
          .json({ error: 'Password must be at least 6 characters long' });
      }

      if (!name || !name.trim()) {
        return res.status(400).json({ error: 'Name is required' });
      }

      // Check if user already exists
      let user = await User.findOne({ email: normalizedEmail });

      if (user) {
        return res.status(400).json({ error: 'Email already registered' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create new user
      user = new User({
        uid: 'user_' + Date.now(),
        email: normalizedEmail,
        displayName: name.trim(),
        password: hashedPassword,
        role: 'customer',
      });

      await user.save();

      // Generate JWT token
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

  // Google authentication
  googleAuth: async (req, res) => {
    try {
      const { idToken } = req.body;

      if (!idToken) {
        return res.status(400).json({ error: 'ID token is required' });
      }

      console.log('[Google Auth] Received ID token, verifying...');

      // Verify the ID token with Firebase Admin
      let decodedToken;
      try {
        decodedToken = await admin.auth().verifyIdToken(idToken);
        console.log('[Google Auth] ✓ Token verified for user:', decodedToken.email);
      } catch (error) {
        console.error('[Google Auth] ✗ Firebase token verification failed:', error.message);
        return res.status(401).json({ error: 'Invalid or expired token' });
      }

      const email = normalizeEmail(decodedToken.email);
      const uid = decodedToken.uid;
      const displayName = decodedToken.name || email.split('@')[0];
      const photoURL = decodedToken.picture || null;

      console.log('[Google Auth] Processing user:', email);

      // Check if user exists in DB
      let user = await User.findOne({ email });

      if (!user) {
        // Create new user from Google data
        console.log('[Google Auth] Creating new user...');
        user = new User({
          uid,
          email,
          displayName,
          photoURL,
          role: 'customer',
        });
        await user.save();
        console.log('[Google Auth] ✓ New user created');
      } else {
        // Update user with latest Google data if available
        console.log('[Google Auth] Updating existing user...');
        if (displayName && !user.displayName) user.displayName = displayName;
        if (photoURL && !user.photoURL) user.photoURL = photoURL;
        if (!user.uid) user.uid = uid;
        await user.save();
        console.log('[Google Auth] ✓ User updated');
      }

      // Generate JWT token for frontend
      const jwtToken = buildToken(user);

      console.log('[Google Auth] ✓ Authentication successful for:', email);
      res.json({
        success: true,
        message: 'Google sign-in successful',
        token: jwtToken,
        user: buildUserPayload(user),
      });
    } catch (error) {
      console.error('[Google Auth] ✗ Unexpected error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = authController;
