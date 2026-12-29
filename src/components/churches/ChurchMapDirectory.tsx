"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Navigation,
  Search,
  Radio,
  ExternalLink,
  Clock,
  Map as MapIcon,
  LayoutGrid,
  Compass,
  X,
} from "lucide-react";
import { getChurchAvatar } from "@/lib/churchAvatar";
import { getChurchGoogleMapsUrl } from "@/lib/mapUtils";
import {
  VIETNAM_PROVINCES,
  VietnamRegion,
  detectChurchProvince,
  findNearestProvince,
  formatDistanceKm,
  haversineDistanceKm,
} from "@/lib/vietnamProvinces";
import { ChurchFollowButton } from "@/components/common/ChurchFollowButton";

export interface DirectoryChurch {
  _id: string;
  name: string;
  slug: string;
  denomination?: string;
  address?: string;
  liveSchedule?: string;
  profileConfig?: {
    coverImageUrl?: string;
    avatarUrl?: string;
    leadPastor?: string;
    googleMapUrl?: string;
    slogan?: string;
  };
  currentService?: {
    title?: string;
    isLive?: boolean;
    viewersCount?: number;
  };
  isVerified?: boolean;
  isReferenceListing?: boolean;
}

interface EnrichedChurch extends DirectoryChurch {
  provinceName: string;
  provinceCode: string;
  region: VietnamRegion;
  lat: number;
  lng: number;
  distanceKm: number | null;
}

const REGIONS: ("Tất cả" | VietnamRegion)[] = [
  "Tất cả",
  "Miền Bắc",
  "Miền Trung",
  "Tây Nguyên",
  "Miền Nam",
];

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Bản đồ tương tác OpenStreetMap (Leaflet) + Bộ lọc 63 Tỉnh/Thành phố + Tìm Hội Thánh Gần Tôi (GPS)
 */
