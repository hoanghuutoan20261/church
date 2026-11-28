/**
 * Danh sách ngân hàng / ví điện tử hỗ trợ chuẩn VietQR (Napas 247) tại Việt Nam
 * và các tiện ích sinh mã QR dâng hiến.
 *
 * Nguồn: https://api.vietqr.io/v2/banks (cập nhật 11/2026 — 76 tổ chức).
 * File này dùng được cả ở server lẫn client (không import thư viện nào).
 */

export interface VietnamBank {
  /** Mã BIN Napas 6 số — dùng để sinh mã VietQR chính xác */
  bin: string;
  /** Mã viết tắt (VCB, MB, TCB...) */
  code: string;
  /** Tên ngắn — giá trị được lưu vào bankingConfig.bankName */
  shortName: string;
  /** Tên đầy đủ */
  name: string;
}

export interface BankingConfigLike {
  bankName?: string | null;
  accountNumber?: string | null;
  accountHolder?: string | null;
  branch?: string | null;
}

export const VIETNAM_BANKS: VietnamBank[] = [
  { bin: "970415", code: "ICB", shortName: "VietinBank", name: "Ngân hàng TMCP Công thương Việt Nam" },
  { bin: "970436", code: "VCB", shortName: "Vietcombank", name: "Ngân hàng TMCP Ngoại Thương Việt Nam" },
  { bin: "970418", code: "BIDV", shortName: "BIDV", name: "Ngân hàng TMCP Đầu tư và Phát triển Việt Nam" },
  { bin: "970405", code: "VBA", shortName: "Agribank", name: "Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam" },
  { bin: "970448", code: "OCB", shortName: "OCB", name: "Ngân hàng TMCP Phương Đông" },
  { bin: "970422", code: "MB", shortName: "MBBank", name: "Ngân hàng TMCP Quân đội" },
  { bin: "970407", code: "TCB", shortName: "Techcombank", name: "Ngân hàng TMCP Kỹ thương Việt Nam" },
  { bin: "970416", code: "ACB", shortName: "ACB", name: "Ngân hàng TMCP Á Châu" },
  { bin: "970432", code: "VPB", shortName: "VPBank", name: "Ngân hàng TMCP Việt Nam Thịnh Vượng" },
  { bin: "970423", code: "TPB", shortName: "TPBank", name: "Ngân hàng TMCP Tiên Phong" },
  { bin: "970403", code: "STB", shortName: "Sacombank", name: "Ngân hàng TMCP Sài Gòn Tài Lộc" },
  { bin: "970437", code: "HDB", shortName: "HDBank", name: "Ngân hàng TMCP Phát triển Thành phố Hồ Chí Minh" },
  { bin: "970454", code: "VCCB", shortName: "VietCapitalBank", name: "Ngân hàng TMCP Bản Việt" },
  { bin: "970429", code: "SCB", shortName: "SCB", name: "Ngân hàng TMCP Sài Gòn" },
  { bin: "970441", code: "VIB", shortName: "VIB", name: "Ngân hàng TMCP Quốc tế Việt Nam" },
  { bin: "970443", code: "SHB", shortName: "SHB", name: "Ngân hàng TMCP Sài Gòn - Hà Nội" },
  { bin: "970431", code: "EIB", shortName: "Eximbank", name: "Ngân hàng TMCP Xuất Nhập khẩu Việt Nam" },
  { bin: "970426", code: "MSB", shortName: "MSB", name: "Ngân hàng TMCP Hàng Hải" },
  { bin: "546034", code: "CAKE", shortName: "CAKE", name: "TMCP Việt Nam Thịnh Vượng - Ngân hàng số CAKE by VPBank" },
  { bin: "546035", code: "Ubank", shortName: "Ubank", name: "TMCP Việt Nam Thịnh Vượng - Ngân hàng số Ubank by VPBank" },
  { bin: "963388", code: "TIMO", shortName: "Timo", name: "Ngân hàng số Timo by Ban Viet Bank (Timo by Ban Viet Bank)" },
  { bin: "971005", code: "VTLMONEY", shortName: "ViettelMoney", name: "Tổng Công ty Dịch vụ số Viettel - Chi nhánh tập đoàn công nghiệp viễn thông Quân Đội" },
  { bin: "971011", code: "VNPTMONEY", shortName: "VNPTMoney", name: "Trung tâm dịch vụ tài chính số VNPT- Chi nhánh Tổng công ty truyền thông (VNPT Fintech)" },
  { bin: "970400", code: "SGICB", shortName: "SaigonBank", name: "Ngân hàng TMCP Sài Gòn Công Thương" },
  { bin: "970409", code: "BAB", shortName: "BacABank", name: "Ngân hàng TMCP Bắc Á" },
  { bin: "971133", code: "PVDB", shortName: "PVcomBank Pay", name: "Ngân hàng số PVcomBank" },
  { bin: "971025", code: "momo", shortName: "MoMo", name: "CTCP Dịch Vụ Di Động Trực Tuyến" },
  { bin: "970412", code: "PVCB", shortName: "PVcomBank", name: "Ngân hàng TMCP Đại Chúng Việt Nam" },
  { bin: "970414", code: "MBV", shortName: "MBV", name: "Ngân hàng TNHH MTV Việt Nam Hiện Đại" },
  { bin: "970419", code: "NCB", shortName: "NCB", name: "Ngân hàng TMCP Quốc Dân" },
  { bin: "970424", code: "SHBVN", shortName: "ShinhanBank", name: "Ngân hàng TNHH MTV Shinhan Việt Nam" },
  { bin: "970425", code: "ABB", shortName: "ABBANK", name: "Ngân hàng TMCP An Bình" },
  { bin: "970427", code: "VAB", shortName: "VietABank", name: "Ngân hàng TMCP Việt Á" },
  { bin: "970428", code: "NAB", shortName: "NamABank", name: "Ngân hàng TMCP Nam Á" },
  { bin: "970430", code: "PGB", shortName: "PGBank", name: "Ngân hàng TMCP Thịnh vượng và Phát triển" },
  { bin: "970433", code: "VIETBANK", shortName: "VietBank", name: "Ngân hàng TMCP Việt Nam Thương Tín" },
  { bin: "970438", code: "BVB", shortName: "BaoVietBank", name: "Ngân hàng TMCP Bảo Việt" },
  { bin: "970440", code: "SEAB", shortName: "SeABank", name: "Ngân hàng TMCP Đông Nam Á" },
  { bin: "970446", code: "COOPBANK", shortName: "COOPBANK", name: "Ngân hàng Hợp tác xã Việt Nam" },
  { bin: "970449", code: "LPB", shortName: "LPBank", name: "Ngân hàng TMCP Lộc Phát Việt Nam" },
  { bin: "970452", code: "KLB", shortName: "KienLongBank", name: "Ngân hàng TMCP Kiên Long" },
  { bin: "668888", code: "KBank", shortName: "KBank", name: "Ngân hàng Đại chúng TNHH Kasikornbank" },
  { bin: "970466", code: "KEBHANAHCM", shortName: "KEBHanaHCM", name: "Ngân hàng KEB Hana – Chi nhánh Thành phố Hồ Chí Minh" },
  { bin: "970467", code: "KEBHANAHN", shortName: "KEBHANAHN", name: "Ngân hàng KEB Hana – Chi nhánh Hà Nội" },
  { bin: "977777", code: "MAFC", shortName: "MAFC", name: "Công ty Tài chính TNHH MTV Mirae Asset (Việt Nam)" },
  { bin: "999888", code: "VBSP", shortName: "VBSP", name: "Ngân hàng Chính sách Xã hội" },
  { bin: "963668", code: "BNP HN", shortName: "BNP HN", name: "Ngân hàng BNP Paribas – Chi nhánh Hà Nội" },
  { bin: "555666", code: "BIDC", shortName: "BIDC", name: "Ngân hàng Đầu Tư Và Phát Triển Campuchia - Chi nhánh Hà Nội" },
  { bin: "963666", code: "BNP HCM", shortName: "BNP HCM", name: "Ngân hàng BNP Paribas – Chi nhánh Thành phố Hồ Chí Minh" },
  { bin: "971101", code: "ZALOPAY", shortName: "ZaloPay", name: "Ví điện tử ZaloPay" },
  { bin: "963688", code: "BOCHK", shortName: "BOCHK", name: "Ngân hàng Bank of China (Hong Kong) Limited – Chi nhánh Hồ Chí Minh" },
  { bin: "970465", code: "BSP", shortName: "BSP", name: "Ngân hàng SinoPac - Chi nhánh Thành phố Hồ Chí Minh" },
  { bin: "168999", code: "CUBHCM", shortName: "CUBHCM", name: "Ngân hàng Cathay United Bank – Chi nhánh Hồ Chí Minh" },
  { bin: "963686", code: "ESUN", shortName: "ESUN", name: "Ngân hàng Thương mại TNHH E.SUN – Chi nhánh Đồng Nai (ESUNBANK)" },
  { bin: "963669", code: "ICBC", shortName: "ICBC", name: "Ngân hàng Công thương Trung Quốc – Chi nhánh thành phố Hà Nội" },
  { bin: "971032", code: "MVAS", shortName: "MVAS", name: "Trung tâm Dịch vụ số Mobifone – Chi nhánh Tổng Công ty viễn thông Mobifone" },
  { bin: "963326", code: "TNEX", shortName: "TNEX", name: "TNEX by MSB" },
  { bin: "458761", code: "HSBC", shortName: "HSBC", name: "Ngân hàng TNHH MTV HSBC (Việt Nam)" },
  { bin: "970442", code: "HLBVN", shortName: "HongLeong", name: "Ngân hàng TNHH MTV Hong Leong Việt Nam" },
  { bin: "970455", code: "IBK - HN", shortName: "IBKHN", name: "Ngân hàng Công nghiệp Hàn Quốc - Chi nhánh Hà Nội" },
  { bin: "970456", code: "IBK - HCM", shortName: "IBKHCM", name: "Ngân hàng Công nghiệp Hàn Quốc - Chi nhánh TP. Hồ Chí Minh" },
  { bin: "970434", code: "IVB", shortName: "IndovinaBank", name: "Ngân hàng TNHH Indovina" },
  { bin: "970406", code: "Vikki", shortName: "Vikki", name: "Ngân hàng TNHH Một thành viên số Vikki" },
  { bin: "801011", code: "NHB HN", shortName: "Nonghyup", name: "Ngân hàng Nonghyup - Chi nhánh Hà Nội" },
  { bin: "796500", code: "DBS", shortName: "DBSBank", name: "DBS Bank Ltd - Chi nhánh Thành phố Hồ Chí Minh" },
  { bin: "970439", code: "PBVN", shortName: "PublicBank", name: "Ngân hàng TNHH MTV Public Việt Nam" },
  { bin: "970410", code: "SCVN", shortName: "StandardChartered", name: "Ngân hàng TNHH MTV Standard Chartered Bank Việt Nam" },
  { bin: "533948", code: "CITIBANK", shortName: "Citibank", name: "Ngân hàng Citibank, N.A. - Chi nhánh Hà Nội" },
  { bin: "422589", code: "CIMB", shortName: "CIMB", name: "Ngân hàng TNHH MTV CIMB Việt Nam" },
  { bin: "970458", code: "UOB", shortName: "UnitedOverseas", name: "Ngân hàng United Overseas - Chi nhánh TP. Hồ Chí Minh" },
  { bin: "970444", code: "CBB", shortName: "CBBank", name: "Ngân hàng Thương mại trách nhiệm hữu hạn một thành viên Ngoại thương Công nghệ số (Vietcombank Neo Limited)" },
  { bin: "970408", code: "GPB", shortName: "GPBank", name: "Ngân hàng Thương mại TNHH MTV Dầu Khí Toàn Cầu" },
  { bin: "970421", code: "VRB", shortName: "VRB", name: "Ngân hàng Liên doanh Việt - Nga" },
  { bin: "970457", code: "WVN", shortName: "Woori", name: "Ngân hàng TNHH MTV Woori Việt Nam" },
  { bin: "970462", code: "KBHN", shortName: "KookminHN", name: "Ngân hàng Kookmin - Chi nhánh Hà Nội" },
  { bin: "970463", code: "KBHCM", shortName: "KookminHCM", name: "Ngân hàng Kookmin - Chi nhánh Thành phố Hồ Chí Minh" },
];

