import mongoose, { Schema, Document, Model } from "mongoose";

export interface IHymnStanza {
  id: string;
  label: string;
  lines: string[];
  chordsLines?: string[];
}

export type HymnCategory =
  | "traditional"
  | "contemporary"
  | "communion"
  | "praise"
  | "christmas";

export interface IHymn extends Document {
  slug: string;
  number?: number | null;
  title: string;
  originalTitle?: string;
  author: string;
  category: HymnCategory;
  categoryName: string;
  defaultKey: string;
  tempo: string;
  timeSignature: string;
  theme: string;
  stanzas: IHymnStanza[];
  isPublished: boolean;
  submittedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const HymnStanzaSchema = new Schema<IHymnStanza>(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    lines: { type: [String], default: [] },
    chordsLines: { type: [String], default: undefined },
  },
  { _id: false }
);

const HymnSchema = new Schema<IHymn>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    number: {
      type: Number,
      default: null,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    originalTitle: {
      type: String,
      default: "",
      trim: true,
    },
    author: {
      type: String,
      default: "Thánh Ca Tin Lành Việt Nam",
      trim: true,
    },
    category: {
      type: String,
      enum: ["traditional", "contemporary", "communion", "praise", "christmas"],
      default: "traditional",
    },
    categoryName: {
      type: String,
      default: "Thánh Ca Truyền Thống",
    },
    defaultKey: {
      type: String,
      default: "C",
      trim: true,
    },
    tempo: {
      type: String,
      default: "Vừa phải (84 bpm)",
      trim: true,
    },
    timeSignature: {
      type: String,
      default: "4/4",
      trim: true,
    },
    theme: {
      type: String,
      default: "Thờ Phượng & Tôn Vinh",
      trim: true,
    },
    stanzas: {
      type: [HymnStanzaSchema],
      default: [],
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
    submittedBy: {
      type: String,
      default: "Ban Quản Trị",
    },
  },
  {
    timestamps: true,
  }
);

export const Hymn: Model<IHymn> =
  mongoose.models.Hymn || mongoose.model<IHymn>("Hymn", HymnSchema);
