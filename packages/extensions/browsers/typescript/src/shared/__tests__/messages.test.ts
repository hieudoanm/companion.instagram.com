import { describe, expect, it } from 'vitest';
import {
  BLOCK_REELS_KEY,
  BLOCK_SPONSORED_KEY,
  COLLECT_AT_POINT_ACTION,
  COLLECT_PAGE_ACTION,
  DOWNLOAD_ACTION,
  ENABLED_KEY,
} from '@/shared/messages';

describe('message constants', () => {
  it('keeps wire action names and storage keys stable', () => {
    expect(COLLECT_AT_POINT_ACTION).toBe('IG_COLLECT_AT_POINT');
    expect(COLLECT_PAGE_ACTION).toBe('IG_COLLECT_PAGE');
    expect(DOWNLOAD_ACTION).toBe('IG_DOWNLOAD');
    expect(ENABLED_KEY).toBe('enabled');
    expect(BLOCK_REELS_KEY).toBe('blockReels');
    expect(BLOCK_SPONSORED_KEY).toBe('blockSponsored');
  });
});
