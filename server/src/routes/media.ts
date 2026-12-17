import { Router, Request, Response } from 'express';
import GalleryImage, { ImageCategory, MediaContext, ImageSourceType, LicenseStatus } from '../models/GalleryImage.js';
import AudioTrack, { AudioSourceType, AudioLicenseStatus } from '../models/AudioTrack.js';
import MediaLog from '../models/MediaLog.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { sendSuccess, sendError, sendPaginated } from '../utils/response.js';

const router = Router();

// ==========================================
// PUBLIC ENDPOINTS (Strict: Only Approved)
// ==========================================

import GalleryVideo from '../models/GalleryVideo.js';

// GET /api/media/images - Public approved images
router.get('/images', async (req: Request, res: Response) => {
  try {
    const { category, context, featured, page = '1', limit = '30' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 30));

    // MANDATORY PUBLISHING RULE:
    // Only isApproved === true && isPublished === true images appear publicly
    const query: any = {
      isApproved: true,
      isPublished: true,
    };

    if (category) {
      if (category === 'ARCHANA') {
        query.category = { $in: ['ARCHANA', 'SEVAS'] };
      } else if (category === 'TEMPLE') {
        query.category = { $in: ['TEMPLE', 'DEITY'] };
      } else {
        query.category = category as ImageCategory;
      }
    }
    if (context) query.context = context as MediaContext;
    if (featured === 'true') query.isFeatured = true;

    const total = await GalleryImage.countDocuments(query);
    const images = await GalleryImage.find(query)
      .populate('albumId', 'name nameTe slug')
      .sort({ displayOrder: 1, createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    const formatted = images.map((img: any) => ({
      id: img._id.toString(),
      _id: img._id.toString(),
      imageUrl: img.imageUrl,
      thumbnailUrl: img.thumbnailUrl || img.imageUrl,
      fallbackImageUrl: img.fallbackImageUrl,
      sourceUrl: img.sourceUrl || 'https://www.instagram.com/sriranganadhaswamytemple/',
      caption: img.caption,
      captionTe: img.captionTe,
      altText: img.altText || 'Sri Ranganatha Swamy Temple',
      category: img.category,
      context: img.context,
      sourceType: img.sourceType,
      licenseStatus: img.licenseStatus,
      isApproved: img.isApproved,
      isFeatured: img.isFeatured,
      album: img.albumId ? {
        id: img.albumId._id.toString(),
        name: img.albumId.name,
        nameTe: img.albumId.nameTe,
        slug: img.albumId.slug,
      } : null,
    }));

    sendPaginated(res, formatted, pageNum, limitNum, total);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// GET /api/media/videos - Public approved videos
router.get('/videos', async (req: Request, res: Response) => {
  try {
    const { category, featured } = req.query;
    const query: any = {
      isApproved: true,
      isPublished: true,
    };
    if (category) query.category = category;
    if (featured === 'true') query.isFeatured = true;

    const videos = await GalleryVideo.find(query)
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    const videoPhotoFallbacks = [
      '/media/photos/insta_photo_8.png',
      '/media/photos/insta_photo_9.png',
      '/media/photos/insta_photo_10.png',
      '/media/photos/insta_photo_2.png',
      '/media/photos/insta_photo_11.png',
      '/media/photos/insta_photo_6.png',
      '/media/photos/insta_photo_12.png',
      '/media/photos/insta_photo_1.png',
    ];

    const formatted = videos.map((v: any, idx: number) => {
      const rawThumb = v.thumbnailUrl || '';
      const resolvedThumb =
        !rawThumb || rawThumb.endsWith('.svg')
          ? videoPhotoFallbacks[idx % videoPhotoFallbacks.length]
          : rawThumb;

      return {
        id: v._id.toString(),
        _id: v._id.toString(),
        title: v.title,
        titleTe: v.titleTe,
        caption: v.caption,
        captionTe: v.captionTe,
        videoUrl: v.videoUrl,
        thumbnailUrl: resolvedThumb,
        sourceUrl: v.sourceUrl || 'https://www.instagram.com/sriranganadhaswamytemple/',
        category: v.category,
        sourceType: v.sourceType,
        duration: v.duration,
        isApproved: v.isApproved,
        isFeatured: v.isFeatured,
        createdAt: v.createdAt,
      };
    });

    sendSuccess(res, formatted);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// GET /api/media/audio - Public approved audio tracks
router.get('/audio', async (_req: Request, res: Response) => {
  try {
    // MANDATORY PUBLISHING RULE: Only isApproved: true and isPublished: true
    const tracks = await AudioTrack.find({ isApproved: true, isPublished: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();

    const formatted = tracks.map((t: any) => ({
      id: t._id.toString(),
      _id: t._id.toString(),
      audioUrl: t.audioUrl,
      fallbackAudioUrl: t.fallbackAudioUrl,
      spotifyTrackId: t.spotifyTrackId || '47feCOJj5ApIMSwJhIIEVD',
      spotifyUrl: t.spotifyUrl || 'https://open.spotify.com/track/47feCOJj5ApIMSwJhIIEVD',
      artist: t.artist || 'S. J. Jananiy',
      title: t.title || 'Om Namo Venkateshaya Chanting',
      titleTe: t.titleTe || 'ఓం నమో వేంకటేశాయ భక్తి స్తోత్రం',
      description: t.description || 'Sacred chanting by S. J. Jananiy',
      duration: t.duration || 215,
      sourceType: t.sourceType || 'OFFICIAL_SPOTIFY_EMBED',
      licenseStatus: t.licenseStatus || 'VERIFIED',
      isApproved: t.isApproved,
    }));

    sendSuccess(res, formatted);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// POST /api/media/log-failure - Telemetry for image/audio loading failures
router.post('/log-failure', async (req: Request, res: Response) => {
  try {
    const { assetId, assetType, url, failureType, context } = req.body;
    if (!assetType || !url) {
      sendError(res, 'VALIDATION_ERROR', 'assetType and url are required', 400);
      return;
    }

    await MediaLog.create({
      assetId,
      assetType: assetType.toUpperCase() === 'AUDIO' ? 'AUDIO' : 'IMAGE',
      url,
      failureType: failureType || 'LOAD_ERROR',
      context,
      userAgent: req.headers['user-agent'],
      timestamp: new Date(),
    });

    sendSuccess(res, { logged: true });
  } catch (error: any) {
    // Non-blocking telemetry response
    res.status(200).json({ success: false, message: error.message });
  }
});

// ==========================================
// ADMIN ENDPOINTS (Restricted: Auth & Role)
// ==========================================

// GET /api/media/admin/images - View all images including pending/rejected
router.get('/admin/images', authenticate, requireRole(['SUPER_ADMIN', 'TEMPLE_ADMIN', 'GALLERY_MANAGER', 'CONTENT_EDITOR']), async (req: Request, res: Response) => {
  try {
    const { category, isApproved, page = '1', limit = '50' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 50));

    const filter: any = {};
    if (category) filter.category = category;
    if (isApproved !== undefined) filter.isApproved = isApproved === 'true';

    const total = await GalleryImage.countDocuments(filter);
    const images = await GalleryImage.find(filter)
      .populate('approvedBy', 'name email')
      .populate('albumId', 'name')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    sendPaginated(res, images, pageNum, limitNum, total);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// POST /api/media/admin/images - Create image metadata (requires review unless auto-approved)
router.post('/admin/images', authenticate, requireRole(['SUPER_ADMIN', 'TEMPLE_ADMIN', 'GALLERY_MANAGER']), async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const {
      imageUrl,
      thumbnailUrl,
      fallbackImageUrl,
      caption,
      captionTe,
      altText,
      category,
      context,
      sourceType,
      licenseStatus,
      isApproved,
      albumId,
      displayOrder,
    } = req.body;

    if (!imageUrl) {
      sendError(res, 'VALIDATION_ERROR', 'imageUrl is required', 400);
      return;
    }

    const newImage = await GalleryImage.create({
      imageUrl,
      thumbnailUrl: thumbnailUrl || imageUrl,
      fallbackImageUrl,
      caption,
      captionTe,
      altText: altText || 'Sri Ranganatha Swamy Temple',
      category: category || 'TEMPLE',
      context: context || 'GALLERY',
      sourceType: sourceType || 'TEMPLE_ADMIN_UPLOAD',
      licenseStatus: licenseStatus || 'VERIFIED',
      isApproved: isApproved === true,
      approvedBy: isApproved === true ? user.id : undefined,
      approvedAt: isApproved === true ? new Date() : undefined,
      albumId: albumId || undefined,
      displayOrder: displayOrder || 0,
    });

    sendSuccess(res, newImage, 201);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// PATCH /api/media/admin/images/:id/approve - Approve or Reject an image
router.patch('/admin/images/:id/approve', authenticate, requireRole(['SUPER_ADMIN', 'TEMPLE_ADMIN', 'GALLERY_MANAGER']), async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { id } = req.params;
    const { isApproved } = req.body;

    const img = await GalleryImage.findById(id);
    if (!img) {
      sendError(res, 'NOT_FOUND', 'Image not found', 404);
      return;
    }

    img.isApproved = !!isApproved;
    if (img.isApproved) {
      img.approvedBy = user.id;
      img.approvedAt = new Date();
    } else {
      img.approvedBy = undefined;
      img.approvedAt = undefined;
    }
    await img.save();

    sendSuccess(res, img);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// DELETE /api/media/admin/images/:id
router.delete('/admin/images/:id', authenticate, requireRole(['SUPER_ADMIN', 'TEMPLE_ADMIN', 'GALLERY_MANAGER']), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await GalleryImage.findByIdAndDelete(id);
    sendSuccess(res, { deleted: true });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// ==========================================
// ADMIN AUDIO ENDPOINTS
// ==========================================

// GET /api/media/admin/audio - View all audio tracks including unapproved
router.get('/admin/audio', authenticate, requireRole(['SUPER_ADMIN', 'TEMPLE_ADMIN', 'CONTENT_EDITOR']), async (_req: Request, res: Response) => {
  try {
    const tracks = await AudioTrack.find()
      .populate('approvedBy', 'name email')
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    sendSuccess(res, tracks);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// POST /api/media/admin/audio - Upload / Register new audio track
router.post('/admin/audio', authenticate, requireRole(['SUPER_ADMIN', 'TEMPLE_ADMIN']), async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const {
      title,
      titleTe,
      description,
      audioUrl,
      fallbackAudioUrl,
      duration,
      sourceType,
      licenseStatus,
      isApproved,
      isPublished,
      displayOrder,
    } = req.body;

    if (!title || !audioUrl) {
      sendError(res, 'VALIDATION_ERROR', 'Title and audioUrl are required', 400);
      return;
    }

    const newTrack = await AudioTrack.create({
      title: title.trim(),
      titleTe: titleTe?.trim(),
      description: description?.trim(),
      audioUrl: audioUrl.trim(),
      fallbackAudioUrl: fallbackAudioUrl?.trim(),
      duration: duration || 0,
      sourceType: sourceType || 'TEMPLE_RECORDING',
      licenseStatus: licenseStatus || 'VERIFIED',
      isApproved: isApproved === true,
      isPublished: isPublished !== false,
      approvedBy: isApproved === true ? user.id : undefined,
      approvedAt: isApproved === true ? new Date() : undefined,
      displayOrder: displayOrder || 0,
    });

    sendSuccess(res, newTrack, 201);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// PATCH /api/media/admin/audio/:id/approve - Approve or Reject an audio track
router.patch('/admin/audio/:id/approve', authenticate, requireRole(['SUPER_ADMIN', 'TEMPLE_ADMIN']), async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { id } = req.params;
    const { isApproved } = req.body;

    const track = await AudioTrack.findById(id);
    if (!track) {
      sendError(res, 'NOT_FOUND', 'Audio track not found', 404);
      return;
    }

    track.isApproved = !!isApproved;
    if (track.isApproved) {
      track.approvedBy = user.id;
      track.approvedAt = new Date();
    } else {
      track.approvedBy = undefined;
      track.approvedAt = undefined;
    }
    await track.save();

    sendSuccess(res, track);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// PATCH /api/media/admin/audio/:id - Update audio track metadata
router.patch('/admin/audio/:id', authenticate, requireRole(['SUPER_ADMIN', 'TEMPLE_ADMIN']), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      title,
      titleTe,
      description,
      audioUrl,
      fallbackAudioUrl,
      duration,
      sourceType,
      licenseStatus,
      isPublished,
      displayOrder,
    } = req.body;

    const track = await AudioTrack.findById(id);
    if (!track) {
      sendError(res, 'NOT_FOUND', 'Audio track not found', 404);
      return;
    }

    if (title !== undefined) track.title = title.trim();
    if (titleTe !== undefined) track.titleTe = titleTe.trim();
    if (description !== undefined) track.description = description.trim();
    if (audioUrl !== undefined) track.audioUrl = audioUrl.trim();
    if (fallbackAudioUrl !== undefined) track.fallbackAudioUrl = fallbackAudioUrl.trim();
    if (duration !== undefined) track.duration = duration;
    if (sourceType !== undefined) track.sourceType = sourceType;
    if (licenseStatus !== undefined) track.licenseStatus = licenseStatus;
    if (isPublished !== undefined) track.isPublished = isPublished;
    if (displayOrder !== undefined) track.displayOrder = displayOrder;

    await track.save();
    sendSuccess(res, track);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// DELETE /api/media/admin/audio/:id - Delete audio track
router.delete('/admin/audio/:id', authenticate, requireRole(['SUPER_ADMIN', 'TEMPLE_ADMIN']), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await AudioTrack.findByIdAndDelete(id);
    sendSuccess(res, { deleted: true });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// GET /api/media/admin/videos - List all videos for admin
router.get('/admin/videos', authenticate, requireRole(['SUPER_ADMIN', 'TEMPLE_ADMIN']), async (_req: Request, res: Response) => {
  try {
    const videos = await GalleryVideo.find().sort({ createdAt: -1 }).lean();
    sendSuccess(res, videos);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// POST /api/media/admin/videos - Add a new temple video
router.post('/admin/videos', authenticate, requireRole(['SUPER_ADMIN', 'TEMPLE_ADMIN']), async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { title, titleTe, caption, captionTe, videoUrl, thumbnailUrl, sourceUrl, category, sourceType, duration, isApproved, isPublished } = req.body;

    if (!title || !videoUrl) {
      sendError(res, 'VALIDATION_ERROR', 'Title and Video URL are required', 400);
      return;
    }

    const video = new GalleryVideo({
      title: title.trim(),
      titleTe: titleTe?.trim(),
      caption: caption?.trim(),
      captionTe: captionTe?.trim(),
      videoUrl: videoUrl.trim(),
      thumbnailUrl: thumbnailUrl?.trim(),
      sourceUrl: sourceUrl?.trim() || 'https://www.instagram.com/sriranganadhaswamytemple/',
      category: category || 'GENERAL',
      sourceType: sourceType || 'OFFICIAL_INSTAGRAM',
      duration: duration || 60,
      isApproved: isApproved !== undefined ? isApproved : true,
      isPublished: isPublished !== undefined ? isPublished : true,
      approvedBy: isApproved ? user.id : undefined,
      approvedAt: isApproved ? new Date() : undefined,
    });

    await video.save();
    sendSuccess(res, video, 201);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// PATCH /api/media/admin/videos/:id/approve - Approve/Reject video
router.patch('/admin/videos/:id/approve', authenticate, requireRole(['SUPER_ADMIN', 'TEMPLE_ADMIN']), async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { id } = req.params;
    const { isApproved } = req.body;

    const video = await GalleryVideo.findById(id);
    if (!video) {
      sendError(res, 'NOT_FOUND', 'Video not found', 404);
      return;
    }

    video.isApproved = !!isApproved;
    if (video.isApproved) {
      video.approvedBy = user.id;
      video.approvedAt = new Date();
    } else {
      video.approvedBy = undefined;
      video.approvedAt = undefined;
    }
    await video.save();
    sendSuccess(res, video);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// DELETE /api/media/admin/videos/:id - Delete video
router.delete('/admin/videos/:id', authenticate, requireRole(['SUPER_ADMIN', 'TEMPLE_ADMIN']), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await GalleryVideo.findByIdAndDelete(id);
    sendSuccess(res, { deleted: true });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// GET /api/media/admin/logs - Failure telemetry metrics
router.get('/admin/logs', authenticate, requireRole(['SUPER_ADMIN', 'TEMPLE_ADMIN']), async (_req: Request, res: Response) => {
  try {
    const totalFailures = await MediaLog.countDocuments();
    const recentLogs = await MediaLog.find().sort({ timestamp: -1 }).limit(100).lean();
    const failuresByType = await MediaLog.aggregate([
      { $group: { _id: '$failureType', count: { $sum: 1 } } }
    ]);

    sendSuccess(res, {
      totalFailures,
      failuresByType,
      recentLogs,
    });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

export default router;
