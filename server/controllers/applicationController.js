const mongoose = require('mongoose');
const {
  Application,
  VALID_STATUSES,
  VALID_PACKAGE_TYPES,
} = require('../models/Application');
const { AppError } = require('../middleware/errorMiddleware');

/**
 * Normalize package to annual INR value for consistent sorting across package types.
 * Returns null when package is not specified.
 */
const getNormalizedPackageValue = (app) => {
  if (
    app.package === null ||
    app.package === undefined ||
    app.packageType === 'Not specified'
  ) {
    return null;
  }

  const numericValue = Number(app.package);
  if (!Number.isFinite(numericValue)) return null;

  switch (app.packageType) {
    case 'Annual (LPA)':
      return numericValue * 100000;
    case 'Monthly':
      return numericValue * 12;
    case 'One-time':
      return numericValue;
    default:
      return null;
  }
};

/**
 * Validate and normalize incoming create/update payloads.
 */
const validateApplicationPayload = (body) => {
  const errors = [];

  const companyName =
    typeof body.companyName === 'string' ? body.companyName.trim() : '';
  if (!companyName) {
    errors.push('Company name is required');
  } else if (companyName.length > 120) {
    errors.push('Company name cannot exceed 120 characters');
  }

  const jobRole = typeof body.jobRole === 'string' ? body.jobRole.trim() : '';
  if (!jobRole) {
    errors.push('Job role is required');
  } else if (jobRole.length > 120) {
    errors.push('Job role cannot exceed 120 characters');
  }

  const packageType = body.packageType || 'Not specified';
  if (!VALID_PACKAGE_TYPES.includes(packageType)) {
    errors.push(
      `Package type must be one of: ${VALID_PACKAGE_TYPES.join(', ')}`
    );
  }

  let normalizedPackage = null;
  const hasPackageInput =
    body.package !== undefined && body.package !== null && body.package !== '';

  if (packageType !== 'Not specified') {
    if (!hasPackageInput) {
      errors.push(
        'Package amount is required when package type is not "Not specified"'
      );
    } else {
      const parsed = Number(body.package);
      if (!Number.isFinite(parsed) || parsed < 0) {
        errors.push('Package must be a valid non-negative number');
      } else {
        normalizedPackage = parsed;
      }
    }
  }

  let appliedDate = new Date();
  if (body.appliedDate !== undefined && body.appliedDate !== null && body.appliedDate !== '') {
    const parsedDate = new Date(body.appliedDate);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.push('Applied date must be a valid date');
    } else {
      appliedDate = parsedDate;
    }
  }

  const jobLink = typeof body.jobLink === 'string' ? body.jobLink.trim() : '';
  if (jobLink) {
    try {
      const parsedUrl = new URL(jobLink);
      if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
        errors.push('Job link must start with http:// or https://');
      }
    } catch {
      errors.push('Job link must be a valid URL');
    }
  }

  const status = body.status || 'Applied';
  if (!VALID_STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${VALID_STATUSES.join(', ')}`);
  }

  const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
  if (notes.length > 2000) {
    errors.push('Notes cannot exceed 2000 characters');
  }

  if (errors.length > 0) {
    throw new AppError(errors.join('. '), 400);
  }

  return {
    companyName,
    jobRole,
    package: normalizedPackage,
    packageType,
    appliedDate,
    jobLink,
    status,
    notes,
  };
};

// @desc    Create a new job application
// @route   POST /api/applications
const createApplication = async (req, res, next) => {
  try {
    const payload = validateApplicationPayload(req.body);

    const application = await Application.create({
      ...payload,
      statusHistory: [
        {
          previousStatus: null,
          newStatus: payload.status,
          changedAt: new Date(),
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Application created successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all job applications (supports optional search, status, sortBy, order)
// @route   GET /api/applications
const getApplications = async (req, res, next) => {
  try {
    const { search, status, sortBy = 'appliedDate', order = 'desc' } = req.query;

    const filter = {};

    if (status && status !== 'All Applications' && status !== 'All') {
      if (!VALID_STATUSES.includes(status)) {
        throw new AppError(`Invalid status filter: ${status}`, 400);
      }
      filter.status = status;
    }

    if (search && typeof search === 'string' && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ companyName: regex }, { jobRole: regex }];
    }

    let applications = await Application.find(filter).sort({
      appliedDate: -1,
      createdAt: -1,
    });

    if (sortBy === 'appliedDate') {
      const direction = order === 'asc' ? 1 : -1;
      applications.sort((a, b) => {
        const diff = new Date(a.appliedDate) - new Date(b.appliedDate);
        if (diff !== 0) return diff * direction;
        return (new Date(a.createdAt) - new Date(b.createdAt)) * direction;
      });
    } else if (sortBy === 'package') {
      const direction = order === 'asc' ? 1 : -1;
      applications.sort((a, b) => {
        const valA = getNormalizedPackageValue(a);
        const valB = getNormalizedPackageValue(b);

        if (valA === null && valB === null) return 0;
        if (valA === null) return 1; // Always keep unspecified at the end
        if (valB === null) return -1;

        return (valA - valB) * direction;
      });
    }

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard statistics dynamically from MongoDB
// @route   GET /api/applications/stats
const getApplicationStats = async (req, res, next) => {
  try {
    const grouped = await Application.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const countsByStatus = VALID_STATUSES.reduce((acc, status) => {
      acc[status] = 0;
      return acc;
    }, {});

    let total = 0;
    for (const item of grouped) {
      if (item._id && Object.prototype.hasOwnProperty.call(countsByStatus, item._id)) {
        countsByStatus[item._id] = item.count;
        total += item.count;
      }
    }

    const byStatus = VALID_STATUSES.map((status) => ({
      status,
      count: countsByStatus[status],
    }));

    res.status(200).json({
      success: true,
      data: {
        total,
        applied: countsByStatus['Applied'],
        assessment: countsByStatus['Assessment'],
        interview: countsByStatus['Interview'],
        offer: countsByStatus['Offer'],
        rejected: countsByStatus['Rejected'],
        onHold: countsByStatus['On Hold'],
        byStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single job application by ID
// @route   GET /api/applications/:id
const getApplicationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid application ID format', 400);
    }

    const application = await Application.findById(id);
    if (!application) {
      throw new AppError('Application not found', 404);
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a job application and record status history when status changes
// @route   PUT /api/applications/:id
const updateApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid application ID format', 400);
    }

    const existing = await Application.findById(id);
    if (!existing) {
      throw new AppError('Application not found', 404);
    }

    const payload = validateApplicationPayload(req.body);
    const previousStatus = existing.status;

    existing.companyName = payload.companyName;
    existing.jobRole = payload.jobRole;
    existing.package = payload.package;
    existing.packageType = payload.packageType;
    existing.appliedDate = payload.appliedDate;
    existing.jobLink = payload.jobLink;
    existing.status = payload.status;
    existing.notes = payload.notes;

    // Record status history only if status actually changed
    if (previousStatus !== payload.status) {
      existing.statusHistory.push({
        previousStatus,
        newStatus: payload.status,
        changedAt: new Date(),
      });
    }

    const updated = await existing.save();

    res.status(200).json({
      success: true,
      message: 'Application updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a job application (and its embedded status history)
// @route   DELETE /api/applications/:id
const deleteApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid application ID format', 400);
    }

    const deleted = await Application.findByIdAndDelete(id);
    if (!deleted) {
      throw new AppError('Application not found', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Application deleted successfully',
      data: { id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createApplication,
  getApplications,
  getApplicationStats,
  getApplicationById,
  updateApplication,
  deleteApplication,
};