export const ChurchMapDirectory: React.FC<{ churches: DirectoryChurch[] }> = ({
  churches,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<"Tất cả" | VietnamRegion>("Tất cả");
  const [selectedProvinceCode, setSelectedProvinceCode] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<"map" | "grid">("map");
  const [selectedChurchSlug, setSelectedChurchSlug] = useState<string | null>(null);

  // GPS Nearby state
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [userProvinceLabel, setUserProvinceLabel] = useState<string>("");
  const [isLocating, setIsLocating] = useState(false);
  const [geoError, setGeoError] = useState("");

  // Leaflet refs
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);
  const [leafletReady, setLeafletReady] = useState(false);

  // Enrich each church with detected province & jittered coordinates so churches in the same city don't overlap on the map
  const enrichedChurches = useMemo<EnrichedChurch[]>(() => {
    const cityCounters = new Map<string, number>();

    return churches.map((c) => {
      const detected =
        detectChurchProvince(c.address, c.name) ||
        VIETNAM_PROVINCES.find((p) => p.code === "HCM")!;
      const idx = cityCounters.get(detected.code) || 0;
      cityCounters.set(detected.code, idx + 1);

      // Gentle deterministic spiral offset (~1.5km) for multiple churches in same province
      const angle = idx * 2.39996;
      const radius = idx === 0 ? 0 : 0.014 * Math.sqrt(idx);
      const lat = detected.lat + Math.sin(angle) * radius;
      const lng = detected.lng + Math.cos(angle) * radius;

      const distanceKm = userCoords
        ? haversineDistanceKm(userCoords.lat, userCoords.lng, lat, lng)
        : null;

      return {
        ...c,
        provinceName: detected.name,
        provinceCode: detected.code,
        region: detected.region,
        lat,
        lng,
        distanceKm,
      };
    });
  }, [churches, userCoords]);

  // Count churches per province for dropdown labels
  const provinceCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of enrichedChurches) {
      map.set(c.provinceCode, (map.get(c.provinceCode) || 0) + 1);
    }
    return map;
  }, [enrichedChurches]);

  // Provinces sorted: those with churches first, then alphabetical
  const sortedProvinces = useMemo(() => {
    return [...VIETNAM_PROVINCES]
      .filter((p) => selectedRegion === "Tất cả" || p.region === selectedRegion)
      .sort((a, b) => {
        const ca = provinceCounts.get(a.code) || 0;
        const cb = provinceCounts.get(b.code) || 0;
        if (cb !== ca) return cb - ca;
        return a.name.localeCompare(b.name, "vi");
      });
  }, [provinceCounts, selectedRegion]);

  // Filtered + distance-sorted churches
  const filteredChurches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = enrichedChurches.filter((c) => {
      if (selectedRegion !== "Tất cả" && c.region !== selectedRegion) return false;
      if (selectedProvinceCode !== "ALL" && c.provinceCode !== selectedProvinceCode) return false;
      if (q) {
        const match =
          c.name.toLowerCase().includes(q) ||
          (c.address || "").toLowerCase().includes(q) ||
          c.provinceName.toLowerCase().includes(q) ||
          (c.denomination || "").toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });

    if (userCoords) {
      return [...list].sort((a, b) => (a.distanceKm ?? 99999) - (b.distanceKm ?? 99999));
    }
    // Live churches first
    return [...list].sort(
      (a, b) => Number(Boolean(b.currentService?.isLive)) - Number(Boolean(a.currentService?.isLive))
    );
  }, [enrichedChurches, selectedRegion, selectedProvinceCode, searchQuery, userCoords]);

  // Request user's GPS location
  const handleFindNearby = () => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setGeoError("Trình duyệt của bạn không hỗ trợ định vị GPS.");
      return;
    }

    setIsLocating(true);
    setGeoError("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(coords);
        const nearestProv = findNearestProvince(coords.lat, coords.lng);
        setUserProvinceLabel(nearestProv.name);
        setSelectedRegion("Tất cả");
        setSelectedProvinceCode("ALL");
        setIsLocating(false);

        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo([coords.lat, coords.lng], 10, { duration: 1.1 });
        }
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError("Bạn đã từ chối quyền vị trí. Vui lòng chọn Tỉnh/Thành phố thủ công bên dưới.");
        } else {
          setGeoError("Không xác định được vị trí GPS lúc này. Bạn hãy chọn Tỉnh/Thành phố để tìm.");
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  // Initialize Leaflet map when in map view
  useEffect(() => {
    if (viewMode !== "map" || !mapContainerRef.current) return;
    let isCancelled = false;

    async function initMap() {
      // Inject Leaflet CSS once
      if (!document.getElementById("leaflet-css-link")) {
        const link = document.createElement("link");
        link.id = "leaflet-css-link";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }

      const L = (await import("leaflet")).default;
      if (isCancelled || !mapContainerRef.current) return;

      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: [15.9, 106.8],
          zoom: 6,
          scrollWheelZoom: true,
        });

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap",
          maxZoom: 18,
        }).addTo(map);

        markersLayerRef.current = L.layerGroup().addTo(map);
        mapInstanceRef.current = map;
        setLeafletReady(true);
      } else {
        mapInstanceRef.current.invalidateSize();
      }
    }

    initMap();

    return () => {
      isCancelled = true;
    };
  }, [viewMode]);

  // Clean up Leaflet instance on unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markersLayerRef.current = null;
      }
    };
  }, []);

  // Update markers whenever filteredChurches / userCoords / selectedChurchSlug change
  useEffect(() => {
    if (viewMode !== "map" || !mapInstanceRef.current || !markersLayerRef.current) return;

    let cancelled = false;
    import("leaflet").then((mod) => {
      if (cancelled || !markersLayerRef.current || !mapInstanceRef.current) return;
      const L = mod.default;
      const layer = markersLayerRef.current;
      layer.clearLayers();

      // User GPS marker
      if (userCoords) {
        const userIcon = L.divIcon({
          className: "",
          html: `<div style="width:16px;height:16px;border-radius:9999px;background:#2563eb;border:3px solid #ffffff;box-shadow:0 0 0 6px rgba(37,99,235,0.25);"></div>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        });
        L.marker([userCoords.lat, userCoords.lng], { icon: userIcon })
          .bindPopup(`<strong>Vị trí của bạn</strong><br/><span style="font-size:11px;color:#475569;">Khu vực ${escapeHtml(userProvinceLabel)}</span>`)
          .addTo(layer);
      }

      const bounds: [number, number][] = [];

      filteredChurches.forEach((c) => {
        const isLive = Boolean(c.currentService?.isLive);
        const isSelected = selectedChurchSlug === c.slug;
        const bg = isLive ? "#dc2626" : isSelected ? "#9a7436" : "#c5a059";
        const size = isSelected ? 34 : 28;

        const icon = L.divIcon({
          className: "",
          html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};border:2.5px solid #ffffff;box-shadow:0 3px 10px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;color:${isLive ? "#ffffff" : "#1c1917"};font-weight:700;font-size:13px;">✝</div>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        });

        const mapsHref = getChurchGoogleMapsUrl(
          c.address || c.provinceName,
          c.name,
          c.profileConfig?.googleMapUrl
        );

        const popupHtml = `
          <div style="min-width:190px;font-family:system-ui,sans-serif;line-height:1.45;">
            <div style="font-weight:700;font-size:13px;color:#0f172a;margin-bottom:2px;">${escapeHtml(c.name)}</div>
            <div style="font-size:11px;color:#8a6421;margin-bottom:4px;">${escapeHtml(c.provinceName)}${c.distanceKm !== null ? ` • ~${escapeHtml(formatDistanceKm(c.distanceKm))}` : ""}</div>
            <div style="font-size:11px;color:#475569;margin-bottom:8px;">${escapeHtml(c.address || c.provinceName)}</div>
            <div style="display:flex;gap:6px;">
              <a href="/${encodeURIComponent(c.slug)}?view=${isLive ? "sanctuary" : "wall"}" style="flex:1;text-align:center;background:#c5a059;color:#1c1917;font-weight:700;font-size:11px;padding:5px 8px;border-radius:6px;text-decoration:none;">${isLive ? "Xem Live" : "Vào Tường"}</a>
              <a href="${escapeHtml(mapsHref)}" target="_blank" rel="noopener noreferrer" style="text-align:center;background:#f1f5f9;color:#0f172a;font-weight:600;font-size:11px;padding:5px 8px;border-radius:6px;text-decoration:none;border:1px solid #cbd5e1;">Chỉ đường</a>
            </div>
          </div>
        `;

        const marker = L.marker([c.lat, c.lng], { icon })
          .bindPopup(popupHtml)
          .on("click", () => setSelectedChurchSlug(c.slug))
          .addTo(layer);

        if (isSelected) {
          marker.openPopup();
        }
        bounds.push([c.lat, c.lng]);
      });

      if (bounds.length === 1) {
        mapInstanceRef.current.setView(bounds[0], 11);
      } else if (bounds.length > 1 && !selectedChurchSlug && !userCoords) {
        mapInstanceRef.current.fitBounds(bounds, { padding: [36, 36], maxZoom: 11 });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [filteredChurches, userCoords, userProvinceLabel, selectedChurchSlug, viewMode, leafletReady]);

  const focusChurchOnMap = (c: EnrichedChurch) => {
    setSelectedChurchSlug(c.slug);
    if (viewMode === "map" && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([c.lat, c.lng], 12, { duration: 0.9 });
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Top Search, GPS Nearby & Province Filter Card */}
      <div className="bg-sanctuary-950 border border-white/[0.08] rounded-2xl p-4 sm:p-5 shadow-md space-y-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gold-400/15 border border-gold-400/40 flex items-center justify-center text-gold-400 shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-base sm:text-lg font-bold text-sanctuary-100">
                Điểm Nhóm & Bản Đồ Hội Thánh Gần Bạn
              </h2>
              <p className="text-xs text-sanctuary-400">
                Tìm nơi thờ phượng Chúa Nhật theo 63 Tỉnh/Thành phố hoặc vị trí GPS hiện tại ({filteredChurches.length} Hội Thánh)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleFindNearby}
              disabled={isLocating}
              className="px-3.5 py-2 rounded-xl bg-gold-400 hover:bg-gold-500 text-stone-950 font-serif font-bold text-xs inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              <Navigation className={`w-3.5 h-3.5 ${isLocating ? "animate-spin" : ""}`} />
              <span>{isLocating ? "Đang định vị..." : "Tìm Hội Thánh Gần Tôi"}</span>
            </button>

            <div className="inline-flex items-center bg-sanctuary-850 border border-white/[0.08] rounded-xl p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewMode("map")}
                className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 font-medium cursor-pointer transition-colors ${
                  viewMode === "map"
                    ? "bg-gold-400 text-stone-950 font-bold"
                    : "text-sanctuary-300 hover:text-sanctuary-100"
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Bản Đồ</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 font-medium cursor-pointer transition-colors ${
                  viewMode === "grid"
                    ? "bg-gold-400 text-stone-950 font-bold"
                    : "text-sanctuary-300 hover:text-sanctuary-100"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Lưới</span>
              </button>
            </div>
          </div>
        </div>

        {/* GPS Status Banner */}
        {userCoords && (
          <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-400 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 shrink-0" />
              <span>
                Đang sắp xếp theo khoảng cách gần khu vực <strong>{userProvinceLabel}</strong> nhất.
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                setUserCoords(null);
                setUserProvinceLabel("");
              }}
              className="p-0.5 hover:opacity-75 cursor-pointer"
              title="Tắt định vị"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {geoError && (
          <div className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-400">
            {geoError}
          </div>
        )}

        {/* Filter Row: Region Pills + Search + 63 Province Select */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {REGIONS.map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => {
                  setSelectedRegion(reg);
                  setSelectedProvinceCode("ALL");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedRegion === reg
                    ? "bg-gold-400 text-stone-950 font-serif font-bold"
                    : "bg-sanctuary-850 text-sanctuary-300 hover:text-sanctuary-100 border border-white/[0.06]"
                }`}
              >
                {reg}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-1">
            <select
              value={selectedProvinceCode}
              onChange={(e) => {
                setSelectedProvinceCode(e.target.value);
                setSelectedChurchSlug(null);
              }}
              className="bg-sanctuary-850 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-sanctuary-100 focus:outline-none focus:border-gold-400 max-w-[200px]"
            >
              <option value="ALL">Tất cả 63 Tỉnh / TP</option>
              {sortedProvinces.map((p) => {
                const cnt = provinceCounts.get(p.code) || 0;
                return (
                  <option key={p.code} value={p.code}>
                    {p.name} {cnt > 0 ? `(${cnt})` : ""}
                  </option>
                );
              })}
            </select>

            <div className="relative flex-1 min-w-[140px]">
              <Search className="w-3.5 h-3.5 text-sanctuary-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo tên, đường, quận..."
                className="w-full bg-sanctuary-850 border border-white/10 focus:border-gold-400 rounded-lg pl-8 pr-3 py-1.5 text-xs text-sanctuary-100 placeholder-sanctuary-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Split Map + Church List OR Full Grid */}
      {viewMode === "map" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Interactive Map Canvas */}
          <div className="lg:col-span-7 bg-sanctuary-950 border border-white/[0.08] rounded-2xl overflow-hidden shadow-md relative min-h-[380px] sm:min-h-[480px]">
            <div ref={mapContainerRef} className="w-full h-[380px] sm:h-[520px] z-0" />
            <div className="px-3.5 py-2 border-t border-white/[0.08] flex items-center justify-between text-[11px] text-sanctuary-400">
              <span>Bấm vào dấu ✝ trên bản đồ để xem nhanh & chỉ đường Google Maps</span>
              <span className="font-mono text-gold-400">{filteredChurches.length} điểm nhóm</span>
            </div>
          </div>

          {/* Scrollable Synchronized Church List */}
          <div className="lg:col-span-5 space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
            {filteredChurches.length === 0 ? (
              <div className="bg-sanctuary-950 border border-white/[0.08] rounded-2xl p-8 text-center space-y-2">
                <MapPin className="w-7 h-7 text-sanctuary-500 mx-auto" />
                <p className="font-serif text-sm font-bold text-sanctuary-200">
                  Chưa có Hội Thánh tại khu vực này
                </p>
                <p className="text-xs text-sanctuary-400">
                  Hãy chọn &ldquo;Tất cả 63 Tỉnh / TP&rdquo; hoặc đăng ký thêm Hội Thánh địa phương của bạn.
                </p>
              </div>
            ) : (
              filteredChurches.map((church) => {
                const isLive = Boolean(church.currentService?.isLive);
                const isSelected = selectedChurchSlug === church.slug;
                return (
                  <div
                    key={church._id}
                    onClick={() => focusChurchOnMap(church)}
                    className={`bg-sanctuary-950 border rounded-xl p-3.5 space-y-2.5 cursor-pointer transition-all shadow-sm ${
                      isSelected
                        ? "border-gold-400 ring-1 ring-gold-400/40"
                        : "border-white/[0.08] hover:border-gold-400/50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={getChurchAvatar(
                          church.name,
                          church.slug,
                          church.profileConfig?.avatarUrl
                        )}
                        alt={church.name}
                        className="w-11 h-11 rounded-full object-cover border border-gold-400/40 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[10px] font-semibold uppercase text-gold-400 truncate">
                            {church.provinceName} • {church.region}
                          </span>
                          {church.distanceKm !== null && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-mono text-[10px] font-bold shrink-0">
                              ~{formatDistanceKm(church.distanceKm)}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-serif text-sm font-bold text-sanctuary-100 truncate">
                            {church.name}
                          </h3>
                          {church.isVerified && (
                            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/35 shrink-0">
                              Đã xác minh
                            </span>
                          )}
                          {church.isReferenceListing && (
                            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/35 shrink-0">
                              Tham khảo
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-sanctuary-400 flex items-center gap-1 truncate mt-0.5">
                          <MapPin className="w-3 h-3 text-gold-400 shrink-0" />
                          <span className="truncate">{church.address || church.provinceName}</span>
                        </p>

                        <p className="text-[11px] text-sanctuary-400 flex items-center gap-1 truncate mt-0.5">
                          <Clock className="w-3 h-3 text-sanctuary-500 shrink-0" />
                          <span className="truncate">{church.liveSchedule || "Chúa Nhật, 09:00"}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 pt-2 border-t border-white/[0.06]">
                      <Link
                        href={`/${church.slug}?view=${isLive ? "sanctuary" : "wall"}`}
                        onClick={(e) => e.stopPropagation()}
                        className={`flex-1 py-1.5 px-2.5 rounded-lg text-center text-xs font-serif font-bold inline-flex items-center justify-center gap-1 transition-colors ${
                          isLive
                            ? "bg-red-600 hover:bg-red-500 text-white"
                            : "bg-gold-400 hover:bg-gold-500 text-stone-950"
                        }`}
                      >
                        <Radio className="w-3 h-3" />
                        <span>{isLive ? "Vào Live" : "Vào Trang"}</span>
                      </Link>

                      <ChurchFollowButton
                        churchSlug={church.slug}
                        churchName={church.name}
                        address={church.address}
                        liveSchedule={church.liveSchedule}
                        variant="compact"
                      />

                      <a
                        href={getChurchGoogleMapsUrl(
                          church.address || church.provinceName,
                          church.name,
                          church.profileConfig?.googleMapUrl
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1.5 rounded-lg bg-sanctuary-850 hover:bg-sanctuary-800 border border-white/10 text-sanctuary-300 hover:text-gold-400"
                        title="Mở chỉ đường Google Maps"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* Grid Mode */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredChurches.map((church) => {
            const isLive = Boolean(church.currentService?.isLive);
            return (
              <div
                key={church._id}
                className="bg-sanctuary-950 border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-sm"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start gap-3">
                    <img
                      src={getChurchAvatar(church.name, church.slug, church.profileConfig?.avatarUrl)}
                      alt={church.name}
                      className="w-12 h-12 rounded-full object-cover border border-gold-400/50 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] text-gold-400 font-semibold uppercase truncate">
                          {church.provinceName}
                        </span>
                        {church.distanceKm !== null && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-mono text-[10px] font-bold">
                            ~{formatDistanceKm(church.distanceKm)}
                          </span>
                        )}
                      </div>
                      <h3 className="font-serif text-sm font-bold text-sanctuary-100 line-clamp-1">
                        {church.name}
                      </h3>
                      <p className="text-[11px] text-sanctuary-400 truncate">
                        {church.denomination || "Hội Thánh Tin Lành"}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-sanctuary-300 flex items-start gap-1.5 line-clamp-2">
                    <MapPin className="w-3.5 h-3.5 text-gold-400 shrink-0 mt-0.5" />
                    <span>{church.address || church.provinceName}</span>
                  </p>

                  <p className="text-[11px] text-sanctuary-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-sanctuary-500 shrink-0" />
                    <span className="truncate">{church.liveSchedule || "Chúa Nhật, 09:00"}</span>
                  </p>
                </div>

                <div className="flex items-center gap-1.5 pt-2.5 border-t border-white/[0.06]">
                  <Link
                    href={`/${church.slug}?view=${isLive ? "sanctuary" : "wall"}`}
                    className={`flex-1 py-2 px-3 rounded-lg text-center text-xs font-serif font-bold inline-flex items-center justify-center gap-1.5 ${
                      isLive
                        ? "bg-red-600 hover:bg-red-500 text-white"
                        : "bg-gold-400 hover:bg-gold-500 text-stone-950"
                    }`}
                  >
                    <Radio className="w-3.5 h-3.5" />
                    <span>{isLive ? "Xem Trực Tiếp" : "Vào Hội Thánh"}</span>
                  </Link>

                  <ChurchFollowButton
                    churchSlug={church.slug}
                    churchName={church.name}
                    address={church.address}
                    liveSchedule={church.liveSchedule}
                    variant="compact"
                  />

                  <a
                    href={getChurchGoogleMapsUrl(
                      church.address || church.provinceName,
                      church.name,
                      church.profileConfig?.googleMapUrl
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-sanctuary-850 hover:bg-sanctuary-800 border border-white/10 text-sanctuary-300 hover:text-gold-400"
                    title="Chỉ đường trên Google Maps"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ChurchMapDirectory;
