import { Router, Request, Response } from 'express';
import GalleryAlbum from '../models/GalleryAlbum.js';
import GalleryImage from '../models/GalleryImage.js';
import { sendSuccess, sendError, sendPaginated } from '../utils/response.js';

const router = Router();

// GET /api/gallery/albums
router.get('/albums', async (_req: Request, res: Response) => {
  try {
    const albums = await GalleryAlbum.find({ isPublished: true })
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    const formatted = await Promise.all(
      albums.map(async (a: any) => {
        const imageCount = await GalleryImage.countDocuments({ albumId: a._id });
        return {
          id: a._id.toString(),
          _id: a._id.toString(),
          name: a.name,
          name_te: a.nameTe,
          slug: a.slug,
          description: a.description,
          cover_image: a.coverImage,
          coverImage: a.coverImage,
          image_count: imageCount,
          imageCount,
        };
      })
    );

    sendSuccess(res, formatted);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// GET /api/gallery/albums/:slug
router.get('/albums/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    let album = await GalleryAlbum.findOne({ slug, isPublished: true }).lean();

    if (!album && slug.match(/^[0-9a-fA-F]{24}$/)) {
      album = await GalleryAlbum.findOne({ _id: slug, isPublished: true }).lean();
    }

    if (!album) {
      sendError(res, 'NOT_FOUND', 'Album not found', 404);
      return;
    }

    const images = await GalleryImage.find({ albumId: (album as any)._id })
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    const formattedImages = images.map((img: any) => ({
      id: img._id.toString(),
      _id: img._id.toString(),
      url: img.imageUrl,
      imageUrl: img.imageUrl,
      thumbnail_url: img.thumbnailUrl,
      thumbnailUrl: img.thumbnailUrl,
      caption: img.caption,
      caption_te: img.captionTe,
      alt_text: img.altText,
      altText: img.altText,
    }));

    sendSuccess(res, {
      id: (album as any)._id.toString(),
      _id: (album as any)._id.toString(),
      name: album.name,
      name_te: album.nameTe,
      slug: album.slug,
      description: album.description,
      cover_image: album.coverImage,
      coverImage: album.coverImage,
      images: formattedImages,
    });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// GET /api/gallery/images
router.get('/images', async (req: Request, res: Response) => {
  try {
    const { album_id, albumId, page = '1', limit = '30' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 30));

    const filter: any = {};
    const targetAlbumId = album_id || albumId;
    if (targetAlbumId) filter.albumId = targetAlbumId;

    const total = await GalleryImage.countDocuments(filter);
    const images = await GalleryImage.find(filter)
      .populate('albumId')
      .sort({ displayOrder: 1, createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    const formatted = images.map((img: any) => ({
      id: img._id.toString(),
      _id: img._id.toString(),
      album_id: img.albumId?._id?.toString() || img.albumId?.toString(),
      album_name: img.albumId?.name || '',
      url: img.imageUrl,
      imageUrl: img.imageUrl,
      thumbnail_url: img.thumbnailUrl,
      thumbnailUrl: img.thumbnailUrl,
      caption: img.caption,
      caption_te: img.captionTe,
      alt_text: img.altText,
      altText: img.altText,
    }));

    sendPaginated(res, formatted, pageNum, limitNum, total);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

export default router;