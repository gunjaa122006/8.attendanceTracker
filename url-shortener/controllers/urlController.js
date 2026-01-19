const Url = require('../models/Url');
const { generateShortCode, normalizeUrl } = require('../utils/urlUtils');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

/**
 * @route   POST /api/shorten
 * @desc    Create a short URL
 * @access  Public (rate-limited)
 * @body    { url: string, redirectType?: 301|302 }
 */
exports.createShortUrl = asyncHandler(async (req, res, next) => {
  const { url, redirectType = 301 } = req.body;

  // Normalize URL for duplicate detection
  const normalizedUrl = normalizeUrl(url);

  // Check if URL already exists (prevent duplicates)
  const existingUrl = await Url.findByNormalizedUrl(normalizedUrl);
  
  if (existingUrl) {
    return res.status(200).json({
      success: true,
      message: 'URL already exists',
      data: {
        shortCode: existingUrl.shortCode,
        shortUrl: `${process.env.BASE_URL}/${existingUrl.shortCode}`,
        originalUrl: existingUrl.originalUrl,
        createdAt: existingUrl.createdAt,
        clickCount: existingUrl.clickCount
      }
    });
  }

  // Generate unique short code
  const shortCode = await generateShortCode();

  // Create URL document
  const urlDoc = await Url.create({
    shortCode,
    originalUrl: url,
    normalizedUrl,
    redirectType,
    metadata: {
      createdBy: req.ip,
      userAgent: req.get('user-agent')
    }
  });

  res.status(201).json({
    success: true,
    message: 'Short URL created successfully',
    data: {
      shortCode: urlDoc.shortCode,
      shortUrl: `${process.env.BASE_URL}/${urlDoc.shortCode}`,
      originalUrl: urlDoc.originalUrl,
      redirectType: urlDoc.redirectType,
      createdAt: urlDoc.createdAt
    }
  });
});

/**
 * @route   GET /:shortCode
 * @desc    Redirect to original URL
 * @access  Public
 */
exports.redirectToOriginal = asyncHandler(async (req, res, next) => {
  const { shortCode } = req.params;

  // Find URL by short code
  const urlDoc = await Url.findByShortCode(shortCode.toLowerCase());

  if (!urlDoc) {
    return next(new AppError('Short URL not found', 404));
  }

  // Increment click count asynchronously (don't block redirect)
  // Using updateOne for better performance than loading and saving document
  Url.updateOne(
    { _id: urlDoc._id },
    { 
      $inc: { clickCount: 1 },
      $set: { lastAccessedAt: new Date() }
    }
  ).exec().catch(err => {
    console.error('Failed to update click count:', err);
  });

  // Redirect with appropriate status code
  res.redirect(urlDoc.redirectType, urlDoc.originalUrl);
});

/**
 * @route   GET /api/urls/:shortCode
 * @desc    Get URL metadata (admin/debug)
 * @access  Public (should be protected in production)
 */
exports.getUrlMetadata = asyncHandler(async (req, res, next) => {
  const { shortCode } = req.params;

  const urlDoc = await Url.findByShortCode(shortCode.toLowerCase());

  if (!urlDoc) {
    return next(new AppError('Short URL not found', 404));
  }

  res.status(200).json({
    success: true,
    data: {
      shortCode: urlDoc.shortCode,
      shortUrl: `${process.env.BASE_URL}/${urlDoc.shortCode}`,
      originalUrl: urlDoc.originalUrl,
      redirectType: urlDoc.redirectType,
      clickCount: urlDoc.clickCount,
      createdAt: urlDoc.createdAt,
      lastAccessedAt: urlDoc.lastAccessedAt,
      isActive: urlDoc.isActive
    }
  });
});

/**
 * @route   GET /api/urls
 * @desc    Get all URLs with pagination (admin)
 * @access  Public (should be protected in production)
 * @query   { page?: number, limit?: number, sortBy?: string }
 */
exports.getAllUrls = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const sortBy = req.query.sortBy || '-createdAt'; // -createdAt = newest first

  // Validate pagination parameters
  if (page < 1 || limit < 1 || limit > 100) {
    return next(new AppError('Invalid pagination parameters', 400));
  }

  const skip = (page - 1) * limit;

  // Execute query with pagination
  const [urls, total] = await Promise.all([
    Url.find({ isActive: true })
      .select('-metadata -normalizedUrl -__v')
      .sort(sortBy)
      .skip(skip)
      .limit(limit)
      .lean(),
    Url.countDocuments({ isActive: true })
  ]);

  // Add full short URL to each result
  const urlsWithShortUrl = urls.map(url => ({
    ...url,
    shortUrl: `${process.env.BASE_URL}/${url.shortCode}`
  }));

  res.status(200).json({
    success: true,
    data: {
      urls: urlsWithShortUrl,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

/**
 * @route   DELETE /api/urls/:shortCode
 * @desc    Deactivate a short URL (soft delete)
 * @access  Public (should be protected in production)
 */
exports.deactivateUrl = asyncHandler(async (req, res, next) => {
  const { shortCode } = req.params;

  const urlDoc = await Url.findOne({ shortCode: shortCode.toLowerCase() });

  if (!urlDoc) {
    return next(new AppError('Short URL not found', 404));
  }

  if (!urlDoc.isActive) {
    return next(new AppError('Short URL is already deactivated', 400));
  }

  urlDoc.isActive = false;
  await urlDoc.save();

  res.status(200).json({
    success: true,
    message: 'Short URL deactivated successfully',
    data: {
      shortCode: urlDoc.shortCode,
      isActive: urlDoc.isActive
    }
  });
});

/**
 * @route   GET /api/stats
 * @desc    Get overall statistics
 * @access  Public (should be protected in production)
 */
exports.getStats = asyncHandler(async (req, res, next) => {
  const [
    totalUrls,
    activeUrls,
    totalClicks,
    topUrls
  ] = await Promise.all([
    Url.countDocuments(),
    Url.countDocuments({ isActive: true }),
    Url.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, total: { $sum: '$clickCount' } } }
    ]),
    Url.find({ isActive: true })
      .select('shortCode originalUrl clickCount')
      .sort('-clickCount')
      .limit(10)
      .lean()
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalUrls,
      activeUrls,
      inactiveUrls: totalUrls - activeUrls,
      totalClicks: totalClicks[0]?.total || 0,
      topUrls: topUrls.map(url => ({
        shortCode: url.shortCode,
        shortUrl: `${process.env.BASE_URL}/${url.shortCode}`,
        originalUrl: url.originalUrl,
        clickCount: url.clickCount
      }))
    }
  });
});
