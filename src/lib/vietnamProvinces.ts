/**
 * Danh mục 63 Tỉnh / Thành phố Việt Nam với tọa độ trung tâm, miền địa lý,
 * từ khóa nhận diện địa chỉ (bao gồm tên quận/thành phố trực thuộc phổ biến)
 * và hàm tính khoảng cách Haversine (km) để tìm Hội Thánh gần nhất.
 */

export type VietnamRegion = "Miền Bắc" | "Miền Trung" | "Tây Nguyên" | "Miền Nam";

export interface VietnamProvince {
  code: string;
  name: string;
  region: VietnamRegion;
  lat: number;
  lng: number;
  aliases: string[];
}

export const VIETNAM_PROVINCES: VietnamProvince[] = [
  // === MIỀN BẮC ===
  { code: "HN", name: "Hà Nội", region: "Miền Bắc", lat: 21.0285, lng: 105.8542, aliases: ["ha noi", "hanoi", "hn", "cau giay", "dong da", "hoan kiem", "ba dinh", "ha dong", "long bien", "thanh xuan", "hoang mai", "hai ba trung", "tay ho", "bac tu liem", "nam tu liem"] },
  { code: "HP", name: "Hải Phòng", region: "Miền Bắc", lat: 20.8449, lng: 106.6881, aliases: ["hai phong", "haiphong"] },
  { code: "QN", name: "Quảng Ninh", region: "Miền Bắc", lat: 21.0064, lng: 107.2925, aliases: ["quang ninh", "ha long", "mong cai", "cam pha", "uong bi"] },
  { code: "BN", name: "Bắc Ninh", region: "Miền Bắc", lat: 21.1861, lng: 106.0763, aliases: ["bac ninh", "tu son"] },
  { code: "HD", name: "Hải Dương", region: "Miền Bắc", lat: 20.9373, lng: 106.3146, aliases: ["hai duong", "chi linh"] },
  { code: "HY", name: "Hưng Yên", region: "Miền Bắc", lat: 20.6464, lng: 106.0511, aliases: ["hung yen"] },
  { code: "TB", name: "Thái Bình", region: "Miền Bắc", lat: 20.4463, lng: 106.3366, aliases: ["thai binh"] },
  { code: "ND", name: "Nam Định", region: "Miền Bắc", lat: 20.4388, lng: 106.1621, aliases: ["nam dinh"] },
  { code: "NB", name: "Ninh Bình", region: "Miền Bắc", lat: 20.2506, lng: 105.9745, aliases: ["ninh binh", "tam diep"] },
  { code: "HNA", name: "Hà Nam", region: "Miền Bắc", lat: 20.5835, lng: 105.9230, aliases: ["ha nam", "phu ly"] },
  { code: "VP", name: "Vĩnh Phúc", region: "Miền Bắc", lat: 21.3089, lng: 105.6049, aliases: ["vinh phuc", "vinh yen", "phuc yen"] },
  { code: "BG", name: "Bắc Giang", region: "Miền Bắc", lat: 21.2731, lng: 106.1946, aliases: ["bac giang"] },
  { code: "PT", name: "Phú Thọ", region: "Miền Bắc", lat: 21.3227, lng: 105.4020, aliases: ["phu tho", "viet tri"] },
  { code: "TN", name: "Thái Nguyên", region: "Miền Bắc", lat: 21.5672, lng: 105.8252, aliases: ["thai nguyen", "song cong", "pho yen"] },
  { code: "LS", name: "Lạng Sơn", region: "Miền Bắc", lat: 21.8537, lng: 106.7615, aliases: ["lang son"] },
  { code: "CB", name: "Cao Bằng", region: "Miền Bắc", lat: 22.6657, lng: 106.2579, aliases: ["cao bang"] },
  { code: "BK", name: "Bắc Kạn", region: "Miền Bắc", lat: 22.1470, lng: 105.8348, aliases: ["bac kan", "bac can"] },
  { code: "TQ", name: "Tuyên Quang", region: "Miền Bắc", lat: 21.8236, lng: 105.2142, aliases: ["tuyen quang"] },
  { code: "HG", name: "Hà Giang", region: "Miền Bắc", lat: 22.8233, lng: 104.9836, aliases: ["ha giang"] },
  { code: "YB", name: "Yên Bái", region: "Miền Bắc", lat: 21.7168, lng: 104.8986, aliases: ["yen bai"] },
  { code: "LC", name: "Lào Cai", region: "Miền Bắc", lat: 22.4856, lng: 103.9707, aliases: ["lao cai", "sa pa", "sapa"] },
  { code: "LCH", name: "Lai Châu", region: "Miền Bắc", lat: 22.3864, lng: 103.4703, aliases: ["lai chau"] },
  { code: "DB", name: "Điện Biên", region: "Miền Bắc", lat: 21.3860, lng: 103.0230, aliases: ["dien bien", "dien bien phu"] },
  { code: "SL", name: "Sơn La", region: "Miền Bắc", lat: 21.3256, lng: 103.9188, aliases: ["son la", "moc chau"] },
  { code: "HB", name: "Hòa Bình", region: "Miền Bắc", lat: 20.8133, lng: 105.3383, aliases: ["hoa binh"] },

  // === MIỀN TRUNG ===
  { code: "TH", name: "Thanh Hóa", region: "Miền Trung", lat: 19.8067, lng: 105.7852, aliases: ["thanh hoa", "sam son", "bim son"] },
  { code: "NA", name: "Nghệ An", region: "Miền Trung", lat: 18.6796, lng: 105.6813, aliases: ["nghe an", "tp vinh", "thanh pho vinh", "cua lo"] },
  { code: "HT", name: "Hà Tĩnh", region: "Miền Trung", lat: 18.3428, lng: 105.9057, aliases: ["ha tinh"] },
  { code: "QB", name: "Quảng Bình", region: "Miền Trung", lat: 17.4689, lng: 106.6223, aliases: ["quang binh", "dong hoi"] },
  { code: "QT", name: "Quảng Trị", region: "Miền Trung", lat: 16.8163, lng: 107.1003, aliases: ["quang tri", "dong ha"] },
  { code: "TTH", name: "Thừa Thiên Huế", region: "Miền Trung", lat: 16.4637, lng: 107.5909, aliases: ["thua thien hue", "tp hue", "hue"] },
  { code: "DN", name: "Đà Nẵng", region: "Miền Trung", lat: 16.0544, lng: 108.2022, aliases: ["da nang", "danang", "hai chau", "son tra", "ngu hanh son", "lien chieu", "cam le"] },
  { code: "QNA", name: "Quảng Nam", region: "Miền Trung", lat: 15.5736, lng: 108.4740, aliases: ["quang nam", "tam ky", "hoi an"] },
  { code: "QNG", name: "Quảng Ngãi", region: "Miền Trung", lat: 15.1214, lng: 108.8044, aliases: ["quang ngai"] },
  { code: "BD", name: "Bình Định", region: "Miền Trung", lat: 13.7829, lng: 109.2197, aliases: ["binh dinh", "quy nhon"] },
  { code: "PY", name: "Phú Yên", region: "Miền Trung", lat: 13.0955, lng: 109.3209, aliases: ["phu yen", "tuy hoa"] },
  { code: "KH", name: "Khánh Hòa", region: "Miền Trung", lat: 12.2388, lng: 109.1967, aliases: ["khanh hoa", "nha trang", "cam ranh"] },
  { code: "NT", name: "Ninh Thuận", region: "Miền Trung", lat: 11.5643, lng: 108.9886, aliases: ["ninh thuan", "phan rang"] },
  { code: "BT", name: "Bình Thuận", region: "Miền Trung", lat: 10.9289, lng: 108.1021, aliases: ["binh thuan", "phan thiet", "la gi"] },

  // === TÂY NGUYÊN ===
  { code: "KT", name: "Kon Tum", region: "Tây Nguyên", lat: 14.3497, lng: 108.0005, aliases: ["kon tum", "kontum"] },
  { code: "GL", name: "Gia Lai", region: "Tây Nguyên", lat: 13.9833, lng: 108.0000, aliases: ["gia lai", "pleiku", "an khe", "ayun pa"] },
  { code: "DL", name: "Đắk Lắk", region: "Tây Nguyên", lat: 12.6667, lng: 108.0500, aliases: ["dak lak", "dac lac", "buon ma thuot", "bmt", "buon ho"] },
  { code: "DNO", name: "Đắk Nông", region: "Tây Nguyên", lat: 12.0033, lng: 107.6876, aliases: ["dak nong", "gia nghia"] },
  { code: "LD", name: "Lâm Đồng", region: "Tây Nguyên", lat: 11.9404, lng: 108.4583, aliases: ["lam dong", "da lat", "dalat", "bao loc", "duc trong", "di linh", "lam ha", "don duong"] },

  // === MIỀN NAM ===
  { code: "HCM", name: "TP. Hồ Chí Minh", region: "Miền Nam", lat: 10.7769, lng: 106.7009, aliases: ["ho chi minh", "tphcm", "tp hcm", "hcm", "sai gon", "saigon", "thu duc", "binh thanh", "tan binh", "tan phu", "go vap", "phu nhuan", "binh tan", "quan 1", "quan 3", "quan 4", "quan 5", "quan 6", "quan 7", "quan 8", "quan 10", "quan 11", "quan 12", "binh chanh", "hoc mon", "cu chi", "nha be"] },
  { code: "BDG", name: "Bình Dương", region: "Miền Nam", lat: 10.9804, lng: 106.6519, aliases: ["binh duong", "thu dau mot", "di an", "thuan an", "ben cat", "tan uyen"] },
  { code: "DNI", name: "Đồng Nai", region: "Miền Nam", lat: 10.9465, lng: 106.8235, aliases: ["dong nai", "bien hoa", "long khanh", "nhon trach", "long thanh", "trang bom"] },
  { code: "BP", name: "Bình Phước", region: "Miền Nam", lat: 11.5350, lng: 106.8832, aliases: ["binh phuoc", "dong xoai", "phuoc long", "binh long"] },
  { code: "TNI", name: "Tây Ninh", region: "Miền Nam", lat: 11.3100, lng: 106.0983, aliases: ["tay ninh", "hoa thanh", "trang bang"] },
  { code: "BRVT", name: "Bà Rịa - Vũng Tàu", region: "Miền Nam", lat: 10.4114, lng: 107.1362, aliases: ["ba ria", "vung tau", "brvt", "phu my"] },
  { code: "LA", name: "Long An", region: "Miền Nam", lat: 10.5359, lng: 106.4137, aliases: ["long an", "tan an", "duc hoa", "ben luc"] },
  { code: "TG", name: "Tiền Giang", region: "Miền Nam", lat: 10.3600, lng: 106.3600, aliases: ["tien giang", "my tho", "go cong", "cai lay"] },
  { code: "BTR", name: "Bến Tre", region: "Miền Nam", lat: 10.2434, lng: 106.3756, aliases: ["ben tre"] },
  { code: "TV", name: "Trà Vinh", region: "Miền Nam", lat: 9.9347, lng: 106.3453, aliases: ["tra vinh"] },
  { code: "VL", name: "Vĩnh Long", region: "Miền Nam", lat: 10.2537, lng: 105.9722, aliases: ["vinh long"] },
  { code: "DT", name: "Đồng Tháp", region: "Miền Nam", lat: 10.4563, lng: 105.6328, aliases: ["dong thap", "cao lanh", "sa dec", "hong ngu"] },
  { code: "AG", name: "An Giang", region: "Miền Nam", lat: 10.3864, lng: 105.4352, aliases: ["an giang", "long xuyen", "chau doc"] },
  { code: "KG", name: "Kiên Giang", region: "Miền Nam", lat: 10.0125, lng: 105.0809, aliases: ["kien giang", "rach gia", "phu quoc", "ha tien"] },
  { code: "CT", name: "Cần Thơ", region: "Miền Nam", lat: 10.0452, lng: 105.7469, aliases: ["can tho", "cantho", "ninh kieu", "cai rang", "binh thuy"] },
  { code: "HGI", name: "Hậu Giang", region: "Miền Nam", lat: 9.7845, lng: 105.4701, aliases: ["hau giang", "vi thanh", "nga bay"] },
  { code: "ST", name: "Sóc Trăng", region: "Miền Nam", lat: 9.6025, lng: 105.9739, aliases: ["soc trang"] },
  { code: "BL", name: "Bạc Liêu", region: "Miền Nam", lat: 9.2940, lng: 105.7216, aliases: ["bac lieu"] },
  { code: "CM", name: "Cà Mau", region: "Miền Nam", lat: 9.1768, lng: 105.1524, aliases: ["ca mau"] },
];

