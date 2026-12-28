export const COLLECT_AT_POINT_ACTION = 'IG_COLLECT_AT_POINT';
export const COLLECT_PAGE_ACTION = 'IG_COLLECT_PAGE';
export const DOWNLOAD_ACTION = 'IG_DOWNLOAD';
export const ENABLED_KEY = 'enabled';
export const BLOCK_REELS_KEY = 'blockReels';
export const BLOCK_SPONSORED_KEY = 'blockSponsored';

export interface CollectRequest {
  action: typeof COLLECT_AT_POINT_ACTION | typeof COLLECT_PAGE_ACTION;
  x?: number;
  y?: number;
  scope?: 'image' | 'video' | 'post';
}

export interface ImageItem {
  url: string;
  alt?: string;
  kind?: 'image' | 'video';
}

export interface CollectResult {
  images: ImageItem[];
  slug: string;
}

export interface DownloadRequest {
  action: typeof DOWNLOAD_ACTION;
  images: ImageItem[];
  slug: string;
}
