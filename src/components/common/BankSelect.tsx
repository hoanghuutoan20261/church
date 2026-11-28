"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, Check, X } from "lucide-react";
import { VIETNAM_BANKS, findBank, removeVietnameseTones } from "@/lib/vietnamBanks";

interface BankSelectProps {
  /** Giá trị đang lưu (tên ngắn ngân hàng, hoặc dữ liệu cũ) */
  value: string;
  /** Trả về tên ngắn (shortName) của ngân hàng, hoặc "" khi bỏ chọn */
  onChange: (shortName: string) => void;
  /** Class cho nút hiển thị — để khớp giao diện từng trang */
  className?: string;
  placeholder?: string;
  id?: string;
}

const normalize = (s: string) =>
  removeVietnameseTones(s).toLowerCase().replace(/[^a-z0-9]/g, "");

/**
 * Ô chọn ngân hàng có tìm kiếm, hiển thị đầy đủ các ngân hàng / ví hỗ trợ VietQR tại Việt Nam.
 */
export const BankSelect: React.FC<BankSelectProps> = ({
  value,
  onChange,
  className = "",
  placeholder = "— Chọn ngân hàng —",
  id,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = findBank(value);
  const unknownLegacyValue = !selected && value?.trim() ? value.trim() : "";

  const filtered = useMemo(() => {
    const q = normalize(query);
    if (!q) return VIETNAM_BANKS;
    return VIETNAM_BANKS.filter(
      (b) =>
        normalize(b.shortName).includes(q) ||
        normalize(b.code).includes(q) ||
        normalize(b.name).includes(q) ||
        b.bin.includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    setTimeout(() => searchRef.current?.focus(), 0);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const choose = (shortName: string) => {
    onChange(shortName);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <button
        id={id}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center justify-between gap-2 text-left cursor-pointer ${className}`}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="truncate">
          {selected ? (
            <>
              <span className="font-semibold">{selected.shortName}</span>
              <span className="opacity-60"> — {selected.name}</span>
            </>
          ) : unknownLegacyValue ? (
            <span className="text-amber-400">
              {unknownLegacyValue} (chưa nhận diện — vui lòng chọn lại)
            </span>
          ) : (
            <span className="opacity-60">{placeholder}</span>
          )}
        </span>
        <ChevronDown className="w-4 h-4 shrink-0 opacity-60" />
      </button>

      {open && (
        <div className="absolute z-[70] mt-1 w-full min-w-[260px] rounded-lg border border-stone-700 bg-stone-950 shadow-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-2.5 py-2 border-b border-stone-800">
            <Search className="w-3.5 h-3.5 text-stone-500 shrink-0" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (filtered[0]) choose(filtered[0].shortName);
                }
              }}
              placeholder="Tìm: Vietcombank, VCB, MB, Agribank..."
              className="w-full bg-transparent text-xs text-stone-100 placeholder-stone-500 focus:outline-none"
            />
          </div>

          <ul role="listbox" className="max-h-64 overflow-y-auto py-1 text-xs">
            {value && (
              <li>
                <button
                  type="button"
                  onClick={() => choose("")}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-stone-400 hover:bg-stone-800/70 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Bỏ chọn ngân hàng</span>
                </button>
              </li>
            )}
            {filtered.length === 0 && (
              <li className="px-3 py-3 text-stone-500 text-center">
                Không tìm thấy ngân hàng phù hợp
              </li>
            )}
            {filtered.map((b) => {
              const isActive = selected?.bin === b.bin;
              return (
                <li key={b.bin}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => choose(b.shortName)}
                    className={`w-full flex items-start gap-2 px-3 py-2 text-left hover:bg-stone-800/70 cursor-pointer ${
                      isActive ? "bg-[#c5a059]/10" : ""
                    }`}
                  >
                    <span className="w-3.5 shrink-0 pt-0.5">
                      {isActive && <Check className="w-3.5 h-3.5 text-[#c5a059]" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-stone-100">
                        {b.shortName}
                        <span className="ml-1.5 font-normal text-stone-500">({b.code})</span>
                      </span>
                      <span className="block text-[11px] text-stone-400 truncate">{b.name}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="px-3 py-1.5 border-t border-stone-800 text-[10px] text-stone-500">
            {VIETNAM_BANKS.length} ngân hàng & ví hỗ trợ VietQR / Napas 247
          </div>
        </div>
      )}
    </div>
  );
};

export default BankSelect;
