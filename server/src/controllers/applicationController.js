const Application = require('../models/Application');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const sortOptions = {
  createdAt_desc: { createdAt: -1 },
  createdAt_asc: { createdAt: 1 },
  appliedDate_desc: { appliedDate: -1 },
  appliedDate_asc: { appliedDate: 1 },
  company_asc: { company: 1 },
  company_desc: { company: -1 },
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

const getApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user.id,
  });

  if (!application) throw notFound();

  res.status(200).json({ success: true, data: application });
});

const updateApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    req.body,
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
  getApplication,
  updateApplication,
  changeApplicationStatus,
  deleteApplication,
};
