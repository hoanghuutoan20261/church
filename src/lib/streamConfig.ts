/**
 * Stream server configuration & utilities
 * Supports dynamic configuration via NEXT_PUBLIC_STREAM_SERVER_URL
 * and multi-source streaming (YouTube Live, Facebook Live, MediaMTX/HLS).
 */

export const DEFAULT_STREAM_SERVER_BASE_URL =
  process.env.NEXT_PUBLIC_STREAM_SERVER_URL || "/live";

/**
 * Extracts a YouTube 11-character video ID from diverse URL formats or bare IDs:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/live/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - Bare 11-char ID
 */
export function extractYouTubeId(urlOrId?: string): string | null {
  if (!urlOrId || !urlOrId.trim()) return null;
  const str = urlOrId.trim();

  // If already bare 11-char alphanumeric ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(str)) {
    return str;
  }

  const match = str.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|embed\/|v\/|shorts\/))([a-zA-Z0-9_-]{11})/
  );
  if (match && match[1]) {
    return match[1];
  }

  return null;
}

/**
 * Builds a clean, embedded YouTube player URL with responsive parameters
 */
export function buildYouTubeEmbedUrl(videoId: string, autoplay = true): string {
  const params = new URLSearchParams({
    autoplay: autoplay ? "1" : "0",
    playsinline: "1",
    rel: "0",
    modestbranding: "1",
    origin: typeof window !== "undefined" ? window.location.origin : "https://hoithanhvn.com",
  });
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

/**
 * Builds an embedded Facebook video player URL
 */
export function buildFacebookEmbedUrl(videoUrl: string, autoplay = true): string {
  const encoded = encodeURIComponent(videoUrl.trim());
  return `https://www.facebook.com/plugins/video.php?href=${encoded}&show_text=false&autoplay=${autoplay ? "true" : "false"}`;
}

export type DetectedStreamType = "youtube" | "facebook" | "hls";

export type SermonVideoProvider = "youtube" | "facebook" | "gdrive" | "direct" | "external";

export interface ParsedVideoInfo {
  provider: SermonVideoProvider;
  originalUrl: string;
  embedUrl?: string;
  thumbnailUrl?: string;
  videoId?: string;
  providerLabel: string;
}

/**
 * Extracts a Google Drive file ID from share/view URLs:
 * - https://drive.google.com/file/d/FILE_ID/view
 * - https://drive.google.com/open?id=FILE_ID
 */
export function extractGoogleDriveId(url?: string): string | null {
  if (!url || !url.trim()) return null;
  const str = url.trim();
  const byPath = str.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (byPath?.[1]) return byPath[1];
  const byQuery = str.match(/drive\.google\.com\/(?:open|uc)\?(?:.*&)?id=([a-zA-Z0-9_-]+)/);
  if (byQuery?.[1]) return byQuery[1];
  return null;
}

/**
 * Returns YouTube high-quality thumbnail URL for a video ID
 */
export function getYouTubeThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

/**
 * Parses a sermon/post video URL (YouTube, Facebook, Google Drive, Direct MP4/WebM, or generic link)
 * for safe, fast embedding on Wall, Homepage, and Admin previews.
 */
export function parseSermonVideoUrl(rawUrl?: string): ParsedVideoInfo | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  const trimmed = rawUrl.trim();

  // 1. YouTube (watch, youtu.be, live, shorts, embed, or bare 11-char ID)
  const ytId = extractYouTubeId(trimmed);
  if (ytId) {
    return {
      provider: "youtube",
      originalUrl: trimmed.startsWith("http") ? trimmed : `https://www.youtube.com/watch?v=${ytId}`,
      embedUrl: buildYouTubeEmbedUrl(ytId, true),
      thumbnailUrl: getYouTubeThumbnailUrl(ytId),
      videoId: ytId,
      providerLabel: "YouTube",
    };
  }

  // Require http(s) URL for all other providers
  if (!/^https?:\/\//i.test(trimmed)) return null;
  const lower = trimmed.toLowerCase();

  // 2. Facebook Video / Watch / Reel / Live replay
  if (
    lower.includes("facebook.com/") ||
    lower.includes("fb.watch/") ||
    lower.includes("fb.com/")
  ) {
    return {
      provider: "facebook",
      originalUrl: trimmed,
      embedUrl: buildFacebookEmbedUrl(trimmed, true),
      providerLabel: "Facebook Video",
    };
  }

  // 3. Google Drive shared video
  const driveId = extractGoogleDriveId(trimmed);
  if (driveId) {
    return {
      provider: "gdrive",
      originalUrl: trimmed,
      embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      videoId: driveId,
      providerLabel: "Google Drive",
    };
  }

  // 4. Direct HTML5 video file (.mp4, .webm, .mov, .m4v)
  if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(lower)) {
    return {
      provider: "direct",
      originalUrl: trimmed,
      embedUrl: trimmed,
      providerLabel: "Video trực tiếp",
    };
  }

  // 5. Other external video link
  return {
    provider: "external",
    originalUrl: trimmed,
    providerLabel: "Liên kết video",
  };
}

/**
 * Detects the streaming source type based on URL content or preferred type
 */
export function detectStreamType(
  url?: string,
  preferredType?: string
): DetectedStreamType {
  if (preferredType === "youtube") return "youtube";
  if (preferredType === "facebook") return "facebook";
  if (preferredType === "mediamtx" || preferredType === "custom_hls") return "hls";

  if (!url || !url.trim()) return "hls";

  const lower = url.toLowerCase().trim();
  if (
    lower.includes("youtube.com") ||
    lower.includes("youtu.be") ||
    Boolean(extractYouTubeId(url))
  ) {
    return "youtube";
  }

  if (lower.includes("facebook.com") || lower.includes("fb.watch")) {
    return "facebook";
  }

  return "hls";
}

/**
 * Builds the HLS stream playback URL for a given church streamKey.
 * If streamKey is not provided, returns fallbackUrl or empty string.
 */
export function buildHlsStreamUrl(
  streamKey?: string,
  fallbackUrl?: string
): string {
  if (!streamKey || !streamKey.trim()) {
    return fallbackUrl || "";
  }

  let rawBase =
    process.env.NEXT_PUBLIC_STREAM_SERVER_URL || DEFAULT_STREAM_SERVER_BASE_URL;

  // On HTTPS websites (especially on mobile iOS Safari / Android Chrome that strictly block mixed content),
  // if rawBase is HTTP with an external host/IP or port, use the relative reverse proxy path /live
  if (
    typeof window !== "undefined" &&
    window.location.protocol === "https:" &&
    rawBase.startsWith("http://")
  ) {
    const isLocal =
      rawBase.includes("localhost") || rawBase.includes("127.0.0.1");
    if (!isLocal) {
      rawBase = "/live";
    }
  }

  const cleanBase = rawBase.replace(/\/+$/, "");

  return `${cleanBase}/${encodeURIComponent(streamKey.trim())}/index.m3u8`;
}
