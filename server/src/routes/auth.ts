import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { config } from '../config/env.js';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { UserRole } from '../types/index.js';

const router = Router();
const googleOAuthClient = new OAuth2Client(config.google.clientId || undefined);

// POST /api/auth/register
router.post('/register', authLimiter, async (req: Request, res: Response) => {
  try {
    const { name, email, phone, password, city } = req.body;

    if (!name || !email || !phone || !password) {
      sendError(res, 'VALIDATION_ERROR', 'Name, email, phone, and password are required', 400);
      return;
    }

    if (password.length < 6) {
      sendError(res, 'VALIDATION_ERROR', 'Password must be at least 6 characters', 400);
      return;
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      sendError(res, 'USER_EXISTS', 'A user with this email already exists', 409);
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create user
    const newUser = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      passwordHash,
      role: UserRole.USER,
      city: city?.trim(),
      isVerified: false,
    });

    // Generate JWTs
    const token = jwt.sign(
      { userId: newUser._id.toString(), email: newUser.email, role: newUser.role },
      config.jwt.secret,
      { expiresIn: '24h' }
    );

    const refreshToken = jwt.sign(
      { userId: newUser._id.toString(), email: newUser.email, role: newUser.role },
      config.jwt.refreshSecret,
      { expiresIn: '7d' }
    );

    sendSuccess(
      res,
      {
        user: {
          id: newUser._id.toString(),
          name: newUser.name,
          email: newUser.email,
          phone: newUser.phone,
          role: newUser.role,
          city: newUser.city,
        },
        token,
        refreshToken,
      },
      201
    );
  } catch (error: any) {
    sendError(res, 'REGISTER_ERROR', error.message || 'Registration failed', 500);
  }
});

// POST /api/auth/login
router.post('/login', authLimiter, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      sendError(res, 'VALIDATION_ERROR', 'Email and password are required', 400);
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      sendError(res, 'INVALID_CREDENTIALS', 'Invalid email or password', 401);
      return;
    }

    if (!user.passwordHash) {
      sendError(res, 'INVALID_CREDENTIALS', 'This account is linked with Google. Please use Continue with Google.', 400);
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      sendError(res, 'INVALID_CREDENTIALS', 'Invalid email or password', 401);
      return;
    }

    // Generate tokens
    const token = jwt.sign(
      { userId: user._id.toString(), email: user.email, role: user.role },
      config.jwt.secret,
      { expiresIn: '24h' }
    );

    const refreshToken = jwt.sign(
      { userId: user._id.toString(), email: user.email, role: user.role },
      config.jwt.refreshSecret,
      { expiresIn: '7d' }
    );

    sendSuccess(res, {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        city: user.city,
      },
      token,
      refreshToken,
    });
  } catch (error: any) {
    sendError(res, 'LOGIN_ERROR', error.message || 'Login failed', 500);
  }
});

