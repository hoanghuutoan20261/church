/**
 * Tạo và tải tệp lịch chuẩn iCalendar (.ics) cho giờ nhóm thờ phượng hàng tuần
 * (tương thích Google Calendar, Apple Calendar iPhone/iPad, Outlook) kèm báo thức nhắc trước 15 phút.
 */

export interface CalendarReminderInput {
  churchName: string;
  churchSlug: string;
  address?: string;
  liveSchedule?: string;
  remindBeforeMinutes?: number;
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Tách giờ nhóm đầu tiên (ví dụ "08:30", "09:00", "19:30") từ chuỗi lịch nhóm.
 * Mặc định 09:00 Chúa Nhật nếu không tìm thấy.
 */
function parseFirstScheduleTime(schedule?: string): {
  hour: number;
  minute: number;
  dayOfWeek: number; // 0 = Sun .. 6 = Sat
  rruleDay: string;
} {
  const s = (schedule || "").toLowerCase();
  let dayOfWeek = 0;
  let rruleDay = "SU";

  if (s.includes("thứ 2") || s.includes("thứ hai")) {
    dayOfWeek = 1;
    rruleDay = "MO";
  } else if (s.includes("thứ 3") || s.includes("thứ ba")) {
    dayOfWeek = 2;
    rruleDay = "TU";
  } else if (s.includes("thứ 4") || s.includes("thứ tư")) {
    dayOfWeek = 3;
    rruleDay = "WE";
  } else if (s.includes("thứ 5") || s.includes("thứ năm")) {
    dayOfWeek = 4;
    rruleDay = "TH";
  } else if (s.includes("thứ 6") || s.includes("thứ sáu")) {
    dayOfWeek = 5;
    rruleDay = "FR";
  } else if (s.includes("thứ 7") || s.includes("thứ bảy")) {
    dayOfWeek = 6;
    rruleDay = "SA";
  }

  const timeMatch = s.match(/(\d{1,2})\s*[:h]\s*(\d{2})/);
  const hour = timeMatch ? Math.min(23, Math.max(0, parseInt(timeMatch[1], 10))) : 9;
  const minute = timeMatch ? Math.min(59, Math.max(0, parseInt(timeMatch[2], 10))) : 0;

  return { hour, minute, dayOfWeek, rruleDay };
}

function formatIcsLocalDate(d: Date): string {
  return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}T${pad2(d.getHours())}${pad2(d.getMinutes())}00`;
}

export function buildChurchIcsContent(input: CalendarReminderInput): string {
  const { hour, minute, dayOfWeek, rruleDay } = parseFirstScheduleTime(input.liveSchedule);
  const remindMins = input.remindBeforeMinutes ?? 15;

  // Find next occurrence of that dayOfWeek
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0);
  let daysAhead = (dayOfWeek - next.getDay() + 7) % 7;
  if (daysAhead === 0 && next.getTime() <= now.getTime()) {
    daysAhead = 7;
  }
  next.setDate(next.getDate() + daysAhead);

  const end = new Date(next.getTime() + 90 * 60 * 1000); // 90 minutes duration
  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://hoithanhvn.com";
  const sanctuaryUrl = `${origin}/${input.churchSlug}?view=sanctuary`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//HoiThanhVN//Worship Schedule//VI",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:worship-${input.churchSlug}@hoithanhvn.com`,
    `DTSTAMP:${formatIcsLocalDate(now)}`,
    `DTSTART;TZID=Asia/Ho_Chi_Minh:${formatIcsLocalDate(next)}`,
    `DTEND;TZID=Asia/Ho_Chi_Minh:${formatIcsLocalDate(end)}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${rruleDay}`,
    `SUMMARY:${escapeIcsText(`Lễ Thờ Phượng — ${input.churchName}`)}`,
    `DESCRIPTION:${escapeIcsText(
      `Tham dự lễ thờ phượng trực tuyến của ${input.churchName}.\nLịch nhóm: ${
        input.liveSchedule || "Chúa Nhật"
      }\nXem trực tuyến tại: ${sanctuaryUrl}`
    )}`,
    `LOCATION:${escapeIcsText(input.address || sanctuaryUrl)}`,
    `URL:${sanctuaryUrl}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `TRIGGER:-PT${remindMins}M`,
    `DESCRIPTION:${escapeIcsText(`${input.churchName} sắp bắt đầu giờ thờ phượng sau ${remindMins} phút!`)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}

export function downloadChurchCalendarIcs(input: CalendarReminderInput): void {
  if (typeof window === "undefined") return;
  const content = buildChurchIcsContent(input);
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `lich-nhom-${input.churchSlug}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
