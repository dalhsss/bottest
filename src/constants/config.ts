
export const IMAGE_STICKER_CONFIG = {
  maxFileSize: 10 * 1024 * 1024, // 10 MB
  dimensions: {
    width: 512,
    height: 512,
  },
} as const;

export const VIDEO_STICKER_CONFIG = {
  maxDuration: 10, // seconds
  maxFileSize: 15 * 1024 * 1024, // 15 MB
  dimensions: {
    width: 512,
    height: 512,
  },
  fps: 30,
  quality: 'medium',
} as const;

export const MAINTENANCE_MODE =
  process.env.MAINTENANCE_MODE === 'true';
