import mongoose, { Schema, Document, Model } from "mongoose";

export interface IThemeConfig {
  accentColor?: string;
  logoUrl?: string;
}

export interface IBankingConfig {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  branch?: string;
}

export interface IServiceStage {
  id: string;
  name: string;
  time: string;
  status: "completed" | "current" | "upcoming";
}

export interface ICurrentService {
  title: string;
  speaker: string;
  speakerTitle: string;
  scriptureReference: string;
  welcomeMessage: string;
  isLive: boolean;
  liveStartedAt?: Date | null;
  viewersCount: number;
  stages?: IServiceStage[];
}

export interface IGalleryImage {
  id: string;
  url: string;
  title?: string;
  category?: string;
  createdAt?: string;
}

export interface IProfileConfig {
  coverImageUrl?: string;
  avatarUrl?: string;
  about?: string;
  leadPastor?: string;
  contactPhone?: string;
  contactEmail?: string;
  slogan?: string;
  googleMapUrl?: string;
  galleryImages?: IGalleryImage[];
}

export interface ILiveLyrics {
  isEnabled: boolean;
  songId?: string;
  songNumber?: number | null;
  songTitle?: string;
  originalTitle?: string;
  stanzaIndex?: number;
  stanzaLabel?: string;
  lines?: string[];
  displayType?: "hymn" | "scripture";
  referenceTranslation?: string;
  layoutMode?: "lowerthird" | "subtitle" | "fullscreen";
  themeStyle?: "gold" | "white" | "teal" | "amber";
  updatedAt?: Date;
}

export interface IWorshipScheduleItem {
  id?: string;
  title: string;
  dayOfWeek: string;
  time: string;
  type?: string;
  description?: string;
}

