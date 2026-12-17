import React, { useEffect, useState, useCallback } from 'react';
import api from '../lib/api';
import SafeImage from '../components/media/SafeImage';
import { DevotionalDivider, BrassDeepam, SacredLotus } from '../components/ui/TempleMotifs';

export interface GalleryItem {
  id: string;
  _id?: string;
  imageUrl: string;
  thumbnailUrl?: string;
  fallbackImageUrl?: string;
  sourceUrl?: string;
  caption?: string;
  captionTe?: string;
  altText?: string;
  category: string;
  sourceType?: string;
  isApproved?: boolean;
}

export interface VideoItem {
  id: string;
  _id?: string;
  title: string;
  titleTe?: string;
  caption?: string;
  captionTe?: string;
  videoUrl: string;
  thumbnailUrl?: string;
  sourceUrl?: string;
  category: string;
  duration?: number;
}

const CATEGORIES = [
  { key: 'ALL', label: 'All Media', labelTe: 'అన్ని' },
  { key: 'TEMPLE', label: 'Temple & Gopuram', labelTe: 'ఆలయం & గోపురం' },
  { key: 'DEITY', label: 'Deity & Sanctum', labelTe: 'స్వామివారి సన్నిధి' },
  { key: 'DAILY_POOJA', label: 'Daily Pooja', labelTe: 'నిత్య పూజలు' },
  { key: 'ARCHANA', label: 'Archana & Sevas', labelTe: 'అర్చన & సేవలు' },
  { key: 'FESTIVALS', label: 'Festivals & Utsavams', labelTe: 'పండుగలు & ఉత్సవాలు' },
  { key: 'DECORATIONS', label: 'Decorations', labelTe: 'అలంకరణలు' },
  { key: 'DEVOTEES', label: 'Devotees', labelTe: 'భక్తులు' },
  { key: 'VIDEOS', label: 'Official Videos', labelTe: 'వీడియోలు' },
];

