export const COLLECT_AT_POINT_ACTION = 'IG_COLLECT_AT_POINT';
export const COLLECT_PAGE_ACTION = 'IG_COLLECT_PAGE';
export const DOWNLOAD_ACTION = 'IG_DOWNLOAD';
export const ENABLED_KEY = 'enabled';

export interface CollectRequest {
  action: string;
  x?: number;
  y?: number;
  scope?: 'image' | 'post';
}

export interface ImageItem {
  url: string;
  alt?: string;
}

export interface CollectResult {
  images: ImageItem[];
  slug: string;
}

export interface DownloadRequest {
  action: string;
  images: ImageItem[];
  slug: string;
}
