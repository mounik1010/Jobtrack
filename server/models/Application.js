const mongoose = require('mongoose');

const VALID_STATUSES = [
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
  'Rejected',
  'On Hold',
];

const VALID_PACKAGE_TYPES = [
  'Annual (LPA)',
  'Monthly',
  'One-time',
  'Not specified',
];

const statusHistorySchema = new mongoose.Schema({
  previousStatus: {
    type: String,
    enum: [...VALID_STATUSES, null, ''],
    default: null,
  },
  newStatus: {
    type: String,
    required: [true, 'New status is required in status history'],
    enum: {
      values: VALID_STATUSES,
      message: '{VALUE} is not a valid application status',
    },
  },
  changedAt: {
    type: Date,
    required: true,
    default: Date.now,
  },
});

const applicationSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      maxlength: [120, 'Job role cannot exceed 120 characters'],
    },
    package: {
      type: Number,
      default: null,
      min: [0, 'Package cannot be negative'],
    },
    packageType: {
      type: String,
      enum: {
        values: VALID_PACKAGE_TYPES,
        message: '{VALUE} is not a valid package type',
      },
      default: 'Not specified',
    },
    appliedDate: {
      type: Date,
      required: [true, 'Applied date is required'],
      default: Date.now,
    },
    jobLink: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator(value) {
          if (!value) return true;
          try {
            const parsed = new URL(value);
            return parsed.protocol === 'http:' || parsed.protocol === 'https:';
          } catch {
            return false;
          }
        },
        message: 'Job link must be a valid HTTP or HTTPS URL',
      },
    },
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: VALID_STATUSES,
        message: '{VALUE} is not a valid application status',
      },
      default: 'Applied',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ companyName: 1, jobRole: 1 });
applicationSchema.index({ status: 1 });
applicationSchema.index({ appliedDate: -1 });

const Application = mongoose.model('Application', applicationSchema);

module.exports = {
  Application,
  VALID_STATUSES,
  VALID_PACKAGE_TYPES,
};