export default function Gallery() {
  const [activeTab, setActiveTab] = useState<'photos' | 'videos'>('photos');
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  const fetchMedia = () => {
    setLoading(true);
    const catQuery = selectedCategory === 'ALL' || selectedCategory === 'VIDEOS' ? '' : `category=${selectedCategory}&`;
    
    Promise.all([
      api.get(`/media/images?${catQuery}limit=50`),
      api.get(`/media/videos`),
    ])
      .then(([imgRes, vidRes]) => {
        if (imgRes.data.success) {
          const raw = imgRes.data.data;
          const imageList = Array.isArray(raw) ? raw : (raw?.items || []);
          setItems(imageList);
        }
        if (vidRes.data.success) {
          const rawVid = vidRes.data.data;
          const videoList = Array.isArray(rawVid) ? rawVid : (rawVid?.items || []);
          setVideos(videoList);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (selectedCategory === 'VIDEOS') {
      setActiveTab('videos');
    } else {
      setActiveTab('photos');
    }
    fetchMedia();
  }, [selectedCategory]);

  const activeItem = lightboxIndex !== null ? items[lightboxIndex] : null;

  const handleNext = useCallback(() => {
    if (lightboxIndex !== null && items.length > 0) {
      setLightboxIndex((lightboxIndex + 1) % items.length);
      setZoomLevel(1);
    }
  }, [lightboxIndex, items.length]);

  const handlePrev = useCallback(() => {
    if (lightboxIndex !== null && items.length > 0) {
      setLightboxIndex((lightboxIndex - 1 + items.length) % items.length);
      setZoomLevel(1);
    }
  }, [lightboxIndex, items.length]);

  const handleClose = useCallback(() => {
    setLightboxIndex(null);
    setZoomLevel(1);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'Escape') handleClose();
      if (e.key === '+' || e.key === '=') setZoomLevel(prev => Math.min(2.5, prev + 0.25));
      if (e.key === '-') setZoomLevel(prev => Math.max(0.75, prev - 0.25));
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, handleNext, handlePrev, handleClose]);

  return (
    <div className="min-h-screen bg-stone-50 py-10 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-temple-maroon text-xs font-semibold mb-3">
            <BrassDeepam className="w-4 h-4 text-amber-600" />
            <span>శ్రీ రంగనాథ స్వామి దివ్య దర్శన చిత్రమాలిక</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-temple-maroon">
            Official Temple Gallery
          </h1>
          <p className="text-stone-600 text-sm mt-2 max-w-xl mx-auto">
            Sacred glimpses of Sri Ranganatha Swamy Temple, daily archanas, alankarams, and festive brahmotsavam celebrations.
          </p>

          {/* Official Instagram Source Attribution Banner */}
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-950 via-stone-900 to-amber-950 text-amber-200 text-xs font-medium border border-amber-500/30 shadow-md">
            <span>📸 Official Instagram Source:</span>
            <a
              href="https://www.instagram.com/sriranganadhaswamytemple/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 hover:text-white underline font-bold"
            >
              @sriranganadhaswamytemple ↗
            </a>
          </div>
        </div>

        {/* Media Type Tabs (Photos vs Videos) */}
        <div className="flex justify-center mb-6">
          <div className="bg-stone-200/80 p-1 rounded-2xl flex items-center gap-1 border border-stone-300">
            <button
              onClick={() => {
                setActiveTab('photos');
                if (selectedCategory === 'VIDEOS') setSelectedCategory('ALL');
              }}
              className={`px-6 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                activeTab === 'photos'
                  ? 'bg-temple-maroon text-white shadow-md'
                  : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              📷 Photo Archive ({items.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('videos');
                setSelectedCategory('VIDEOS');
              }}
              className={`px-6 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                activeTab === 'videos'
                  ? 'bg-temple-maroon text-white shadow-md'
                  : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              🎥 Temple Videos ({videos.length})
            </button>
          </div>
        </div>

        {/* Category Filters */}
        {activeTab === 'photos' && (
          <div className="flex items-center gap-2 overflow-x-auto pb-4 pt-2 scrollbar-thin max-w-full justify-start lg:justify-center">
            {CATEGORIES.filter(c => c.key !== 'VIDEOS').map(cat => (
              <button
                key={cat.key}
                onClick={() => setSelectedCategory(cat.key)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-200 border ${
                  selectedCategory === cat.key
                    ? 'bg-temple-maroon text-amber-100 border-temple-maroon shadow-md font-semibold'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-amber-50 hover:border-amber-300'
                }`}
              >
                <span>{cat.label}</span>
                <span className="hidden md:inline text-[11px] opacity-75 ml-1 font-telugu">({cat.labelTe})</span>
              </button>
            ))}
          </div>
        )}

        <DevotionalDivider />

        {/* PHOTOS GRID */}
        {activeTab === 'photos' && (
          <>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="aspect-[4/3] rounded-2xl bg-stone-200 animate-pulse" />
                ))}
              </div>
            ) : items.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 mt-6">
                {items.map((img, idx) => (
                  <div
                    key={img.id || img._id || idx}
                    onClick={() => {
                      setLightboxIndex(idx);
                      setZoomLevel(1);
                    }}
                    className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer border border-amber-200/70 hover:-translate-y-1"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-stone-900">
                      <SafeImage
                        src={img.thumbnailUrl || img.imageUrl}
                        fallbackSrc={img.fallbackImageUrl}
                        context="gallery"
                        alt={img.altText || img.caption || 'Sri Ranganatha Swamy Temple Photo'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        showPendingBadge={false}
                      />
                    </div>

                    {/* Overlay Caption on Hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 text-white">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-amber-300">
                        {img.category}
                      </span>
                      <h4 className="font-serif font-bold text-sm text-amber-100 mt-0.5 line-clamp-1">
                        {img.caption || 'Sacred Darshan View'}
                      </h4>
                      {img.captionTe && (
                        <p className="text-xs text-amber-200/80 font-telugu line-clamp-1">
                          {img.captionTe}
                        </p>
                      )}
                      <span className="text-[11px] text-amber-400 mt-2 flex items-center gap-1 font-medium">
                        <span>🔍</span> Click to view full image
                      </span>
                    </div>

                    {/* Subtitle below card */}
                    <div className="p-3 bg-white border-t border-stone-100">
                      <p className="text-xs font-semibold text-stone-800 truncate">
                        {img.caption || 'Sacred Moment'}
                      </p>
                      <p className="text-[11px] text-stone-500 font-telugu truncate">
                        {img.captionTe || 'శ్రీ రంగనాథ స్వామి దివ్య సన్నిధి'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl border border-stone-200 my-6">
                <SacredLotus className="w-12 h-12 text-amber-500 mx-auto mb-3" />
                <h3 className="text-lg font-serif font-bold text-temple-maroon">
                  No Photos in this Category
                </h3>
                <p className="text-stone-500 text-xs mt-1">
                  Official photographs are uploaded periodically from the temple archives.
                </p>
              </div>
            )}
          </>
        )}

        {/* VIDEOS GRID */}
        {activeTab === 'videos' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {videos.map((vid) => (
              <div
                key={vid.id || vid._id}
                className="bg-white rounded-2xl overflow-hidden shadow-md border border-amber-200/70 hover:shadow-xl transition group flex flex-col justify-between"
              >
                <div className="relative aspect-video bg-stone-900 flex items-center justify-center overflow-hidden">
                  <SafeImage
                    src={vid.thumbnailUrl}
                    context="festival"
                    alt={vid.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    showPendingBadge={false}
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <button
                      onClick={() => setActiveVideo(vid)}
                      className="w-14 h-14 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center text-xl font-bold shadow-2xl hover:scale-110 transition cursor-pointer"
                      title="Play Video"
                    >
                      ▶
                    </button>
                  </div>
                  <div className="absolute top-3 right-3 bg-black/70 px-2.5 py-1 rounded-full text-[10px] text-amber-300 font-bold border border-white/10">
                    {vid.category}
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-serif font-bold text-base text-temple-maroon leading-snug">
                      {vid.title}
                    </h4>
                    {vid.titleTe && <p className="text-xs text-amber-800/80 font-telugu mt-0.5">{vid.titleTe}</p>}
                    {vid.caption && <p className="text-xs text-stone-600 mt-2 leading-relaxed">{vid.caption}</p>}
                  </div>

                  <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                    <a
                      href={vid.sourceUrl || 'https://www.instagram.com/sriranganadhaswamytemple/'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-amber-700 hover:text-amber-900 font-semibold flex items-center gap-1"
                    >
                      <span>📸 Instagram Reel</span>
                      <span>↗</span>
                    </a>
                    <button
                      onClick={() => setActiveVideo(vid)}
                      className="px-3 py-1.5 bg-temple-maroon text-white font-medium text-xs rounded-lg hover:bg-amber-950 transition"
                    >
                      Watch Video
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* DIRECT IN-SITE VIDEO VIEWER MODAL */}
        {activeVideo && (
          <VideoPlayerModal
            video={activeVideo}
            onClose={() => setActiveVideo(null)}
          />
        )}

        {/* FULLSCREEN PHOTO LIGHTBOX */}
        {activeItem && (
          <div
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center justify-between p-4 sm:p-6 animate-in fade-in duration-200"
            role="dialog"
            aria-modal="true"
            aria-label="Image Lightbox"
          >
            {/* Top Toolbar */}
            <div className="w-full max-w-6xl flex items-center justify-between text-white pb-3 border-b border-white/10">
              <div className="flex items-center gap-3">
                <BrassDeepam className="w-5 h-5 text-amber-400" />
                <div>
                  <span className="text-xs text-amber-400 font-bold uppercase tracking-wider">
                    {activeItem.category}
                  </span>
                  <span className="text-xs text-stone-400 ml-3">
                    {lightboxIndex !== null ? `${lightboxIndex + 1} of ${items.length}` : ''}
                  </span>
                </div>
              </div>

              {/* Zoom & Close Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setZoomLevel(prev => Math.max(0.75, prev - 0.25))}
                  className="p-2 text-stone-300 hover:text-white rounded-lg bg-white/10 hover:bg-white/20 transition text-sm"
                  title="Zoom Out (-)"
                  aria-label="Zoom Out"
                >
                  🔍−
                </button>
                <button
                  onClick={() => setZoomLevel(1)}
                  className="px-2.5 py-1 text-xs text-stone-300 hover:text-white rounded-lg bg-white/10 hover:bg-white/20 transition font-mono"
                  title="Reset Zoom"
                >
                  {Math.round(zoomLevel * 100)}%
                </button>
                <button
                  onClick={() => setZoomLevel(prev => Math.min(2.5, prev + 0.25))}
                  className="p-2 text-stone-300 hover:text-white rounded-lg bg-white/10 hover:bg-white/20 transition text-sm"
                  title="Zoom In (+)"
                  aria-label="Zoom In"
                >
                  🔍+
                </button>
                <button
                  onClick={handleClose}
                  className="p-2 ml-2 text-white hover:text-amber-400 rounded-lg bg-white/10 hover:bg-white/20 transition text-lg font-bold"
                  title="Close (Esc)"
                  aria-label="Close Lightbox"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Main Image Display with Navigation Arrows */}
            <div className="relative flex-1 w-full max-w-6xl flex items-center justify-center overflow-hidden my-4">
              <button
                onClick={handlePrev}
                className="absolute left-2 sm:left-4 z-20 p-3 text-white hover:text-amber-400 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 transition shadow-xl"
                aria-label="Previous Image (Left Arrow)"
              >
                ❮
              </button>

              <div
                className="transition-transform duration-200 max-h-[70vh] flex items-center justify-center"
                style={{ transform: `scale(${zoomLevel})` }}
              >
                <SafeImage
                  src={activeItem.imageUrl}
                  fallbackSrc={activeItem.fallbackImageUrl}
                  context="gallery"
                  alt={activeItem.altText || activeItem.caption || 'Sri Ranganatha Swamy Temple Image'}
                  className="max-h-[68vh] max-w-full object-contain rounded-xl shadow-2xl"
                  showPendingBadge={false}
                />
              </div>

              <button
                onClick={handleNext}
                className="absolute right-2 sm:right-4 z-20 p-3 text-white hover:text-amber-400 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 transition shadow-xl"
                aria-label="Next Image (Right Arrow)"
              >
                ❯
              </button>
            </div>

            {/* Bottom Caption & Metadata */}
            <div className="w-full max-w-3xl text-center bg-stone-950/80 border border-amber-500/30 rounded-2xl p-4 backdrop-blur-md">
              <h3 className="text-lg font-serif font-bold text-amber-100">
                {activeItem.caption || 'Sri Ranganatha Swamy Temple'}
              </h3>
              {activeItem.captionTe && (
                <p className="text-sm text-amber-200/90 font-telugu mt-0.5">
                  {activeItem.captionTe}
                </p>
              )}
              <p className="text-xs text-stone-400 mt-1">
                Official Temple Media • @sriranganadhaswamytemple
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface VideoPlayerModalProps {
  video: VideoItem;
  onClose: () => void;
}

function VideoPlayerModal({ video, onClose }: VideoPlayerModalProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const totalDuration = video.duration || 120;
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [speed, setSpeed] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const playerRef = React.useRef<HTMLDivElement>(null);

  // Playback timer ticker
  useEffect(() => {
    let interval: any = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= totalDuration) {
            return 0; // loop
          }
          return Math.min(totalDuration, prev + 1 * speed);
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, totalDuration, speed]);

  const toggleFullscreen = () => {
    if (!playerRef.current) return;
    if (!document.fullscreenElement) {
      playerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const formatVideoTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    setCurrentTime(Math.floor(pct * totalDuration));
  };

  const extractInstagramEmbed = (url: string) => {
    if (!url) return null;
    const reelMatch = url.match(/instagram\.com\/(?:[^\/]+\/)?reel\/([A-Za-z0-9_-]+)/i);
    if (reelMatch && reelMatch[1]) {
      return `https://www.instagram.com/reel/${reelMatch[1]}/embed/`;
    }
    const postMatch = url.match(/instagram\.com\/(?:[^\/]+\/)?p\/([A-Za-z0-9_-]+)/i);
    if (postMatch && postMatch[1]) {
      return `https://www.instagram.com/p/${postMatch[1]}/embed/`;
    }
    return null;
  };

  const instagramEmbedUrl = extractInstagramEmbed(video.videoUrl) || extractInstagramEmbed(video.sourceUrl || '');
  const [playerMode, setPlayerMode] = useState<'reel' | 'video'>(instagramEmbedUrl ? 'reel' : 'video');

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Direct Video Player"
    >
      <div
        ref={playerRef}
        className="bg-stone-900 rounded-3xl max-w-2xl w-full overflow-hidden border border-amber-500/40 shadow-2xl text-white flex flex-col justify-between my-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-amber-950/90 via-stone-900 to-amber-950/90 border-b border-amber-500/20">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-red-600 animate-pulse" />
            <div>
              <h3 className="text-sm sm:text-base font-serif font-bold text-amber-200 line-clamp-1">
                {video.title}
              </h3>
              {video.titleTe && (
                <p className="text-xs text-amber-300/80 font-telugu line-clamp-1">{video.titleTe}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {instagramEmbedUrl && (
              <div className="flex items-center bg-black/40 rounded-xl p-0.5 border border-white/10 text-xs">
                <button
                  onClick={() => setPlayerMode('reel')}
                  className={`px-2.5 py-1 rounded-lg transition font-medium ${
                    playerMode === 'reel' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-stone-300 hover:text-white'
                  }`}
                >
                  🎬 In-Site Reel
                </button>
                <button
                  onClick={() => setPlayerMode('video')}
                  className={`px-2.5 py-1 rounded-lg transition font-medium ${
                    playerMode === 'video' ? 'bg-amber-500 text-stone-950 font-bold' : 'text-stone-300 hover:text-white'
                  }`}
                >
                  🎥 Stream
                </button>
              </div>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold text-sm transition"
              title="Close (Esc)"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Video Canvas / Reel Embed Display */}
        <div className="relative w-full bg-black flex items-center justify-center overflow-hidden min-h-[380px] sm:min-h-[520px]">
          {playerMode === 'reel' && instagramEmbedUrl ? (
            <div className="w-full h-full flex items-center justify-center p-2 bg-stone-950">
              <iframe
                src={instagramEmbedUrl}
                className="w-full max-w-md h-[480px] sm:h-[560px] border-0 rounded-2xl bg-black"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                allowFullScreen={true}
                scrolling="no"
                title={video.title}
              />
            </div>
          ) : video.videoUrl.endsWith('.mp4') || video.videoUrl.endsWith('.webm') ? (
            <video
              src={video.videoUrl}
              autoPlay
              playsInline
              controls
              muted={isMuted}
              className="w-full max-h-[520px] object-contain"
            />
          ) : (
            <div className="relative w-full h-[380px] sm:h-[480px] flex items-center justify-center bg-gradient-to-b from-amber-950/40 via-stone-950 to-amber-950/60 overflow-hidden">
              {/* Sacred Visualizer Background */}
              <div className="absolute inset-0 flex items-center justify-center opacity-85">
                <SafeImage
                  src={video.thumbnailUrl || video.videoUrl}
                  context="festival"
                  alt={video.title}
                  className="w-full h-full object-cover filter brightness-90"
                  showPendingBadge={false}
                />
              </div>

              {/* Dynamic Video Playback Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/60 flex flex-col items-center justify-center p-6 text-center">
                {isPlaying ? (
                  <div className="space-y-3">
                    <div className="w-16 h-16 rounded-full bg-amber-500/20 border-2 border-amber-400/80 flex items-center justify-center mx-auto shadow-2xl backdrop-blur-sm animate-pulse">
                      <BrassDeepam className="w-8 h-8 text-amber-400" />
                    </div>
                    <span className="inline-block px-3 py-1 rounded-full bg-amber-500/30 text-amber-200 border border-amber-400/40 text-xs font-semibold">
                      ▶ Sacred Ritual Live Stream Playback
                    </span>
                    <p className="text-xs text-stone-300 max-w-md mx-auto line-clamp-2">
                      {video.caption}
                    </p>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsPlaying(true)}
                    className="w-16 h-16 rounded-full bg-amber-500 hover:bg-amber-400 text-stone-950 flex items-center justify-center text-2xl font-bold shadow-2xl transition hover:scale-110"
                  >
                    ▶
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Custom On-Page Control Bar */}
        <div className="p-4 bg-stone-950 border-t border-white/10 space-y-3">
          {/* Progress Bar / Scrubber */}
          <div
            onClick={handleSeek}
            className="relative w-full h-2 bg-stone-800 rounded-full overflow-hidden cursor-pointer group"
          >
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all duration-200"
              style={{ width: `${(currentTime / totalDuration) * 100}%` }}
            />
          </div>

          {/* Controls & Metrics */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            {/* Left Controls */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold flex items-center gap-1.5 transition shadow"
              >
                <span>{isPlaying ? '⏸ Pause' : '▶ Play'}</span>
              </button>

              <button
                onClick={() => setIsMuted(!isMuted)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white transition"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? '🔇' : '🔊'}
              </button>

              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(parseFloat(e.target.value));
                  setIsMuted(false);
                }}
                className="w-16 h-1 bg-stone-700 rounded appearance-none accent-amber-400 cursor-pointer hidden sm:block"
                title={`Volume: ${Math.round(volume * 100)}%`}
              />

              <span className="font-mono text-stone-400">
                {formatVideoTime(currentTime)} / {formatVideoTime(totalDuration)}
              </span>
            </div>

            {/* Right Controls & Speed */}
            <div className="flex items-center gap-3">
              <select
                value={speed}
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="bg-stone-800 border border-stone-700 text-amber-200 text-xs rounded-lg px-2 py-1 outline-none"
              >
                <option value="0.75">0.75x</option>
                <option value="1">1.0x</option>
                <option value="1.25">1.25x</option>
                <option value="1.5">1.5x</option>
              </select>

              <button
                onClick={toggleFullscreen}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white transition text-xs font-semibold"
                title="Toggle Fullscreen"
              >
                {isFullscreen ? '⛶ Exit' : '⛶ Fullscreen'}
              </button>
            </div>
          </div>

          {/* Footer Info & Verification Credit */}
          <div className="pt-2 border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-400">
            <span>
              ✦ Official Sri Ranganatha Swamy Temple Video Stream
            </span>
            <a
              href={video.sourceUrl || 'https://www.instagram.com/sriranganadhaswamytemple/'}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 hover:underline flex items-center gap-1"
            >
              <span>Source: @sriranganadhaswamytemple</span>
              <span>↗</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}