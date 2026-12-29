import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Hội Thánh Tin Lành Việt Nam — Thờ Phượng Trực Tuyến & Cổng Kết Nối Mục Vụ";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "linear-gradient(135deg, #0c0e13 0%, #151923 55%, #1d1a14 100%)",
          color: "#f5f5f4",
          fontFamily: "Georgia, serif",
          position: "relative",
        }}
      >
        {/* Subtle Gold Frame */}
        <div
          style={{
            position: "absolute",
            inset: 28,
            border: "2px solid rgba(197, 160, 89, 0.35)",
            borderRadius: 24,
            display: "flex",
          }}
        />

        {/* Top Badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: 1,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: 16,
                background: "rgba(197, 160, 89, 0.16)",
                border: "2px solid #c5a059",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 32,
                color: "#e2c27d",
              }}
            >
              ✝
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: 18,
                  letterSpacing: 3,
                  textTransform: "uppercase",
                  color: "#c5a059",
                  fontFamily: "sans-serif",
                  fontWeight: 700,
                }}
              >
                Cổng Thờ Phượng Trực Tuyến
              </span>
              <span
                style={{
                  fontSize: 16,
                  color: "#a8a29e",
                  fontFamily: "sans-serif",
                  marginTop: 2,
                }}
              >
                hoithanhvn.com
              </span>
            </div>
          </div>

          <div
            style={{
              padding: "10px 22px",
              borderRadius: 999,
              background: "rgba(197, 160, 89, 0.14)",
              border: "1px solid rgba(197, 160, 89, 0.45)",
              color: "#e2c27d",
              fontSize: 18,
              fontFamily: "sans-serif",
              fontWeight: 600,
              display: "flex",
            }}
          >
            63 Tỉnh Thành • Miễn Phí
          </div>
        </div>

        {/* Main Title */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            zIndex: 1,
            maxWidth: 980,
          }}
        >
          <div
            style={{
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.15,
              color: "#ffffff",
            }}
          >
            Hội Thánh VN — Kết Nối Tin Lành
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.45,
              color: "#d6d3d1",
              fontFamily: "sans-serif",
            }}
          >
            Thờ Phượng Chúa Nhật Trực Tuyến • Video Bài Giảng • Kinh Thánh 1 Năm •
            Thánh Ca & Hợp Âm • Bản Đồ Hội Thánh Gần Bạn
          </div>
        </div>

        {/* Bottom Feature Pills */}
        <div
          style={{
            display: "flex",
            gap: 16,
            zIndex: 1,
            fontFamily: "sans-serif",
          }}
        >
          {[
            "Trực Tiếp Chúa Nhật",
            "Kinh Thánh 66 Sách",
            "Thánh Ca & Hợp Âm",
            "Bản Đồ Điểm Nhóm",
          ].map((label) => (
            <div
              key={label}
              style={{
                padding: "10px 20px",
                borderRadius: 12,
                background: "rgba(255, 255, 255, 0.06)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
                color: "#f5f5f4",
                fontSize: 18,
                fontWeight: 500,
                display: "flex",
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