function stripAccents(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

/**
 * Tự động nhận diện Tỉnh / Thành phố từ địa chỉ hoặc tên Hội Thánh.
 * Tách riêng chuỗi địa chỉ và tên Hội Thánh để tránh ghép nhầm từ cuối địa chỉ
 * với từ đầu tên Hội Thánh (ví dụ: "... Lâm Đồng" + "Hội Thánh..." -> "đồng hội").
 */
export function detectChurchProvince(address?: string, churchName?: string): VietnamProvince | null {
  const addrNorm = ` ${stripAccents(address || "")} `.replace(/[^a-z0-9]+/g, " ");
  const nameNorm = ` ${stripAccents(churchName || "")} `.replace(/[^a-z0-9]+/g, " ");
  if (!addrNorm.trim() && !nameNorm.trim()) return null;

  let bestMatch: { province: VietnamProvince; score: number } | null = null;
  for (const province of VIETNAM_PROVINCES) {
    for (let idx = 0; idx < province.aliases.length; idx++) {
      const alias = province.aliases[idx];
      const needle = ` ${alias} `;
      const isPrimaryName = idx === 0;
      const inAddr = addrNorm.includes(needle);
      const inName = nameNorm.includes(needle);
      if (inAddr || inName) {
        // Ưu tiên: khớp trong địa chỉ (+50) > tên tỉnh chính thức (+30) > độ dài alias
        const score = (inAddr ? 50 : 0) + (isPrimaryName ? 30 : 0) + alias.length;
        if (!bestMatch || score > bestMatch.score) {
          bestMatch = { province, score };
        }
      }
    }
  }
  return bestMatch ? bestMatch.province : null;
}

/** Khoảng cách đường chim bay (km) giữa 2 tọa độ GPS (công thức Haversine) */
export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistanceKm(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 10) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
}

/** Tìm Tỉnh/TP gần nhất với tọa độ GPS người dùng */
export function findNearestProvince(lat: number, lng: number): VietnamProvince {
  let nearest = VIETNAM_PROVINCES[0];
  let minDist = Infinity;
  for (const p of VIETNAM_PROVINCES) {
    const d = haversineDistanceKm(lat, lng, p.lat, p.lng);
    if (d < minDist) {
      minDist = d;
      nearest = p;
    }
  }
  return nearest;
}