/**
 * Số tài khoản mẫu/giả từng được dùng làm mặc định hoặc dữ liệu demo.
 * Hội Thánh nào còn mang các số này được coi là CHƯA cài đặt ngân hàng.
 */
export const PLACEHOLDER_ACCOUNT_NUMBERS = new Set<string>([
  "0386888999",
  "0071001234567",
  "12010000456789",
  "7100205123456",
  "190366889988",
  "102008899221",
]);

/** Bỏ dấu tiếng Việt */
export function removeVietnameseTones(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

function normalizeKey(input: string): string {
  return removeVietnameseTones(input).toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Một số cách gọi quen thuộc / tên cũ → mã ngân hàng */
const BANK_ALIASES: Record<string, string> = {
  mbbank: "MB",
  quandoi: "MB",
  vietinbank: "ICB",
  viettinbank: "ICB",
  congthuong: "ICB",
  vietcombank: "VCB",
  ngoaithuong: "VCB",
  agribank: "VBA",
  techcombank: "TCB",
  sacombank: "STB",
  eximbank: "EIB",
  lienvietpostbank: "LPB",
  lienviet: "LPB",
  lpbank: "LPB",
  bvbank: "VCCB",
  vietcapitalbank: "VCCB",
  banviet: "VCCB",
  oceanbank: "MBV",
  shinhan: "SHBVN",
  shinhanbank: "SHBVN",
  momo: "momo",
  zalopay: "ZALOPAY",
  viettelmoney: "VTLMONEY",
  vnptmoney: "VNPTMONEY",
};

const bankByCode = new Map(VIETNAM_BANKS.map((b) => [b.code.toLowerCase(), b]));

/**
 * Tìm ngân hàng từ giá trị đã lưu (tên ngắn, mã, BIN, tên đầy đủ,
 * hoặc dạng cũ như "Ngân hàng TMCP Quân Đội (MB Bank)").
 */
export function findBank(value?: string | null): VietnamBank | null {
  if (!value || !value.trim()) return null;
  const raw = value.trim();

  const candidates: string[] = [raw];
  // Dạng "Ngân hàng ... (MB Bank)" → ưu tiên phần trong ngoặc
  const paren = raw.match(/\(([^)]+)\)/);
  if (paren) candidates.unshift(paren[1]);

  for (const candidate of candidates) {
    const key = normalizeKey(candidate);
    if (!key) continue;

    if (/^\d{6}$/.test(key)) {
      const byBin = VIETNAM_BANKS.find((b) => b.bin === key);
      if (byBin) return byBin;
    }

    const exact = VIETNAM_BANKS.find(
      (b) =>
        normalizeKey(b.shortName) === key ||
        normalizeKey(b.code) === key ||
        normalizeKey(b.name) === key
    );
    if (exact) return exact;

    const alias = BANK_ALIASES[key];
    if (alias) {
      const byAlias = bankByCode.get(alias.toLowerCase());
      if (byAlias) return byAlias;
    }
  }

  return null;
}

/** Chỉ giữ lại chữ số của số tài khoản */
export function cleanAccountNumber(value?: string | null): string {
  return (value || "").replace(/[^0-9A-Za-z]/g, "");
}

export function isPlaceholderAccount(value?: string | null): boolean {
  return PLACEHOLDER_ACCOUNT_NUMBERS.has(cleanAccountNumber(value));
}

/**
 * Hội Thánh đã cài đặt tài khoản dâng hiến hợp lệ hay chưa:
 * có số tài khoản thật (không phải số mẫu) và chọn ngân hàng nhận diện được.
 */
export function isBankingConfigured(cfg?: BankingConfigLike | null): boolean {
  if (!cfg) return false;
  const acc = cleanAccountNumber(cfg.accountNumber);
  if (acc.length < 4) return false;
  if (PLACEHOLDER_ACCOUNT_NUMBERS.has(acc)) return false;
  return findBank(cfg.bankName) !== null;
}

/**
 * Làm sạch cấu hình ngân hàng trước khi đưa ra giao diện:
 * số tài khoản mẫu bị xoá trắng để không hiển thị ngân hàng giả.
 */
export function sanitizeBankingConfig(cfg?: BankingConfigLike | null) {
  if (!cfg || isPlaceholderAccount(cfg.accountNumber)) {
    return { bankName: "", accountNumber: "", accountHolder: "", branch: "" };
  }
  return {
    bankName: cfg.bankName || "",
    accountNumber: cfg.accountNumber || "",
    accountHolder: cfg.accountHolder || "",
    branch: cfg.branch || "",
  };
}

export interface NormalizedBankingConfig {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  branch: string;
}

export const EMPTY_BANKING_CONFIG: NormalizedBankingConfig = {
  bankName: "",
  accountNumber: "",
  accountHolder: "",
  branch: "",
};

/**
 * Chuẩn hoá & kiểm tra dữ liệu ngân hàng gửi lên server.
 * - Không có số tài khoản (hoặc là số mẫu) → lưu trống (Hội Thánh chưa cài đặt).
 * - Có số tài khoản → bắt buộc chọn ngân hàng thuộc danh sách VietQR.
 */
export function normalizeBankingInput(
  input?: BankingConfigLike | null
): { ok: true; value: NormalizedBankingConfig } | { ok: false; error: string } {
  const acc = cleanAccountNumber(input?.accountNumber);
  if (!acc || PLACEHOLDER_ACCOUNT_NUMBERS.has(acc)) {
    return { ok: true, value: { ...EMPTY_BANKING_CONFIG } };
  }
  if (acc.length < 4 || acc.length > 25) {
    return { ok: false, error: "Số tài khoản ngân hàng không hợp lệ." };
  }
  const bank = findBank(input?.bankName);
  if (!bank) {
    return {
      ok: false,
      error: "Vui lòng chọn ngân hàng tiếp nhận dâng hiến trong danh sách để tạo mã VietQR.",
    };
  }
  return {
    ok: true,
    value: {
      bankName: bank.shortName,
      accountNumber: acc,
      accountHolder: removeVietnameseTones(input?.accountHolder || "").toUpperCase().trim(),
      branch: (input?.branch || "").trim(),
    },
  };
}

/** Tên hiển thị thân thiện của ngân hàng */
export function getBankDisplayName(value?: string | null): string {
  const bank = findBank(value);
  if (!bank) return value || "";
  return `${bank.shortName} — ${bank.name}`;
}

/** Nội dung chuyển khoản không dấu, tối đa 25 ký tự theo khuyến nghị Napas */
export function buildTransferContent(slug: string): string {
  return removeVietnameseTones(`DANG HIEN ${slug}`)
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 25);
}

export type VietQrTemplate = "compact" | "compact2" | "qr_only" | "print";

/**
 * Sinh URL ảnh mã VietQR (img.vietqr.io Quick Link) dựa trên mã BIN của ngân hàng.
 * Trả về null nếu cấu hình ngân hàng chưa hợp lệ.
 */
export function buildVietQrImageUrl(
  cfg: BankingConfigLike | null | undefined,
  options: { addInfo?: string; template?: VietQrTemplate; amount?: number } = {}
): string | null {
  if (!isBankingConfigured(cfg)) return null;
  const bank = findBank(cfg!.bankName)!;
  const acc = cleanAccountNumber(cfg!.accountNumber);
  const template = options.template || "compact2";

  const params = new URLSearchParams();
  if (options.amount && options.amount > 0) params.set("amount", String(options.amount));
  if (options.addInfo) params.set("addInfo", options.addInfo);
  const holder = removeVietnameseTones(cfg!.accountHolder || "").toUpperCase().trim();
  if (holder) params.set("accountName", holder);

  const qs = params.toString().replace(/\+/g, "%20");
  return `https://img.vietqr.io/image/${bank.bin}-${acc}-${template}.png${qs ? `?${qs}` : ""}`;
}
