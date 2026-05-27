const Report = require('../models/Report');

// @desc    Create a report
// @route   POST /api/reports
const createReport = async (req, res) => {
  try {
    const { reason, description, articleId } = req.body;

    // Check if user already reported this article
    const existingReport = await Report.findOne({
      article: articleId,
      reportedBy: req.user._id,
      status: 'pending',
    });

    if (existingReport) {
      return res.status(400).json({ message: 'You already reported this article' });
    }

    const report = await Report.create({
      reason,
      description,
      article: articleId,
      reportedBy: req.user._id,
    });

    res.status(201).json({ message: 'Report submitted successfully', report });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all reports (for admin/moderator dashboard)
// @route   GET /api/reports
const getReports = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const reports = await Report.find(filter)
      .populate('article', 'title slug author')
      .populate('reportedBy', 'name email')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Report.countDocuments(filter);

    res.json({
      reports,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalReports: total,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update report status
// @route   PUT /api/reports/:id
const updateReportStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      {
        status,
        reviewedBy: req.user._id,
      },
      { new: true }
    );

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createReport, getReports, updateReportStatus };
