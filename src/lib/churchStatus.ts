/**
 * Bảo vệ trạng thái ĐANG LIVE tránh bị kẹt vĩnh viễn khi Ban Kỹ Thuật quên bấm "Dừng Live".
 * Sau 4 giờ phát sóng liên tục không có cập nhật mới, hệ thống tự coi là đã kết thúc buổi nhóm.
 */
export const LIVE_MAX_DURATION_MS = 4 * 60 * 60 * 1000; // 4 giờ
const LEGACY_STALE_LIVE_MS = 6 * 60 * 60 * 1000; // 6 giờ cho dữ liệu cũ chưa có liveStartedAt

export interface LiveServiceLike {
  isLive?: boolean;
  liveStartedAt?: Date | string | null;
}

export function isEffectivelyLive(
  service?: LiveServiceLike | null,
  fallbackUpdatedAt?: Date | string | null
): boolean {
  if (!service?.isLive) return false;

  const now = Date.now();
  if (service.liveStartedAt) {
    const startedMs = new Date(service.liveStartedAt).getTime();
    if (!Number.isNaN(startedMs) && now - startedMs > LIVE_MAX_DURATION_MS) {
      return false;
    }
    return true;
  }

  // Fallback cho các bản ghi cũ trước khi có liveStartedAt (tránh kẹt badge ĐANG LIVE nhiều ngày)
  if (fallbackUpdatedAt) {
    const updatedMs = new Date(fallbackUpdatedAt).getTime();
    if (!Number.isNaN(updatedMs) && now - updatedMs > LEGACY_STALE_LIVE_MS) {
      return false;
    }
  }

  return true;
}
