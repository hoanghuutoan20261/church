"use client";

import React, { useEffect, useRef, useState } from "react";
import { Bell, BellRing, CalendarPlus, Check, X } from "lucide-react";
import { downloadChurchCalendarIcs } from "@/lib/icsCalendar";

const FOLLOWED_STORAGE_KEY = "church_followed_slugs_v1";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function getFollowedSet(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(FOLLOWED_STORAGE_KEY);
    if (raw) return new Set(JSON.parse(raw));
  } catch {}
  return new Set();
}

function saveFollowedSet(set: Set<string>) {
  try {
    localStorage.setItem(FOLLOWED_STORAGE_KEY, JSON.stringify(Array.from(set)));
  } catch {}
}

interface ChurchFollowButtonProps {
  churchSlug: string;
  churchName: string;
  address?: string;
  liveSchedule?: string;
  variant?: "toolbar" | "compact" | "waiting-room";
  className?: string;
}

export const ChurchFollowButton: React.FC<ChurchFollowButtonProps> = ({
  churchSlug,
  churchName,
  address,
  liveSchedule,
  variant = "toolbar",
  className = "",
}) => {
  const [isFollowing, setIsFollowing] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [showPopover, setShowPopover] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsFollowing(getFollowedSet().has(churchSlug));
  }, [churchSlug]);

  useEffect(() => {
    if (!showPopover) return;
    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowPopover(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [showPopover]);

  const registerWebPush = async (subscribe: boolean): Promise<"push" | "local" | "denied"> => {
    if (typeof window === "undefined") return "local";

    if (!subscribe) {
      try {
        if ("serviceWorker" in navigator) {
          const reg = await navigator.serviceWorker.ready;
          const existing = await reg.pushManager.getSubscription();
          if (existing) {
            await fetch("/api/push/subscribe", {
              method: "DELETE",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ endpoint: existing.endpoint, churchSlug }),
            });
          }
        }
      } catch {}
      return "local";
    }

    // Request browser notification permission if supported
    if ("Notification" in window) {
      if (Notification.permission === "denied") {
        return "denied";
      }
      if (Notification.permission === "default") {
        const perm = await Notification.requestPermission();
        if (perm !== "granted") {
          return "denied";
        }
      }
    }

    // Try real Web Push subscription if ServiceWorker + PushManager + server VAPID key exist
    try {
      const cfgRes = await fetch(
        `/api/push/subscribe?churchSlug=${encodeURIComponent(churchSlug)}`
      );
      const cfg = await cfgRes.json();

      if (
        cfg.success &&
        cfg.vapidPublicKey &&
        "serviceWorker" in navigator &&
        "PushManager" in window
      ) {
        const reg = await navigator.serviceWorker.ready;
        let sub = await reg.pushManager.getSubscription();
        if (!sub) {
          sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(cfg.vapidPublicKey) as BufferSource,
          });
        }
        const subJson = sub.toJSON();
        const saveRes = await fetch("/api/push/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            subscription: subJson,
            churchSlug,
            remindBeforeMinutes: 15,
          }),
        });
        if (saveRes.ok) {
          return "push";
        }
      }
    } catch (err) {
      console.warn("Web Push fallback to local follow:", err);
    }

    return "local";
  };

  const handleToggleFollow = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isBusy) return;
    setIsBusy(true);

    try {
      const next = !isFollowing;
      const set = getFollowedSet();
      if (next) set.add(churchSlug);
      else set.delete(churchSlug);
      saveFollowedSet(set);
      setIsFollowing(next);

      const mode = await registerWebPush(next);

      if (next) {
        if (mode === "push") {
          setStatusMessage(
            `Đã bật thông báo đẩy! Điện thoại sẽ báo khi ${churchName} sắp nhóm hoặc lên sóng Live.`
          );
        } else if (mode === "denied") {
          setStatusMessage(
            "Đã theo dõi Hội Thánh. Trình duyệt đang tắt quyền thông báo — bạn có thể thêm lịch nhắc (.ics) vào Lịch điện thoại bên dưới."
          );
        } else {
          setStatusMessage(
            `Đã theo dõi ${churchName}! Bấm "Thêm vào Lịch (.ics)" để nhận chuông nhắc trước giờ nhóm 15 phút.`
          );
        }
        setShowPopover(true);
      } else {
        setStatusMessage(`Đã tắt thông báo nhắc lịch của ${churchName}.`);
        setShowPopover(false);
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleDownloadIcs = (e: React.MouseEvent) => {
    e.stopPropagation();
    downloadChurchCalendarIcs({
      churchName,
      churchSlug,
      address,
      liveSchedule,
      remindBeforeMinutes: 15,
    });
    setStatusMessage("Đã tải file lịch (.ics)! Mở file để lưu vào Lịch Google / iPhone (nhắc trước 15 phút).");
  };

  const baseClass =
    variant === "compact"
      ? `inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
          isFollowing
            ? "bg-gold-400/15 text-gold-400 border-gold-400/50"
            : "bg-sanctuary-850 hover:bg-sanctuary-800 text-sanctuary-200 border-white/10"
        }`
      : variant === "waiting-room"
      ? `w-full flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded border text-[11px] sm:text-xs transition-colors cursor-pointer whitespace-nowrap ${
          isFollowing
            ? "bg-[#c5a059]/20 text-[#c5a059] border-[#c5a059]/60 font-semibold"
            : "bg-stone-850 hover:bg-stone-800 text-stone-300 border-white/10 hover:border-[#c5a059]/40"
        }`
      : `w-full sm:w-auto h-9 px-3 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap border transition-colors cursor-pointer ${
          isFollowing
            ? "bg-[#c5a059]/15 hover:bg-[#c5a059]/25 text-[#c5a059] border-[#c5a059]/50 font-semibold"
            : "bg-stone-900/90 hover:bg-stone-800 text-stone-200 border-stone-700/80 hover:border-stone-600"
        }`;

  return (
    <div ref={containerRef} className={`relative inline-flex ${className}`}>
      <button
        type="button"
        disabled={isBusy}
        onClick={handleToggleFollow}
        className={baseClass}
        title={
          isFollowing
            ? `Đang theo dõi ${churchName} — bấm để tắt hoặc mở lịch nhắc`
            : `Theo dõi & bật thông báo nhắc lịch nhóm của ${churchName}`
        }
      >
        {isFollowing ? (
          <>
            <BellRing className="w-3.5 h-3.5 text-[#c5a059] shrink-0" />
            <span>{variant === "compact" ? "Đang theo dõi" : "Đã Nhắc Lịch"}</span>
          </>
        ) : (
          <>
            <Bell className="w-3.5 h-3.5 text-[#c5a059] shrink-0" />
            <span>{variant === "compact" ? "Nhắc lịch" : "Nhắc Lịch"}</span>
          </>
        )}
      </button>

      {showPopover && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute ${
            variant === "waiting-room"
              ? "right-0 bottom-full mb-2"
              : "left-0 sm:left-auto sm:right-0 top-full mt-2"
          } w-72 max-w-[calc(100vw-2rem)] z-50 rounded-xl bg-sanctuary-950 border border-gold-400/40 shadow-2xl p-3.5 space-y-2.5 text-left`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-gold-400">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Theo Dõi & Nhắc Lịch Nhóm</span>
            </div>
            <button
              type="button"
              onClick={() => setShowPopover(false)}
              className="text-sanctuary-400 hover:text-sanctuary-100 p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-[11px] text-sanctuary-300 leading-relaxed">{statusMessage}</p>

          {liveSchedule && (
            <p className="text-[11px] text-sanctuary-400 bg-sanctuary-850 px-2.5 py-1.5 rounded-lg border border-white/[0.06]">
              Lịch nhóm: <strong className="text-sanctuary-200">{liveSchedule}</strong>
            </p>
          )}

          <button
            type="button"
            onClick={handleDownloadIcs}
            className="w-full py-2 px-3 rounded-lg bg-gold-400 hover:bg-gold-500 text-stone-950 font-serif font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            <span>Thêm vào Lịch điện thoại (.ics)</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ChurchFollowButton;
