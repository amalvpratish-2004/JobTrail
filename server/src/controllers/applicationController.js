const mongoose = require('mongoose');
const Application = require('../models/Application');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const applicationStatuses = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];

const sortOptions = {
  createdAt_desc: { createdAt: -1 },
  createdAt_asc: { createdAt: 1 },
  appliedDate_desc: { appliedDate: -1, _id: -1 },
  appliedDate_asc: { appliedDate: 1, _id: 1 },
  company_asc: { company: 1, _id: 1 },
  company_desc: { company: -1, _id: -1 },
};

const notFound = () => new ApiError(404, 'Application not found');

const createApplication = asyncHandler(async (req, res) => {
  const application = await Application.create({
    ...req.body,
    user: req.user.id,
  });

  res.status(201).json({ success: true, data: application });
});

const listApplications = asyncHandler(async (req, res) => {
  const { status, search, sort, page, limit } = req.validatedQuery;
  const filter = { user: req.user.id };

  if (status) filter.status = status;
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchRegex = new RegExp(escapedSearch, 'i');
    filter.$or = [{ company: searchRegex }, { role: searchRegex }];
  }

  const [data, total] = await Promise.all([
    Application.find(filter)
      .sort(sortOptions[sort])
      .skip((page - 1) * limit)
      .limit(limit),
    Application.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

const getStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const daysSinceMonday = (now.getUTCDay() + 6) % 7;
  const mondayUtc = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() - daysSinceMonday,
    ),
  );
  const userId = new mongoose.Types.ObjectId(req.user.id);

  const [stats] = await Application.aggregate([
    { $match: { user: userId } },
    {
      $facet: {
        total: [{ $count: 'count' }],
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        appliedThisWeek: [
          { $match: { appliedDate: { $gte: mondayUtc } } },
          { $count: 'count' },
        ],
        overdueFollowUps: [
          {
            $match: {
              followUpDate: { $lt: now },
              status: { $in: ['applied', 'interview'] },
            },
          },
          { $count: 'count' },
        ],
      },
    },
  ]);

  const byStatus = Object.fromEntries(applicationStatuses.map((status) => [status, 0]));
  for (const entry of stats.byStatus) {
    if (Object.hasOwn(byStatus, entry._id)) byStatus[entry._id] = entry.count;
  }

  const responseDenominator =
    byStatus.applied + byStatus.interview + byStatus.offer + byStatus.rejected;
  const responseRate =
    responseDenominator === 0
      ? 0
      : Math.round(
          ((byStatus.interview + byStatus.offer + byStatus.rejected) /
            responseDenominator) *
            1000,
        ) / 10;

  res.status(200).json({
    success: true,
    data: {
      total: stats.total[0]?.count || 0,
      byStatus,
      responseRate,
      appliedThisWeek: stats.appliedThisWeek[0]?.count || 0,
      overdueFollowUps: stats.overdueFollowUps[0]?.count || 0,
    },
  });
});

const getApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!application) throw notFound();

  res.status(200).json({ success: true, data: application });
});

const updateApplication = asyncHandler(async (req, res) => {
  const clearableFields = [
    'location',
    'jobUrl',
    'salary',
    'appliedDate',
    'followUpDate',
    'notes',
  ];
  const set = {};
  const unset = {};

  for (const [field, value] of Object.entries(req.body)) {
    if (clearableFields.includes(field) && (value === null || value === '')) {
      unset[field] = 1;
    } else {
      set[field] = value;
    }
  }

  const update = {};
  if (Object.keys(set).length > 0) update.$set = set;
  if (Object.keys(unset).length > 0) update.$unset = unset;

  const application = await Application.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    update,
    { new: true, runValidators: true },
  );

  if (!application) throw notFound();

  res.status(200).json({ success: true, data: application });
});

const changeApplicationStatus = asyncHandler(async (req, res) => {
  const application = await Application.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { status: req.body.status },
    { new: true, runValidators: true },
  );

  if (!application) throw notFound();

  res.status(200).json({ success: true, data: application });
});

const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOneAndDelete({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!application) throw notFound();

  res.status(200).json({
    success: true,
    data: { id: application._id.toString() },
  });
});

module.exports = {
  createApplication,
  listApplications,
  getStats,
  getApplication,
  updateApplication,
  changeApplicationStatus,
  deleteApplication,
};
