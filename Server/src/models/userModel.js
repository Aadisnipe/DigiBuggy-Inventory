const crypto = require("crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name Field can't be Empty"],
    trim: true,
  },
  email: {
    type: String,
    required: [true, "Email Field can't be Empty"],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, "Please enter a valid Email"],
  },
  role: {
    type: String,
    enum: {
      values: ["user", "admin"],
      message: "Role must be either user or admin",
    },
    default: "user",
  },
  password: {
    type: String,
    required: [true, "Password Field can't be Empty"],
    minlength: [8, "Password must be at least 8 characters"],
    select: false, // never sent back in queries unless asked with +password
  },
  passwordConfirm: {
    type: String,
    required: [true, "Confirm Password Field can't be Empty"],
    validate: {
      // only works on create() and save()
      validator: function (val) {
        return val === this.password;
      },
      message: "Passwords do not match",
    },
  },
  passwordChangedAt: Date,
  passwordResetToken: String,
  passwordResetExpire: Date,
});

// Hash the password before saving, and drop passwordConfirm
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
  this.passwordConfirm = undefined;
});

// Record when the password was changed (not on first signup)
userSchema.pre("save", function () {
  if (!this.isModified("password") || this.isNew) return;
  // 1s back so the new JWT is not older than passwordChangedAt
  this.passwordChangedAt = Date.now() - 1000;
});

// Check a plain password against the hashed one
userSchema.methods.correctPassword = async function (candidate, hashed) {
  return await bcrypt.compare(candidate, hashed);
};

// true if the password was changed after the JWT was issued
userSchema.methods.correctPasswordAfter = function (JWTTimestamp) {
  if (this.passwordChangedAt) {
    const changedAt = parseInt(this.passwordChangedAt.getTime() / 1000, 10);
    return JWTTimestamp < changedAt;
  }
  return false;
};

// Make a reset token: send the plain one by email, store the hashed one
userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString("hex");
  this.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  this.passwordResetExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
  return resetToken;
};

const User = mongoose.model("User", userSchema);
module.exports = User;
