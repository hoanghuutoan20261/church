import * as webpush from "web-push";
import { connectDB } from "@/lib/mongoose";
import { PushSubscriptionModel } from "@/models/PushSubscription";

let vapidConfigured = false;

export function getVapidPublicKey(): string {
  return process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() || "";
}

export function isWebPushConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() &&
      process.env.VAPID_PRIVATE_KEY?.trim()
  );
}

function ensureVapidConfigured(): boolean {
  if (vapidConfigured) return true;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  const subject = process.env.VAPID_SUBJECT?.trim() || "mailto:admin@hoithanhvn.com";

  if (!publicKey || !privateKey) {
    return false;
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);
  vapidConfigured = true;
  return true;
}

export interface PushNotificationPayload {
  title: string;
  body: string;
  url: string;
  tag?: string;
}

/**
 * Gửi thông báo Web Push tới tất cả thiết bị đang theo dõi một Hội Thánh.
 * Tự động dọn các subscription hết hạn (HTTP 404 / 410).
 */
export async function sendPushToChurchFollowers(
  churchSlug: string,
  payload: PushNotificationPayload
): Promise<{ configured: boolean; total: number; sent: number; failed: number }> {
  await connectDB();
  const cleanSlug = churchSlug.toLowerCase().trim();
  const subscribers = await PushSubscriptionModel.find({
    churchSlugs: cleanSlug,
  }).lean();

  if (!ensureVapidConfigured()) {
    return {
      configured: false,
      total: subscribers.length,
      sent: 0,
      failed: 0,
    };
  }

  let sent = 0;
  let failed = 0;
  const expiredEndpoints: string[] = [];

  const bodyStr = JSON.stringify({
    title: payload.title,
    body: payload.body,
    url: payload.url,
    tag: payload.tag || `church-${cleanSlug}`,
    icon: "/icon-192x192.png",
    badge: "/favicon-32x32.png",
  });

  await Promise.allSettled(
    subscribers.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.keys.p256dh,
              auth: sub.keys.auth,
            },
          },
          bodyStr,
          { TTL: 60 * 30 }
        );
        sent++;
      } catch (err: any) {
        failed++;
        const status = err?.statusCode;
        if (status === 404 || status === 410) {
          expiredEndpoints.push(sub.endpoint);
        }
      }
    })
  );

  if (expiredEndpoints.length > 0) {
    await PushSubscriptionModel.deleteMany({
      endpoint: { $in: expiredEndpoints },
    }).catch(() => {});
  }

  return {
    configured: true,
    total: subscribers.length,
    sent,
    failed,
  };
}
