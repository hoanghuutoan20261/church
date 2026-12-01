"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Calendar,
  Copy,
  RotateCcw,
  Languages,
} from "lucide-react";
import {
  READING_PLANS,
  ReadingPassage,
  ReadingPlanId,
  getReadingPlanDays,
  getRecommendedDay,
} from "@/lib/bibleReadingPlan";

const STORAGE_KEY = "church_bible_reading_progress_v1";

interface ProgressStore {
  activePlan: ReadingPlanId;
  /** Map: planId -> array of completed passage keys ("day:bookId-chapter") */
  completedPassages: Record<string, string[]>;
  /** Dates (YYYY-MM-DD) the user checked off at least one reading, for streak calculation */
  activeDates: string[];
}

interface BibleVerseItem {
  verse: number;
  text: string;
  secondaryText?: string;
}

function getTodayDateKey(): string {
  const vn = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return vn.toISOString().slice(0, 10);
}

function computeStreak(dates: string[]): number {
  if (!dates || dates.length === 0) return 0;
  const set = new Set(dates);
  let streak = 0;
  const vnNow = new Date(Date.now() + 7 * 60 * 60 * 1000);
  const cursor = new Date(Date.UTC(vnNow.getUTCFullYear(), vnNow.getUTCMonth(), vnNow.getUTCDate()));

  const todayKey = cursor.toISOString().slice(0, 10);
  if (!set.has(todayKey)) {
    // Allow streak to continue if yesterday was completed and user hasn't read today yet
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  while (set.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export const BibleReadingPlanView: React.FC = () => {
  const [planId, setPlanId] = useState<ReadingPlanId>("one_year");
  const [selectedDay, setSelectedDay] = useState<number>(() => getRecommendedDay("one_year"));
  const [store, setStore] = useState<ProgressStore>({
    activePlan: "one_year",
    completedPassages: {},
    activeDates: [],
  });
  const [mounted, setMounted] = useState(false);

  // Embedded Scripture Reader state
  const [activePassage, setActivePassage] = useState<ReadingPassage | null>(null);
  const [verses, setVerses] = useState<BibleVerseItem[]>([]);
  const [loadingChapter, setLoadingChapter] = useState(false);
  const [translation, setTranslation] = useState<"BTT" | "BDM">("BTT");
  const [isBilingual, setIsBilingual] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ProgressStore;
        if (parsed && parsed.completedPassages) {
          setStore(parsed);
          if (
            parsed.activePlan === "one_year" ||
            parsed.activePlan === "nt_psalms_90" ||
            parsed.activePlan === "gospels_30"
          ) {
            setPlanId(parsed.activePlan);
            setSelectedDay(getRecommendedDay(parsed.activePlan));
          }
        }
      }
    } catch {}
    setMounted(true);
  }, []);

  const persistStore = (next: ProgressStore) => {
    setStore(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const planMeta = READING_PLANS.find((p) => p.id === planId) || READING_PLANS[0];
  const allDays = useMemo(() => getReadingPlanDays(planId), [planId]);
  const currentDayData = allDays[Math.max(0, Math.min(allDays.length - 1, selectedDay - 1))];
  const todayRecommended = useMemo(() => getRecommendedDay(planId), [planId]);

  const completedSet = useMemo(
    () => new Set(store.completedPassages[planId] || []),
    [store.completedPassages, planId]
  );

  const passageToken = (day: number, pKey: string) => `${day}:${pKey}`;

  // Statistics for active plan
  const stats = useMemo(() => {
    let doneDays = 0;
    let totalChapters = 0;
    let doneChapters = 0;
    for (const d of allDays) {
      totalChapters += d.passages.length;
      let dayDone = d.passages.length > 0;
      for (const p of d.passages) {
        if (completedSet.has(passageToken(d.day, p.key))) {
          doneChapters++;
        } else {
          dayDone = false;
        }
      }
      if (dayDone) doneDays++;
    }
    const percent = totalChapters > 0 ? Math.round((doneChapters / totalChapters) * 100) : 0;
    return {
      doneDays,
      totalDays: allDays.length,
      doneChapters,
      totalChapters,
      percent,
      streak: computeStreak(store.activeDates),
    };
  }, [allDays, completedSet, store.activeDates]);

  const switchPlan = (nextPlan: ReadingPlanId) => {
    setPlanId(nextPlan);
    setSelectedDay(getRecommendedDay(nextPlan));
    setActivePassage(null);
    persistStore({ ...store, activePlan: nextPlan });
  };

  const togglePassage = (day: number, passage: ReadingPassage) => {
    const token = passageToken(day, passage.key);
    const list = new Set(store.completedPassages[planId] || []);
    const dates = new Set(store.activeDates || []);

    if (list.has(token)) {
      list.delete(token);
    } else {
      list.add(token);
      dates.add(getTodayDateKey());
    }

    persistStore({
      ...store,
      activePlan: planId,
      completedPassages: {
        ...store.completedPassages,
        [planId]: Array.from(list),
      },
      activeDates: Array.from(dates).slice(-400),
    });
  };

  const toggleWholeDay = (day: number) => {
    const dayObj = allDays[day - 1];
    if (!dayObj) return;
    const list = new Set(store.completedPassages[planId] || []);
    const dates = new Set(store.activeDates || []);
    const allChecked = dayObj.passages.every((p) => list.has(passageToken(day, p.key)));

    if (allChecked) {
      dayObj.passages.forEach((p) => list.delete(passageToken(day, p.key)));
    } else {
      dayObj.passages.forEach((p) => list.add(passageToken(day, p.key)));
      dates.add(getTodayDateKey());
    }

    persistStore({
      ...store,
      activePlan: planId,
      completedPassages: {
        ...store.completedPassages,
        [planId]: Array.from(list),
      },
      activeDates: Array.from(dates).slice(-400),
    });
  };

  // Load chapter text when activePassage or translation changes
  useEffect(() => {
    if (!activePassage) return;
    let cancelled = false;
    setLoadingChapter(true);
    const params = new URLSearchParams({
      book: activePassage.bookId,
      chapter: String(activePassage.chapter),
      version: translation,
      ...(isBilingual ? { bilingual: "true", secondaryVersion: "NIV" } : {}),
    });

    fetch(`/api/bible?${params.toString()}`)
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled && json.success && Array.isArray(json.verses)) {
          setVerses(json.verses);
        }
      })
      .catch(() => {
        if (!cancelled) setVerses([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingChapter(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activePassage, translation, isBilingual]);

  // Auto-open first unread passage of the selected day
  useEffect(() => {
    if (!currentDayData) return;
    const firstUnread =
      currentDayData.passages.find((p) => !completedSet.has(passageToken(currentDayData.day, p.key))) ||
      currentDayData.passages[0];
    if (firstUnread) {
      setActivePassage(firstUnread);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planId, selectedDay]);

  const isDayComplete =
    currentDayData &&
    currentDayData.passages.length > 0 &&
    currentDayData.passages.every((p) => completedSet.has(passageToken(currentDayData.day, p.key)));

  // 7-day quick window around selectedDay
  const weekDays = useMemo(() => {
    const start = Math.max(1, Math.min(allDays.length - 6, selectedDay - 3));
    const end = Math.min(allDays.length, start + 6);
    const res: number[] = [];
    for (let d = start; d <= end; d++) res.push(d);
    return res;
  }, [allDays.length, selectedDay]);

  const handleCopyChapter = () => {
    if (!activePassage || verses.length === 0) return;
    const text =
      `${activePassage.bookName} ${activePassage.chapter} (${translation})\n\n` +
      verses.map((v) => `${v.verse}. ${v.text}`).join("\n");
    navigator.clipboard.writeText(text);
    setCopiedMsg("Đã sao chép phân đoạn Kinh Thánh!");
    setTimeout(() => setCopiedMsg(""), 2500);
  };

  return (
    <div className="space-y-4">
      {/* 1. Header & Progress Dashboard */}
      <div className="bg-sanctuary-950 border border-white/[0.08] rounded-2xl p-4 sm:p-5 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gold-400/15 border border-gold-400/40 flex items-center justify-center text-gold-400 shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-base sm:text-lg font-bold text-sanctuary-100">
                  Kế Hoạch Đọc Kinh Thánh Hằng Ngày
                </h2>
                <p className="text-xs text-sanctuary-400">
                  Xây dựng thói quen suy ngẫm Lời Chúa mỗi ngày • Tự động lưu tiến độ trên thiết bị
                </p>
              </div>
            </div>
          </div>

          {/* Streak & Percentage Pills */}
          {mounted && (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-400" />
                <div className="leading-tight">
                  <span className="font-mono font-bold text-xs text-amber-300 block">
                    {stats.streak} ngày
                  </span>
                  <span className="text-[10px] text-sanctuary-400 block">Liên tiếp</span>
                </div>
              </div>

              <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <div className="leading-tight">
                  <span className="font-mono font-bold text-xs text-emerald-300 block">
                    {stats.doneDays}/{stats.totalDays} ngày
                  </span>
                  <span className="text-[10px] text-sanctuary-400 block">
                    {stats.percent}% hoàn thành
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Plan Selector Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {READING_PLANS.map((plan) => {
            const active = plan.id === planId;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => switchPlan(plan.id)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? "bg-gold-400/15 border-gold-400 shadow-sm"
                    : "bg-sanctuary-850/70 border-white/[0.06] hover:border-gold-400/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif font-bold text-xs sm:text-sm text-sanctuary-100">
                    {plan.title}
                  </span>
                  {active && <Check className="w-4 h-4 text-gold-400 shrink-0" />}
                </div>
                <p className="text-[11px] text-gold-400 font-medium mt-0.5">{plan.dailyPace}</p>
                <p className="text-[11px] text-sanctuary-400 mt-1 line-clamp-2 leading-relaxed">
                  {plan.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Overall Progress Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[11px] text-sanctuary-400">
            <span>
              Tiến độ <strong className="text-sanctuary-200">{planMeta.title}</strong>:{" "}
              {stats.doneChapters}/{stats.totalChapters} chương
            </span>
            <span className="font-mono font-bold text-gold-400">{stats.percent}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-sanctuary-850 overflow-hidden">
            <div
              className="h-full rounded-full bg-gold-400 transition-all duration-500"
              style={{ width: `${stats.percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. Day Selector & Daily Checklist */}
      <div className="bg-sanctuary-950 border border-white/[0.08] rounded-2xl p-4 sm:p-5 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedDay((d) => Math.max(1, d - 1))}
              disabled={selectedDay <= 1}
              className="p-1.5 rounded-lg bg-sanctuary-850 hover:bg-sanctuary-800 border border-white/[0.08] text-sanctuary-200 disabled:opacity-35 cursor-pointer"
              title="Ngày trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="text-center px-2">
              <span className="font-serif font-bold text-sm sm:text-base text-sanctuary-100 block">
                Ngày {selectedDay} / {planMeta.totalDays}
              </span>
              <span className="text-[11px] text-sanctuary-400 block">
                {selectedDay === todayRecommended
                  ? "Lịch đọc hôm nay"
                  : currentDayData?.summary}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setSelectedDay((d) => Math.min(planMeta.totalDays, d + 1))}
              disabled={selectedDay >= planMeta.totalDays}
              className="p-1.5 rounded-lg bg-sanctuary-850 hover:bg-sanctuary-800 border border-white/[0.08] text-sanctuary-200 disabled:opacity-35 cursor-pointer"
              title="Ngày tiếp theo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {selectedDay !== todayRecommended && (
              <button
                type="button"
                onClick={() => setSelectedDay(todayRecommended)}
                className="px-2.5 py-1.5 rounded-lg bg-sanctuary-850 hover:bg-sanctuary-800 border border-white/[0.08] text-xs text-gold-400 font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Về Hôm Nay (Ngày {todayRecommended})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => toggleWholeDay(selectedDay)}
              className={`px-3 py-1.5 rounded-lg text-xs font-serif font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isDayComplete
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/40"
                  : "bg-gold-400 hover:bg-gold-500 text-stone-950"
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isDayComplete ? "Đã Xong Ngày Này" : "Đánh Dấu Xong Cả Ngày"}</span>
            </button>
          </div>
        </div>

        {/* 7-Day Strip */}
        <div className="grid grid-cols-7 gap-1.5">
          {weekDays.map((dayNum) => {
            const dObj = allDays[dayNum - 1];
            const done =
              dObj &&
              dObj.passages.every((p) => completedSet.has(passageToken(dayNum, p.key)));
            const isSelected = dayNum === selectedDay;
            const isToday = dayNum === todayRecommended;

            return (
              <button
                key={dayNum}
                type="button"
                onClick={() => setSelectedDay(dayNum)}
                className={`py-2 px-1 rounded-xl border text-center transition-all cursor-pointer relative ${
                  isSelected
                    ? "bg-gold-400 text-stone-950 border-gold-400 font-bold shadow-sm"
                    : done
                    ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-400"
                    : "bg-sanctuary-850 border-white/[0.06] text-sanctuary-300 hover:border-gold-400/40"
                }`}
              >
                <span className="text-[10px] block opacity-75">Ngày</span>
                <span className="font-mono text-xs font-bold block">{dayNum}</span>
                {done && !isSelected && (
                  <Check className="w-3 h-3 mx-auto mt-0.5 text-emerald-400" />
                )}
                {isToday && !done && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full mx-auto mt-1 block ${
                      isSelected ? "bg-stone-950" : "bg-gold-400"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Daily Passages Checklist */}
        {currentDayData && (
          <div className="space-y-2">
            <p className="text-xs font-serif font-semibold text-sanctuary-300">
              Phân đoạn đọc Ngày {currentDayData.day} ({currentDayData.passages.length} chương — bấm vào chương để đọc ngay bên dưới):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {currentDayData.passages.map((p) => {
                const checked = completedSet.has(passageToken(currentDayData.day, p.key));
                const isReading =
                  activePassage?.bookId === p.bookId && activePassage?.chapter === p.chapter;

                return (
                  <div
                    key={p.key}
                    className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border transition-all ${
                      isReading
                        ? "bg-gold-400/15 border-gold-400"
                        : checked
                        ? "bg-emerald-500/10 border-emerald-500/30"
                        : "bg-sanctuary-850 border-white/[0.06] hover:border-gold-400/40"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActivePassage(p)}
                      className="flex-1 text-left min-w-0 cursor-pointer"
                    >
                      <span className="text-[10px] uppercase tracking-wider text-sanctuary-400 block">
                        {p.testament === "OT" ? "Cựu Ước" : "Tân Ước"}
                      </span>
                      <span
                        className={`font-serif text-xs sm:text-sm font-bold block truncate ${
                          checked ? "line-through opacity-75 text-sanctuary-300" : "text-sanctuary-100"
                        }`}
                      >
                        {p.bookName} {p.chapter}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => togglePassage(currentDayData.day, p)}
                      aria-label={`Đánh dấu đã đọc ${p.bookName} ${p.chapter}`}
                      className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        checked
                          ? "bg-emerald-500 border-emerald-500 text-white"
                          : "bg-sanctuary-950 border-white/15 text-sanctuary-400 hover:border-gold-400"
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 3. Built-in Scripture Chapter Reader */}
      {activePassage && (
        <div className="bg-sanctuary-950 border border-white/[0.08] rounded-2xl overflow-hidden shadow-md">
          <div className="px-4 sm:px-5 py-3.5 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2.5 bg-sanctuary-850/60">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-gold-400 font-semibold block">
                Đang Đọc Lời Chúa
              </span>
              <h3 className="font-serif text-base sm:text-lg font-bold text-sanctuary-100">
                {activePassage.bookName} — Đoạn {activePassage.chapter}
              </h3>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <select
                value={translation}
                onChange={(e) => setTranslation(e.target.value as "BTT" | "BDM")}
                className="bg-sanctuary-950 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-sanctuary-100 focus:outline-none focus:border-gold-400"
              >
                <option value="BTT">Bản Truyền Thống 1925</option>
                <option value="BDM">Bản Dịch Mới (NVB)</option>
              </select>

              <button
                type="button"
                onClick={() => setIsBilingual((b) => !b)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  isBilingual
                    ? "bg-gold-400/20 border-gold-400 text-gold-400"
                    : "bg-sanctuary-950 border-white/10 text-sanctuary-300 hover:text-sanctuary-100"
                }`}
                title="Hiển thị song ngữ Việt - Anh (NIV)"
              >
                <Languages className="w-3.5 h-3.5" />
                <span>Song Ngữ</span>
              </button>

              <button
                type="button"
                onClick={handleCopyChapter}
                className="px-2.5 py-1.5 rounded-lg bg-sanctuary-950 border border-white/10 text-xs text-sanctuary-300 hover:text-sanctuary-100 inline-flex items-center gap-1 cursor-pointer"
                title="Sao chép đoạn Kinh Thánh"
              >
                <Copy className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{copiedMsg ? "Đã chép" : "Chép"}</span>
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-6 max-h-[540px] overflow-y-auto space-y-3">
            {loadingChapter ? (
              <div className="py-12 text-center space-y-2">
                <div className="w-6 h-6 border-2 border-gold-400 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs text-sanctuary-400 font-serif">Đang tải Lời Chúa...</p>
              </div>
            ) : verses.length === 0 ? (
              <p className="text-xs text-sanctuary-400 text-center py-8">
                Không thể tải phân đoạn này. Vui lòng thử lại sau giây lát.
              </p>
            ) : (
              verses.map((v) => (
                <div key={v.verse} className="scripture-verse text-sm sm:text-[15px] leading-relaxed">
                  <p className="font-serif text-sanctuary-100">
                    <sup className="font-mono text-[11px] font-bold text-gold-400 mr-1.5">
                      {v.verse}
                    </sup>
                    <span>{v.text}</span>
                  </p>
                  {isBilingual && v.secondaryText && (
                    <p className="text-xs text-sanctuary-400 italic pl-5 mt-0.5 leading-relaxed">
                      {v.secondaryText}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Bottom Complete & Next Action */}
          <div className="px-4 sm:px-5 py-3 border-t border-white/[0.08] bg-sanctuary-850/50 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                if (confirm("Đặt lại tiến độ của kế hoạch đọc hiện tại về 0%?")) {
                  persistStore({
                    ...store,
                    completedPassages: { ...store.completedPassages, [planId]: [] },
                  });
                }
              }}
              className="text-[11px] text-sanctuary-400 hover:text-red-400 inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Đặt lại tiến độ</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const token = passageToken(selectedDay, activePassage.key);
                if (!completedSet.has(token)) {
                  togglePassage(selectedDay, activePassage);
                }
                // Move to next passage in day, or next day
                if (currentDayData) {
                  const idx = currentDayData.passages.findIndex((p) => p.key === activePassage.key);
                  if (idx >= 0 && idx < currentDayData.passages.length - 1) {
                    setActivePassage(currentDayData.passages[idx + 1]);
                  } else if (selectedDay < planMeta.totalDays) {
                    setSelectedDay(selectedDay + 1);
                  }
                }
              }}
              className="px-4 py-2 rounded-xl bg-gold-400 hover:bg-gold-500 text-stone-950 font-serif font-bold text-xs inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>
                {completedSet.has(passageToken(selectedDay, activePassage.key))
                  ? "Sang Chương Tiếp Theo →"
                  : "Hoàn Tất Chương Này & Tiếp Theo →"}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BibleReadingPlanView;
