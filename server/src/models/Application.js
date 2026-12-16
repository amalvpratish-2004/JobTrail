const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true,
      minlength: [1, 'Company is required'],
      maxlength: [100, 'Company must be at most 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      minlength: [1, 'Role is required'],
      maxlength: [100, 'Role must be at most 100 characters'],
    },
    status: {
      type: String,
      enum: ['wishlist', 'applied', 'interview', 'offer', 'rejected'],
      default: 'wishlist',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, 'Location must be at most 100 characters'],
    },
    jobUrl: {
      type: String,
      trim: true,
      validate: {
        validator(value) {
          if (value == null || value === '') return true;
          try {
            const url = new URL(value);
            return url.protocol === 'http:' || url.protocol === 'https:';
          } catch {
            return false;
          }
        },
        message: 'Job URL must use HTTP or HTTPS',
      },
    },
    salary: {
      type: Number,
      min: [0, 'Salary must be at least 0'],
    },
    appliedDate: Date,
    followUpDate: Date,
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes must be at most 1000 characters'],
    },
  },
  { timestamps: true },
);

applicationSchema.index({ user: 1, status: 1, appliedDate: -1 });
applicationSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Application', applicationSchema);