// POST /api/auth/google - Real Google OAuth Token & Devotee Sign-in
router.post('/google', authLimiter, async (req: Request, res: Response) => {
  try {
    const { credential, accessToken } = req.body;

    let email: string | undefined;
    let name: string | undefined;
    let googleId: string | undefined;
    let avatarUrl: string | undefined;
    let isVerifiedByGoogle = false;

    // 1. If Google Access Token was provided (from useGoogleLogin OAuth popup)
    if (accessToken && typeof accessToken === 'string') {
      try {
        const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (userInfoRes.ok) {
          const profile = await userInfoRes.json();
          if (profile.email && profile.email_verified !== false) {
            email = profile.email;
            isVerifiedByGoogle = true;
          }
          if (profile.name) name = profile.name;
          if (profile.sub) googleId = profile.sub;
          if (profile.picture) avatarUrl = profile.picture;
        }
      } catch (tokenErr) {
        console.warn('Failed to fetch userinfo with Google access token', tokenErr);
      }
    }

    // 2. If Google ID token credential was provided (from Google GIS / One-Tap / GoogleLogin)
    if (!isVerifiedByGoogle && credential && typeof credential === 'string') {
      try {
        let verifiedPayload: any = null;

        // Verify signature & audience with Google public keys
        try {
          const ticket = await googleOAuthClient.verifyIdToken({
            idToken: credential,
            audience: config.google.clientId || undefined,
          });
          verifiedPayload = ticket.getPayload();
        } catch {
          // If audience verification threw, verify via Google's tokeninfo endpoint
          const tokenInfoRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
          if (tokenInfoRes.ok) {
            const info = await tokenInfoRes.json();
            if (!config.google.clientId || info.aud === config.google.clientId) {
              verifiedPayload = info;
            }
          }
        }

        if (verifiedPayload && verifiedPayload.email && verifiedPayload.email_verified !== false && verifiedPayload.email_verified !== 'false') {
          email = verifiedPayload.email;
          isVerifiedByGoogle = true;
          if (verifiedPayload.name) name = verifiedPayload.name;
          if (verifiedPayload.sub) googleId = verifiedPayload.sub;
          if (verifiedPayload.picture) avatarUrl = verifiedPayload.picture;
        }
      } catch (verifyErr) {
        console.warn('Failed to verify Google credential token', verifyErr);
      }
    }

    if (!isVerifiedByGoogle || !email) {
      sendError(res, 'UNAUTHORIZED', 'Invalid or unverified Google authentication token', 401);
      return;
    }

    const cleanEmail = email.toLowerCase().trim();
    let user = await User.findOne({ email: cleanEmail });

    if (!user) {
      // Create new Google-authenticated devotee account
      user = await User.create({
        name: name?.trim() || cleanEmail.split('@')[0],
        email: cleanEmail,
        googleId: googleId || `google_${Date.now()}`,
        avatarUrl,
        authProvider: 'GOOGLE',
        role: UserRole.USER,
        isVerified: true,
      });
    } else {
      // Link Google ID if not already linked
      let updated = false;
      if (!user.googleId && googleId) {
        user.googleId = googleId;
        updated = true;
      }
      if (!user.avatarUrl && avatarUrl) {
        user.avatarUrl = avatarUrl;
        updated = true;
      }
      if (updated) {
        await user.save();
      }
    }

    // Generate session JWT tokens
    const token = jwt.sign(
      { userId: user._id.toString(), email: user.email, role: user.role },
      config.jwt.secret,
      { expiresIn: '24h' }
    );

    const refreshToken = jwt.sign(
      { userId: user._id.toString(), email: user.email, role: user.role },
      config.jwt.refreshSecret,
      { expiresIn: '7d' }
    );

    sendSuccess(res, {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        avatarUrl: user.avatarUrl,
        authProvider: user.authProvider || 'GOOGLE',
        role: user.role,
        city: user.city || '',
      },
      token,
      refreshToken,
    });
  } catch (error: any) {
    sendError(res, 'GOOGLE_AUTH_ERROR', error.message || 'Google sign-in failed', 500);
  }
});

// POST /api/auth/refresh
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      sendError(res, 'UNAUTHORIZED', 'Refresh token required', 401);
      return;
    }

    const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret) as {
      userId: string;
      email: string;
      role: string;
    };

    const user = await User.findById(decoded.userId);
    if (!user) {
      sendError(res, 'USER_NOT_FOUND', 'User no longer exists', 401);
      return;
    }

    const newToken = jwt.sign(
      { userId: user._id.toString(), email: user.email, role: user.role },
      config.jwt.secret,
      { expiresIn: '24h' }
    );

    sendSuccess(res, { token: newToken });
  } catch {
    sendError(res, 'INVALID_TOKEN', 'Invalid refresh token', 401);
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.user!.userId).select('-passwordHash');
    if (!user) {
      sendError(res, 'USER_NOT_FOUND', 'User not found', 404);
      return;
    }

    sendSuccess(res, {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      city: user.city,
      createdAt: user.createdAt,
    });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// PUT /api/auth/profile
router.put('/profile', authenticate, async (req: Request, res: Response) => {
  try {
    const { name, phone, city } = req.body;
    const user = await User.findById(req.user!.userId);

    if (!user) {
      sendError(res, 'USER_NOT_FOUND', 'User not found', 404);
      return;
    }

    if (name) user.name = name.trim();
    if (phone) user.phone = phone.trim();
    if (city !== undefined) user.city = city.trim();

    await user.save();

    sendSuccess(res, {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      city: user.city,
    });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

export default router;