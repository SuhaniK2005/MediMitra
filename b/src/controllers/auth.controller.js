const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const Patient = require('../models/Patient.model');
const emailService = require('../services/email.service');

const signToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// POST /api/auth/send-email-otp
exports.sendEmailOTP = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    // Upsert user with email and OTP fields
    await User.findOneAndUpdate(
      { email },
      { emailOTP: otp, emailOTPExpiry: expiry },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await emailService.sendEmailOTP(email, otp);
    res.json({ message: 'OTP sent to your email' });
  } catch (err) {
    console.error('❌ OTP ERROR:', err);
    res.status(500).json({ error: err.message });
  }
};

// POST /api/auth/verify-email-otp
exports.verifyEmailOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ message: 'Email and OTP required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const storedOTP = String(user.emailOTP || '').trim();
    const receivedOTP = String(otp || '').trim();
    const isExpired = user.emailOTPExpiry < new Date();
    
    console.log(`[OTP DEBUG] stored="${storedOTP}" received="${receivedOTP}" expired=${isExpired}`);
    
    if (storedOTP !== receivedOTP || isExpired) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    user.isEmailVerified = true;
    user.emailOTP = undefined;
    user.emailOTPExpiry = undefined;
    await user.save();

    res.json({ message: 'Email verified successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/auth/signup
exports.signup = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !user.isEmailVerified) {
      return res.status(400).json({ message: 'Email not verified' });
    }

    // Allowed duplicate phone numbers for testing/demo scenarios.
    // if (phone) {
    //   const existingPhone = await User.findOne({ phone });
    //   if (existingPhone && existingPhone.email !== email) {
    //     return res.status(400).json({ message: 'Phone number already in use' });
    //   }
    // }

    user.name = name;
    user.phone = phone;
    user.password = password; // Will be hashed by pre-save hook
    user.isVerified = true; // General verification flag
    await user.save();

    const token = signToken(user._id, null);
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        roles: user.roles,
        currentRole: user.currentRole
      }
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { identifier, email, phone, password } = req.body;
    const loginValue = (identifier || email || phone || '').trim();
    const cleanPassword = (password || '').trim();

    console.log(`[Login] Attempt: "${loginValue}"`);

    if (!loginValue || !cleanPassword) {
      return res.status(400).json({ message: 'Provide email/phone and password' });
    }

    // --- 1. Try new User collection first ---
    let user = await User.findOne({
      $or: [
        { email: loginValue.toLowerCase() },
        { email: loginValue },
        { phone: loginValue }
      ]
    }).select('+password');

    if (user && user.password) {
      const match = await user.comparePassword(cleanPassword);
      console.log(`[Login] User found. Password match: ${match}`);
      if (match) {
        const token = signToken(user._id, user.currentRole);
        return res.json({
          token,
          user: { id: user._id, name: user.name, email: user.email, roles: user.roles, currentRole: user.currentRole }
        });
      }
    }

    // --- 2. Fallback: check legacy Patient collection ---
    const patient = await Patient.findOne({
      $or: [{ email: loginValue }, { phone: loginValue }]
    }).select('+password');

    if (!patient || !patient.password) {
      console.log(`[Login] Not found in Patient collection either.`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const patientMatch = await patient.comparePassword(cleanPassword);
    console.log(`[Login] Patient found. Password match: ${patientMatch}`);

    if (!patientMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // --- 3. Auto-migrate Patient into User collection ---
    const defaultRole = patient.role || 'patient';
    let migratedUser = await User.findOne({ email: patient.email });
    if (!migratedUser) {
      migratedUser = new User({
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        isEmailVerified: true,
        isVerified: true,
        roles: [defaultRole],
        currentRole: defaultRole,
      });
    }
    migratedUser.password = cleanPassword;
    migratedUser.roles = [...new Set([...(migratedUser.roles || []), defaultRole])];
    migratedUser.currentRole = migratedUser.currentRole || defaultRole;
    await migratedUser.save();

    const token = signToken(migratedUser._id, migratedUser.currentRole);
    return res.json({
      token,
      migrated: true,
      user: { id: migratedUser._id, name: migratedUser.name, email: migratedUser.email, roles: migratedUser.roles, currentRole: migratedUser.currentRole }
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: err.message });
  }
};

// POST /api/auth/reset-password
exports.resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    
    // Ensure email is verified (OTP should have been verified right before this call)
    const user = await User.findOne({ email });
    if (!user || !user.isEmailVerified) {
      return res.status(400).json({ message: 'Verification required' });
    }

    user.password = newPassword; // Will be hashed by pre-save
    await user.save();

    res.json({ message: 'Password reset successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/select-role
 * Body: { role }
 */
exports.selectRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['patient', 'guardian', 'shopkeeper'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.roles.includes(role)) {
      user.roles.push(role);
    }
    user.currentRole = role;
    await user.save();

    const token = signToken(user._id, user.currentRole);

    res.json({
      message: 'Role selected',
      role: user.currentRole,
      token,
      user: {
        id: user._id,
        name: user.name,
        roles: user.roles,
        currentRole: user.currentRole
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * POST /api/auth/switch-role
 * Body: { role }
 */
exports.switchRole = async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.roles.includes(role)) {
      return res.status(400).json({ message: 'You do not have this role. Please select it first.' });
    }

    user.currentRole = role;
    await user.save();

    const token = signToken(user._id, user.currentRole);

    res.json({
      message: 'Role switched',
      role: user.currentRole,
      token,
      user: {
        id: user._id,
        name: user.name,
        roles: user.roles,
        currentRole: user.currentRole
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
