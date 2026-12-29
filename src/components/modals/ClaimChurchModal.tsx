"use client";

import React, { useState } from "react";
import { CheckCircle2, ShieldCheck, X } from "lucide-react";

interface ClaimChurchModalProps {
  isOpen: boolean;
  onClose: () => void;
  churchSlug: string;
  churchName: string;
}

export const ClaimChurchModal: React.FC<ClaimChurchModalProps> = ({
  isOpen,
  onClose,
  churchSlug,
  churchName,
}) => {
  const [fullName, setFullName] = useState("");
  const [roleTitle, setRoleTitle] = useState("Mục sư Quản Nhiệm");
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/church-claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          churchSlug,
          fullName,
          roleTitle,
          contact,
          note,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setSuccessMsg(json.message);
        setFullName("");
        setContact("");
        setNote("");
      } else {
        setError(json.error || "Không thể gửi yêu cầu xác minh.");
      }
    } catch {
      setError("Lỗi kết nối máy chủ. Vui lòng thử lại sau.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-sanctuary-950 border border-gold-400/35 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-sanctuary-400 hover:text-sanctuary-100 hover:bg-sanctuary-850 cursor-pointer"
          aria-label="Đóng"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-1 pr-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-serif font-bold text-gold-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Xác Minh &amp; Nhận Quyền Quản Lý</span>
          </div>
          <h2 className="font-serif text-lg font-bold text-sanctuary-100">
            {churchName}
          </h2>
          <p className="text-xs text-sanctuary-400 leading-relaxed">
            Dành cho Mục sư Quản Nhiệm, Ban Chấp Sự hoặc Ban Kỹ Thuật Hội Thánh muốn xác
            thực chính chủ, bật dấu <strong>Đã xác minh</strong> và tự quản lý trang hoàn
            toàn miễn phí.
          </p>
        </div>

        {successMsg ? (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/35 space-y-2 text-xs text-emerald-300">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Đã tiếp nhận yêu cầu!</span>
            </div>
            <p className="leading-relaxed text-sanctuary-200">{successMsg}</p>
            <button
              type="button"
              onClick={() => {
                setSuccessMsg("");
                onClose();
              }}
              className="mt-2 w-full py-2 rounded-lg bg-gold-400 hover:bg-gold-500 text-stone-950 font-serif font-bold cursor-pointer"
            >
              Đóng
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            {error && (
              <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-sanctuary-300 font-medium block">
                Họ và tên người đại diện *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="VD: MS Nguyễn Văn A"
                className="w-full bg-sanctuary-900 border border-white/10 focus:border-gold-400/60 rounded-xl px-3 py-2 text-sanctuary-100 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sanctuary-300 font-medium block">
                Chức vụ tại Hội Thánh
              </label>
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="Mục sư Quản Nhiệm / Thư ký / Ban Kỹ Thuật..."
                className="w-full bg-sanctuary-900 border border-white/10 focus:border-gold-400/60 rounded-xl px-3 py-2 text-sanctuary-100 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sanctuary-300 font-medium block">
                Số điện thoại (Zalo) hoặc Email liên hệ *
              </label>
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="09xx xxx xxx hoặc email@hoithanh.vn"
                className="w-full bg-sanctuary-900 border border-white/10 focus:border-gold-400/60 rounded-xl px-3 py-2 text-sanctuary-100 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sanctuary-300 font-medium block">
                Thông tin bổ sung (địa chỉ chính xác, link Facebook/YouTube Hội Thánh...)
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Giúp Ban Quản Trị đối chiếu và bàn giao tài khoản nhanh chóng..."
                className="w-full bg-sanctuary-900 border border-white/10 focus:border-gold-400/60 rounded-xl px-3 py-2 text-sanctuary-100 focus:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-xl bg-gold-400 hover:bg-gold-500 text-stone-950 font-serif font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Đang gửi yêu cầu..." : "Gửi Yêu Cầu Xác Minh Chính Chủ"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
