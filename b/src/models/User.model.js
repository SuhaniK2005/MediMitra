const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    phone: { type: String, trim: true },
    password: { type: String, select: false },
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true, required: true },
    isEmailVerified: { type: Boolean, default: false },
    emailOTP: { type: String },
    emailOTPExpiry: { type: Date },
    roles: { type: [String], default: [] }, // 'patient', 'guardian', 'shopkeeper'
    currentRole: { type: String, default: null },
    isVerified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