export interface IChurch extends Document {
  name: string;
  slug: string;
  denomination: string;
  address: string;
  streamKey: string;
  streamType?: "youtube" | "facebook" | "mediamtx" | "custom_hls";
  streamUrl?: string;
  themeConfig: IThemeConfig;
  bankingConfig: IBankingConfig;
  profileConfig?: IProfileConfig;
  currentService?: ICurrentService;
  liveLyrics?: ILiveLyrics;
  liveSchedule: string;
  worshipSchedules?: IWorshipScheduleItem[];
  isActive: boolean;
  isHidden?: boolean;
  isVerified?: boolean;
  isReferenceListing?: boolean;
  lockReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ChurchSchema = new Schema<IChurch>(
  {
    name: {
      type: String,
      required: [true, "Tên Hội Thánh là bắt buộc"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Mã định danh slug là bắt buộc"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    denomination: {
      type: String,
      default: "Tin Lành Việt Nam",
      trim: true,
    },
    address: {
      type: String,
      default: "Việt Nam",
      trim: true,
    },
    streamKey: {
      type: String,
      required: [true, "Stream key là bắt buộc"],
      unique: true,
      trim: true,
    },
    streamType: {
      type: String,
      enum: ["youtube", "facebook", "mediamtx", "custom_hls"],
      default: "youtube",
    },
    streamUrl: {
      type: String,
      default: "",
      trim: true,
    },
    themeConfig: {
      accentColor: {
        type: String,
        default: "#c5a059",
      },
      logoUrl: {
        type: String,
        default: "",
      },
    },
    // Mặc định để trống: Hội Thánh chưa cài đặt thì KHÔNG hiển thị ngân hàng / mã VietQR
    bankingConfig: {
      bankName: {
        type: String,
        default: "",
      },
      accountNumber: {
        type: String,
        default: "",
      },
      accountHolder: {
        type: String,
        default: "",
      },
      branch: {
        type: String,
        default: "",
      },
    },
    liveSchedule: {
      type: String,
      default: "Chúa Nhật, 09:00 - 11:15",
    },
    worshipSchedules: [
      {
        title: { type: String, trim: true, default: "Lễ Thờ Phượng Chúa Nhật" },
        dayOfWeek: { type: String, trim: true, default: "Chúa Nhật" },
        time: { type: String, trim: true, default: "09:00 - 11:15" },
        type: { type: String, default: "main" },
        description: { type: String, trim: true, default: "Trực tiếp & Online" },
      },
    ],
    profileConfig: {
      coverImageUrl: {
        type: String,
        default:
          "https://images.unsplash.com/photo-1548625361-195972886a86?auto=format&fit=crop&w=1920&q=80",
      },
      avatarUrl: {
        type: String,
        default: "",
      },
      about: {
        type: String,
        default:
          "Chào mừng bạn đến với trang thông tin chính thức của Hội Thánh. Nơi cùng nhau thờ phượng Chúa, gây dựng đức tin và kết nối yêu thương trong Đấng Christ.",
      },
      leadPastor: {
        type: String,
        default: "Mục sư Quản Nhiệm",
      },
      contactPhone: {
        type: String,
        default: "028 3822 5566",
      },
      contactEmail: {
        type: String,
        default: "mucvu@hoithanh.vn",
      },
      slogan: {
        type: String,
        default: "Hiệp Một — Yêu Thương — Phụng Sự",
      },
      googleMapUrl: {
        type: String,
        default: "",
      },
      galleryImages: {
        type: [
          {
            _id: false,
            id: { type: String },
            url: { type: String },
            title: { type: String, default: "" },
            category: { type: String, default: "Sinh Hoạt" },
            createdAt: { type: String, default: "" },
          },
        ],
        default: [],
      },
    },
    currentService: {
      title: {
        type: String,
        default: "Lễ Thờ Phượng Chúa Nhật — 'Bước Đi Trong Ân Điển'",
      },
      speaker: {
        type: String,
        default: "Mục sư Quản Nhiệm",
      },
      speakerTitle: {
        type: String,
        default: "Diễn giả",
      },
      scriptureReference: {
        type: String,
        default: "Ê-phê-sô 2:8–10",
      },
      welcomeMessage: {
        type: String,
        default:
          "Chào mừng quý ông bà anh chị em hiệp một thờ phượng Chúa sáng nay. Nguyện xin sự bình an và ân điển của Ba Ngôi Đức Chúa Trời ở cùng hết thảy chúng ta.",
      },
      isLive: {
        type: Boolean,
        default: false,
      },
      liveStartedAt: {
        type: Date,
        default: null,
      },
      viewersCount: {
        type: Number,
        default: 0,
      },
      stages: {
        type: [
          {
            _id: false,
            id: { type: String, required: true },
            name: { type: String, required: true, trim: true },
            time: { type: String, default: "09:00", trim: true },
            status: {
              type: String,
              enum: ["completed", "current", "upcoming"],
              default: "upcoming",
            },
          },
        ],
        default: [
          { id: "1", name: "Khai Lễ & Tôn Vinh", time: "09:00", status: "completed" },
          { id: "2", name: "Ngợi Khen & Ca Nguyện", time: "09:15", status: "completed" },
          { id: "3", name: "Cầu Nguyện Khai Lễ", time: "09:45", status: "completed" },
          { id: "4", name: "Giảng Luận Lời Chúa", time: "09:55", status: "current" },
          { id: "5", name: "Cầu Nguyện Đáp Ứng & Dâng Hiến", time: "10:45", status: "upcoming" },
          { id: "6", name: "Thông Báo & Chúc Phước", time: "11:05", status: "upcoming" },
        ],
      },
    },
    liveLyrics: {
      isEnabled: {
        type: Boolean,
        default: false,
      },
      songId: {
        type: String,
        default: "",
      },
      songNumber: {
        type: Number,
        default: null,
      },
      songTitle: {
        type: String,
        default: "",
      },
      originalTitle: {
        type: String,
        default: "",
      },
      stanzaIndex: {
        type: Number,
        default: 0,
      },
      stanzaLabel: {
        type: String,
        default: "",
      },
      lines: {
        type: [String],
        default: [],
      },
      displayType: {
        type: String,
        default: "hymn",
      },
      referenceTranslation: {
        type: String,
        default: "BTT 1925",
      },
      layoutMode: {
        type: String,
        default: "lowerthird",
      },
      themeStyle: {
        type: String,
        default: "gold",
      },
      updatedAt: {
        type: Date,
        default: Date.now,
      },
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isHidden: {
      type: Boolean,
      default: false,
      index: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
      index: true,
    },
    isReferenceListing: {
      type: Boolean,
      default: false,
      index: true,
    },
    lockReason: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent mongoose model overwrite in dev reload, while refreshing if schema changed
if (
  mongoose.models.Church &&
  (!mongoose.models.Church.schema.path("currentService.stages") ||
    !mongoose.models.Church.schema.path("isHidden") ||
    !mongoose.models.Church.schema.path("isVerified") ||
    !mongoose.models.Church.schema.path("isReferenceListing") ||
    !mongoose.models.Church.schema.path("currentService.liveStartedAt"))
) {
  delete mongoose.models.Church;
}

export const Church: Model<IChurch> =
  mongoose.models.Church || mongoose.model<IChurch>("Church", ChurchSchema);

export default Church;
