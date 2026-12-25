import { youTubeEmbed, youTubeThumb, youTubeWatch } from './youtube';

/**
 * Video links the Media Team can paste: YouTube or Facebook.
 * Facebook: videos, watch, reels, live and share links (facebook.com, fb.watch, m./web. variants).
 */
const FACEBOOK = /^https:\/\/(?:(?:www|m|web|business)\.)?(?:facebook\.com\/(?:[^/?#]+\/videos\/|video\.php|watch|reel\/|share\/(?:v|r)\/|[^/?#]+\/live)|fb\.watch\/)/i;
const FB_PLAYER = 'https://www.facebook.com/plugins/video.php';

export const isFacebookVideo = (url: string | undefined | null) => FACEBOOK.test((url ?? '').trim());

/** The original Facebook link, also when we stored the player address. */
const facebookLink = (url: string) => {
  const u = url.trim();
  if (u.startsWith(FB_PLAYER)) return new URL(u).searchParams.get('href') ?? u;
  return u;
};

/** Player address for an <iframe>, or null when the link is neither YouTube nor Facebook. */
export const videoEmbed = (url: string | undefined | null): string | null => {
  const u = (url ?? '').trim();
  if (!u) return null;
  if (u.startsWith(FB_PLAYER)) return u;
  const yt = youTubeEmbed(u);
  if (yt) return yt;
  if (isFacebookVideo(u)) return `${FB_PLAYER}?href=${encodeURIComponent(u)}&show_text=false&t=0`;
  return null;
};

/** Address to open the video on its own site ("Watch on Facebook / YouTube"). */
export const videoWatch = (url: string | undefined | null): string | null => {
  const u = (url ?? '').trim();
  if (!u) return null;
  if (u.startsWith(FB_PLAYER) || isFacebookVideo(u)) return facebookLink(u);
  return youTubeWatch(u);
};

/** A picture for the video. Only YouTube gives one; for Facebook the Media Team adds a cover photo. */
export const videoThumb = (url: string | undefined | null) => youTubeThumb(url);

export const videoSite = (url: string | undefined | null): 'Facebook' | 'YouTube' | null =>
  !url ? null : url.includes('facebook.com') || url.includes('fb.watch') ? 'Facebook' : youTubeEmbed(url) ? 'YouTube' : null;
