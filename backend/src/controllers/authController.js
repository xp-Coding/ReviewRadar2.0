import crypto from 'node:crypto';
import User from '../models/User.js';
import Settings from '../models/Settings.js';

const COOKIE_NAME = 'reviewradar_session';

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = String(stored || '').split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      out[k] = v;
    }
  });
  return out;
}

function setSessionCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 30 * 24 * 60 * 60 * 1000
  });
}

function makeInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (name.trim().slice(0, 2) || 'US').toUpperCase();
}

export async function getMe(req, res, next) {
  try {
    const cookies = parseCookies(req);
    const token = cookies[COOKIE_NAME];
    const totalUsers = await User.countDocuments();

    if (!token) {
      return res.json({ authenticated: false, hasUsers: totalUsers > 0, user: null });
    }

    const user = await User.findOne({ sessionToken: token }).lean();
    if (!user) {
      return res.json({ authenticated: false, hasUsers: totalUsers > 0, user: null });
    }

    return res.json({
      authenticated: true,
      hasUsers: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        initials: user.initials
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists. Please sign in.' });
    }

    const initials = makeInitials(name);
    const sessionToken = crypto.randomBytes(32).toString('hex');

    const user = await User.create({
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      initials,
      sessionToken
    });

    await Settings.findOneAndUpdate(
      { key: 'default' },
      { $set: { displayName: user.name, email: user.email, initials: user.initials } },
      { upsert: true }
    );

    setSessionCookie(res, sessionToken);

    res.status(201).json({
      authenticated: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        initials: user.initials
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const sessionToken = crypto.randomBytes(32).toString('hex');
    user.sessionToken = sessionToken;
    await user.save();

    await Settings.findOneAndUpdate(
      { key: 'default' },
      { $set: { displayName: user.name, email: user.email, initials: user.initials } },
      { upsert: true }
    );

    setSessionCookie(res, sessionToken);

    res.json({
      authenticated: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        initials: user.initials
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res) {
  res.clearCookie(COOKIE_NAME, { path: '/' });
  res.json({ ok: true });
}
