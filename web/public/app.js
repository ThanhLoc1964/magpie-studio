const THEME_VISUALS = {
  "warm-folk": {
    bg: "#FCE2B2",
    ink: "#2C1E14",
    accent: "#E86A33",
    pillBg: "#2C1E14",
    pillInk: "#FFF8EA",
    subBg: "rgba(44, 30, 20, 0.88)",
    subInk: "#FFFFFF",
    pattern: "radial-gradient(circle at 80% 20%, #FFB84D 0%, transparent 55%)",
  },
  "night-mystery": {
    bg: "#161B3B",
    ink: "#F8F6F0",
    accent: "#FFD166",
    pillBg: "rgba(255, 209, 102, 0.2)",
    pillInk: "#FFE7A8",
    subBg: "rgba(10, 12, 26, 0.86)",
    subInk: "#FFFFFF",
    pattern: "radial-gradient(circle at 22% 24%, rgba(255,209,102,0.28) 0%, transparent 45%)",
  },
  "sunburst-amber": {
    bg: "#FFC14F",
    ink: "#261910",
    accent: "#D94826",
    pillBg: "#231A12",
    pillInk: "#FFFFFF",
    subBg: "rgba(35, 26, 18, 0.9)",
    subInk: "#FFFFFF",
    pattern: "repeating-conic-gradient(from 0deg at 50% 60%, rgba(255,255,255,0.18) 0 15deg, transparent 15deg 30deg)",
  },
  "forest-highland": {
    bg: "#CCEBC6",
    ink: "#1E2B1E",
    accent: "#2F5B37",
    pillBg: "#1A291C",
    pillInk: "#FFFFFF",
    subBg: "rgba(24, 38, 26, 0.88)",
    subInk: "#FFFFFF",
    pattern: "radial-gradient(circle at 50% 100%, #588B5D 0%, transparent 55%)",
  },
  "royal-finale": {
    bg: "#6D28D9",
    ink: "#FFFFFF",
    accent: "#FBBF24",
    pillBg: "#1D1030",
    pillInk: "#FFFFFF",
    subBg: "rgba(26, 14, 44, 0.88)",
    subInk: "#FFFFFF",
    pattern: "radial-gradient(circle at 75% 25%, rgba(251,191,36,0.3) 0%, transparent 50%)",
  },
  "paper-editorial": {
    bg: "#FAF3E4",
    ink: "#2A241E",
    accent: "#C84B31",
    pillBg: "#2A241E",
    pillInk: "#FAF3E4",
    subBg: "rgba(42, 36, 30, 0.9)",
    subInk: "#FFFFFF",
    pattern: "linear-gradient(rgba(42,36,30,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(42,36,30,0.08) 1px, transparent 1px)",
    bgSize: "18px 18px",
  },
  "ocean-breeze": {
    bg: "#BEEBF9",
    ink: "#13293D",
    accent: "#F26419",
    pillBg: "#13293D",
    pillInk: "#FFFFFF",
    subBg: "rgba(19, 41, 61, 0.88)",
    subInk: "#FFFFFF",
    pattern: "radial-gradient(circle at 20% 80%, #3898B8 0%, transparent 52%)",
  },
  "heat-coral": {
    bg: "#FFCA99",
    ink: "#3B1712",
    accent: "#D62828",
    pillBg: "#3B1712",
    pillInk: "#FFFFFF",
    subBg: "rgba(59, 23, 18, 0.88)",
    subInk: "#FFFFFF",
    pattern: "radial-gradient(circle at 80% 80%, rgba(214,40,40,0.28) 0%, transparent 55%)",
  },
  "tech-mint": {
    bg: "#D9F5EC",
    ink: "#142622",
    accent: "#0D9488",
    pillBg: "#142622",
    pillInk: "#FFFFFF",
    subBg: "rgba(20, 38, 34, 0.9)",
    subInk: "#FFFFFF",
    pattern: "linear-gradient(rgba(13,148,136,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(13,148,136,0.12) 1px, transparent 1px)",
    bgSize: "18px 18px",
  },
  "cyber-navy": {
    bg: "#0D1836",
    ink: "#F8FAFC",
    accent: "#22D3EE",
    pillBg: "rgba(34, 211, 238, 0.16)",
    pillInk: "#67E8F9",
    subBg: "rgba(8, 13, 27, 0.92)",
    subInk: "#F8FAFC",
    pattern: "linear-gradient(rgba(34,211,238,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.14) 1px, transparent 1px)",
    bgSize: "18px 18px",
  },
  "cyber-alert": {
    bg: "#260E1A",
    ink: "#FFF1F2",
    accent: "#FB7185",
    pillBg: "rgba(251, 113, 133, 0.2)",
    pillInk: "#FDA4AF",
    subBg: "rgba(22, 8, 14, 0.92)",
    subInk: "#FFF1F2",
    pattern: "linear-gradient(rgba(251,113,133,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(251,113,133,0.16) 1px, transparent 1px)",
    bgSize: "18px 18px",
  },
  "lab-blueprint": {
    bg: "#EEF4FC",
    ink: "#0F172A",
    accent: "#2563EB",
    pillBg: "#0F172A",
    pillInk: "#F8FAFC",
    subBg: "rgba(15, 23, 42, 0.92)",
    subInk: "#FFFFFF",
    pattern: "linear-gradient(rgba(37,99,235,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.12) 1px, transparent 1px)",
    bgSize: "18px 18px",
  },
};

const FONT_PREVIEW_STACK = {
  "folk-rounded": '"Be Vietnam Pro", sans-serif',
  "editorial-serif": '"Playfair Display", "Lora", Georgia, serif',
  "tech-mono": '"Be Vietnam Pro", sans-serif',
  "bold-poster": '"Oswald", "Be Vietnam Pro", sans-serif',
  "modern-clean": '"Be Vietnam Pro", sans-serif',
};

const VOICE_PROFILES = {
  "Hải Đăng": "Nam · Kể chuyện ấm áp",
  "Ngọc Huyền": "Nữ · Trong trẻo, rõ nét",
  "Mai Anh": "Nữ · Tự nhiên, gần gũi",
  "Thùy Dung": "Nữ · Truyền cảm, nhẹ nhàng",
  "Trúc Ly": "Nữ · Năng động, quảng cáo",
  "Thiện Minh": "Nam · Rõ ràng, công nghệ",
  "Thiền Tâm Đức": "Nam · Trầm tĩnh, triết lý",
  "Quang Sơn": "Nam · Mạnh mẽ, tài liệu",
  "Ngọc Trân": "Nữ · Dịu dàng, tâm sự",
  "Adam bựa": "Nam · Hài hước, giải trí",
};

const state = {
  status: null,
  workspace: null,
  options: { voices: [], cachedVoiceDemos: [], themes: [], fontPresets: [], bgmPresets: [], aspects: [] },
  styles: [],
  contentTemplates: [],
  videos: [],
  images: [],
  slides: [],
  jobs: [],
  activeTab: "studio", // "studio" | "videos" | "styles" | "templates"
  activeMedium: "video", // "video" | "image" | "slide"
  activeStagePane: "preview", // "preview" | "activity"
  libraryFilter: "all", // "all" | "video" | "image" | "slide"
  activeVideoTab: "player", // "player" | "sheet" | "media" | "storyboard"
  activeStyleMode: "prompt", // "prompt" | "url" | "file"
  isApplyingRoute: false,
  selectedImageId: null,
  imageCreationMode: "auto", // "auto" | "poster" | "ai-art"
  selectedPosterStyle: "auto",
  posterAttachedAssets: [],
  selectedImageStyle: "cinematic",
  activeSlideSlug: null,
  activeSlideDeck: null,
  activeSlideIndex: 0,
  selectedStyleId: "warm-folk-2d",
  selectedTemplateId: "",
  selectedVideoSlug: null,
  activeJobId: null,
  drawerJobId: null,
  activeEventSource: null,
  drawerEventSource: null,
  audioPlayer: new Audio(),
  playingAudioKey: null, // e.g. "voice:Hải Đăng" or "bgm:lofi-warm"
  loadingAudioKey: null,
  selectedStyleVideoFile: null,
  drawerTab: "trace",
  selectedVideoMode: "2d-svg",
  attachedMedia: [],
  attachedDocs: { video: [], image: [], slide: [] },
  mediaSettings: null,
  currentVideoStoryboard: null,
  uploadTargetSceneId: null,
  stockTargetSceneId: null,
  agentUrl: "",
  agentToken: "",
  agentInfo: null,
  agentConnected: false,
  agentUpdate: null,
  agentUpdating: false,
};

// ============================================================================
// LOCAL AGENT BRIDGE (VERCEL WEB UI <-> USER'S LOCAL PC)
// ============================================================================

const IS_LOCAL_HOST =
  window.location.hostname === "127.0.0.1" ||
  window.location.hostname === "localhost";

function initAgentConfigFromStorageAndUrl() {
  const params = new URLSearchParams(window.location.search);
  const qAgent = params.get("agent");
  const qToken = params.get("token");
  if (qAgent) {
    localStorage.setItem("lcc-agent-url", qAgent.trim().replace(/\/+$/, ""));
  }
  if (qToken) {
    localStorage.setItem("lcc-agent-token", qToken.trim());
  }
  // Scrub pairing token from URL bar immediately while keeping the current page slug & filters
  if (qAgent || qToken) {
    params.delete("agent");
    params.delete("token");
    const rest = params.toString();
    const cleaned = `${window.location.pathname}${rest ? `?${rest}` : ""}`;
    window.history.replaceState({}, "", cleaned);
  }

  const savedUrl = (localStorage.getItem("lcc-agent-url") || "").trim().replace(/\/+$/, "");
  const savedToken = (localStorage.getItem("lcc-agent-token") || "").trim();

  if (IS_LOCAL_HOST) {
    state.agentUrl = savedUrl && savedUrl !== window.location.origin ? savedUrl : "";
  } else {
    state.agentUrl = savedUrl || "http://127.0.0.1:4400";
  }
  state.agentToken = savedToken;
}

initAgentConfigFromStorageAndUrl();

function isUsingRemoteAgent() {
  return Boolean(state.agentUrl);
}

function agentUrl(relPath) {
  if (!relPath) return relPath;
  if (/^https?:\/\//i.test(relPath)) return relPath;
  const clean = relPath.startsWith("/") ? relPath : `/${relPath}`;
  return state.agentUrl ? `${state.agentUrl}${clean}` : clean;
}

function agentMediaUrl(relPath) {
  if (!relPath) return relPath;
  const full = agentUrl(relPath);
  if (!state.agentUrl || !state.agentToken) return full;
  if (/[?&]token=/i.test(full)) return full;
  const sep = full.includes("?") ? "&" : "?";
  return `${full}${sep}token=${encodeURIComponent(state.agentToken)}`;
}

function agentHeaders(extra = {}) {
  const h = { ...extra };
  if (state.agentToken && isUsingRemoteAgent()) {
    h["X-Agent-Token"] = state.agentToken;
  }
  return h;
}

const VIDEO_MODE_META = {
  "2d-svg": {
    short: "2D",
    label: "Hoạt hình 2D",
    desc: "Hoạt hình 2D phẳng bằng React + SVG nét đậm ấm áp, miễn phí 100%, dễ sửa từng câu chữ.",
    defaultStyle: "warm-folk-2d",
  },
  "ai-storybook": {
    short: "Tranh AI",
    label: "Tranh AI kể chuyện",
    desc: "AI tự vẽ toàn bộ tranh sắc nét 0đ (FLUX.1-schnell / Z-Image-Turbo / SD3.5 / Pollinations — không cần API key) + chuyển động máy quay Ken Burns & hạt sáng.",
    defaultStyle: "ai-storybook-cinematic",
  },
  "3d-motion": {
    short: "3D",
    label: "Đồ họa 3D Three.js",
    desc: "10 sân khấu 3D WebGL dựng sẵn + hạt ánh sáng 3D (biểu đồ cột, địa cầu, ma trận AI, lộ trình 3D, radar quét, DNA) — miễn phí 100%.",
    defaultStyle: "3d-motion-studio",
  },
  "broll-footage": {
    short: "B-Roll",
    label: "Ghép Clip B-Roll / Quay MH",
    desc: "Tự tìm clip/ảnh thực tế miễn phí 0đ (Wikimedia Video, NASA, Openverse) hoặc dùng clip quay màn hình từ máy bạn kèm khung ĐT/trình duyệt & phụ đề.",
    defaultStyle: "broll-faceless-doc",
  },
  "25d-lottie": {
    short: "2.5D",
    label: "2.5D CSS 3D & Lottie",
    desc: "Thẻ lật 3D 180° có vệt sáng kính, thẻ nghiêng trục Z, Parallax đa lớp + 8 hoạt ảnh Lottie dựng sẵn — miễn phí 100%, render siêu nhanh.",
    defaultStyle: "motion-25d-kinetic",
  },
};

const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function toast(msg, type = "info") {
  const stack = $("toast-stack");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 220);
  }, 3400);
}

async function api(url, opts = {}) {
  const fullUrl = agentUrl(url);
  let res;
  try {
    res = await fetch(fullUrl, {
      ...opts,
      headers: agentHeaders({ "Content-Type": "application/json", ...(opts.headers || {}) }),
    });
  } catch {
    updateAgentBridgeBadge("err", "Chưa bật Local Agent");
    if (!IS_LOCAL_HOST) {
      openAgentConnectModal(
        state.agentToken
          ? "Chưa thấy Local Agent đang chạy. Hãy nhấn đúp biểu tượng Lộc Chôm Chỉa Studio (hoặc start-agent.bat) trên máy bạn."
          : "Chào mừng đến Lộc Chôm Chỉa Studio! Làm theo bước Cài 1 lệnh bên dưới (chỉ 1 lần) để tự động kết nối máy bạn."
      );
    }
    throw new Error("Chưa kết nối được tới Local Agent trên máy bạn (127.0.0.1:4400).");
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && data.code === "AUTH_REQUIRED") {
    updateAgentBridgeBadge("warn", "Cần Mã ghép nối (Token)");
    openAgentConnectModal("Đã tìm thấy Local Agent! Hãy dán Mã ghép nối (Agent Token) để kết nối an toàn.");
    throw new Error(data.error || "Cần nhập Mã ghép nối Local Agent.");
  }
  if (!res.ok) throw new Error(data.error || `Yêu cầu thất bại (${res.status})`);
  return data;
}

function statusBadgeMeta(status, queuePosition) {
  if (status === "queued") {
    return {
      cls: "badge-queued",
      text: queuePosition ? `Chờ #${queuePosition}` : "Đang chờ",
    };
  }
  if (status === "running") return { cls: "badge-running", text: "Đang chạy" };
  if (status === "done") return { cls: "badge-done", text: "Hoàn tất" };
  if (status === "cancelled") return { cls: "badge-neutral", text: "Đã hủy" };
  if (status === "error") return { cls: "badge-error", text: "Lỗi" };
  return { cls: "badge-neutral", text: "Sẵn sàng" };
}

function isJobLive(status) {
  return status === "running" || status === "queued";
}

function fmtTime(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
    });
  } catch {
    return iso;
  }
}

function getVisual(themeName) {
  return THEME_VISUALS[themeName] || THEME_VISUALS["warm-folk"];
}

function visualBgStyle(v) {
  return `background-color:${v.bg};background-image:${v.pattern || "none"};${
    v.bgSize ? `background-size:${v.bgSize};` : ""
  }`;
}

// ============================================================================
// 4-SKIN STUDIO APPEARANCE SWITCHER (darkroom | atelier | graphite | saville)
// ============================================================================

const STUDIO_SKINS = ["darkroom", "atelier", "graphite", "saville"];

function applyStudioSkin(rawSkin) {
  const skin = STUDIO_SKINS.includes(rawSkin) ? rawSkin : "darkroom";
  document.documentElement.setAttribute("data-studio-skin", skin);
  document.documentElement.setAttribute("data-theme", skin === "atelier" ? "light" : "dark");
  localStorage.setItem("lcc-studio-skin", skin);
  document.querySelectorAll("[data-skin]").forEach((btn) => {
    const on = btn.dataset.skin === skin;
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-checked", String(on));
  });
}

applyStudioSkin(localStorage.getItem("lcc-studio-skin") || "darkroom");

function setMobileNavOpen(open) {
  const sb = $("app-sidebar");
  const scrim = $("sidebar-scrim");
  const btn = $("btn-mobile-nav");
  sb?.classList.toggle("mobile-open", open);
  scrim?.classList.toggle("hidden", !open);
  btn?.setAttribute("aria-expanded", String(open));
}

// ============================================================================
// URL SLUG ROUTER (F5-SAFE + BACK/FORWARD HISTORY)
// ============================================================================

function safeDecodeSlug(str) {
  try {
    return decodeURIComponent(str);
  } catch {
    return str;
  }
}

function parseRouteFromLocation() {
  const cleanPath = (window.location.pathname || "/").replace(/\/+$/, "") || "/";
  const segments = cleanPath.split("/").filter(Boolean).map(safeDecodeSlug);
  const params = new URLSearchParams(window.location.search);
  const head = (segments[0] || "").toLowerCase();

  const route = {
    tab: "studio",
    medium: "video",
    stagePane: "preview",
    libraryFilter: "all",
    selectedVideoSlug: null,
    activeVideoTab: "player",
    selectedImageId: null,
    activeSlideSlug: null,
    activeStyleMode: "prompt",
  };

  if (["library", "videos", "thu-vien"].includes(head)) {
    route.tab = "videos";
    const sub = (segments[1] || "").toLowerCase();
    const filterParam = (params.get("type") || params.get("filter") || "").toLowerCase();
    if (["all", "video", "image", "slide"].includes(filterParam)) {
      route.libraryFilter = filterParam;
    }
    if (sub === "video" && segments[2]) {
      route.selectedVideoSlug = segments[2];
    } else if (["video", "image", "slide"].includes(sub) && !segments[2]) {
      route.libraryFilter = sub;
    } else if (segments[1] && sub !== "all") {
      route.selectedVideoSlug = segments[1];
    }
    const vtab = (params.get("tab") || params.get("vtab") || "").toLowerCase();
    if (["player", "sheet", "media", "storyboard"].includes(vtab)) {
      route.activeVideoTab = vtab;
    }
    return route;
  }

  if (["styles", "phong-cach"].includes(head)) {
    route.tab = "styles";
    const mode = (params.get("mode") || segments[1] || "").toLowerCase();
    if (["prompt", "url", "file"].includes(mode)) {
      route.activeStyleMode = mode;
    }
    return route;
  }

  if (["templates", "kich-ban"].includes(head)) {
    route.tab = "templates";
    return route;
  }

  // Default: Studio workbench (/studio/video, /studio/image[/id], /studio/slide[/slug], /studio/activity)
  route.tab = "studio";
  const sub = (segments[1] || "").toLowerCase();
  if (["activity", "tien-trinh"].includes(sub)) {
    route.medium = "video";
    route.stagePane = "activity";
  } else if (["video", "image", "slide"].includes(sub)) {
    route.medium = sub;
    if (sub === "image" && segments[2]) route.selectedImageId = segments[2];
    if (sub === "slide" && segments[2]) route.activeSlideSlug = segments[2];
  }
  const stageParam = (params.get("stage") || "").toLowerCase();
  if (stageParam === "activity") {
    route.stagePane = "activity";
  }
  return route;
}

function buildRouteUrl() {
  if (state.activeTab === "videos") {
    if (state.selectedVideoSlug) {
      const base = `/library/video/${encodeURIComponent(state.selectedVideoSlug)}`;
      const q =
        state.activeVideoTab && state.activeVideoTab !== "player"
          ? `?tab=${encodeURIComponent(state.activeVideoTab)}`
          : "";
      return `${base}${q}`;
    }
    const q =
      state.libraryFilter && state.libraryFilter !== "all"
        ? `?type=${encodeURIComponent(state.libraryFilter)}`
        : "";
    return `/library${q}`;
  }

  if (state.activeTab === "styles") {
    const q =
      state.activeStyleMode && state.activeStyleMode !== "prompt"
        ? `?mode=${encodeURIComponent(state.activeStyleMode)}`
        : "";
    return `/styles${q}`;
  }

  if (state.activeTab === "templates") {
    return "/templates";
  }

  // Studio workbench
  if (state.activeMedium === "image") {
    const base = state.selectedImageId
      ? `/studio/image/${encodeURIComponent(state.selectedImageId)}`
      : "/studio/image";
    return state.activeStagePane === "activity" ? `${base}?stage=activity` : base;
  }
  if (state.activeMedium === "slide") {
    const base = state.activeSlideSlug
      ? `/studio/slide/${encodeURIComponent(state.activeSlideSlug)}`
      : "/studio/slide";
    return state.activeStagePane === "activity" ? `${base}?stage=activity` : base;
  }
  return state.activeStagePane === "activity" ? "/studio/activity" : "/studio/video";
}

function updateDocumentTitle() {
  const brand = "Lộc Chôm Chỉa";
  if (state.activeTab === "videos") {
    if (state.selectedVideoSlug) {
      const found = state.videos.find((v) => v.slug === state.selectedVideoSlug);
      document.title = `${found?.title || state.selectedVideoSlug} · Thư viện · ${brand}`;
      return;
    }
    document.title = `Thư viện Tác phẩm · ${brand}`;
    return;
  }
  if (state.activeTab === "styles") {
    document.title = `Mẫu Phong Cách · ${brand}`;
    return;
  }
  if (state.activeTab === "templates") {
    document.title = `Mẫu Kịch Bản · ${brand}`;
    return;
  }
  if (state.activeStagePane === "activity") {
    document.title = `Tiến trình dựng · ${brand}`;
    return;
  }
  if (state.activeMedium === "image") {
    document.title = `Sân khấu Ảnh AI · ${brand}`;
    return;
  }
  if (state.activeMedium === "slide") {
    const deckTitle = state.activeSlideDeck?.title;
    document.title = deckTitle
      ? `${deckTitle} · Slide · ${brand}`
      : `Sân khấu Slide · ${brand}`;
    return;
  }
  document.title = `Sân khấu Video · ${brand}`;
}

function syncRouteUrl({ replace = false } = {}) {
  updateDocumentTitle();
  if (state.isApplyingRoute || !window.history) return;
  const nextUrl = buildRouteUrl();
  const currentUrl = `${window.location.pathname}${window.location.search}`;
  if (nextUrl === currentUrl) return;
  window.history[replace ? "replaceState" : "pushState"]({ route: nextUrl }, "", nextUrl);
}

function applyRouteFromLocation({ loadRemote = false, canonicalize = false } = {}) {
  const route = parseRouteFromLocation();
  state.isApplyingRoute = true;
  try {
    switchTab(route.tab, { syncUrl: false });

    if (route.tab === "studio") {
      if (route.medium === "image") {
        state.selectedImageId = route.selectedImageId || state.selectedImageId;
      } else if (route.medium === "slide") {
        state.activeSlideSlug = route.activeSlideSlug || null;
        if (!route.activeSlideSlug) state.activeSlideDeck = null;
      }
      switchMedium(route.medium, { syncUrl: false });
      if (route.stagePane === "activity") {
        switchStagePane("activity", { syncUrl: false });
      }
    } else if (route.tab === "videos") {
      setLibraryFilter(route.libraryFilter, { syncUrl: false, preserveInspector: Boolean(route.selectedVideoSlug) });
      state.selectedVideoSlug = route.selectedVideoSlug;
      switchVideoInspectorTab(route.activeVideoTab, { syncUrl: false });
    } else if (route.tab === "styles") {
      setStyleCreatorMode(route.activeStyleMode, { syncUrl: false });
    }
  } finally {
    state.isApplyingRoute = false;
  }

  if (loadRemote) {
    if (route.tab === "videos") {
      if (route.selectedVideoSlug) {
        loadVideoInspector(route.selectedVideoSlug, { syncUrl: false });
      } else {
        closeVideoInspector({ syncUrl: false });
      }
    } else if (route.tab === "studio" && route.medium === "slide") {
      if (route.activeSlideSlug) {
        loadSlideDeckOnStage(route.activeSlideSlug, { syncUrl: false });
      } else {
        state.activeSlideSlug = null;
        state.activeSlideDeck = null;
        renderSlideStudio();
      }
    } else if (route.tab === "studio" && route.medium === "image") {
      renderImageStudio();
    }
  }

  if (canonicalize) {
    syncRouteUrl({ replace: true });
  } else {
    updateDocumentTitle();
  }
}

window.addEventListener("popstate", () => {
  applyRouteFromLocation({ loadRemote: true, canonicalize: false });
});

// ============================================================================
// NAVIGATION, MEDIUM SWITCHER & BOOTSTRAP
// ============================================================================

function switchTab(tabName, { syncUrl = true, replace = false } = {}) {
  const validTabs = ["studio", "videos", "styles", "templates"];
  if (!validTabs.includes(tabName)) tabName = "studio";
  state.activeTab = tabName;
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
  document.querySelectorAll(".tab-view").forEach((sec) => {
    sec.classList.toggle("active", sec.id === `view-${tabName}`);
  });
  setMobileNavOpen(false);
  if (syncUrl) syncRouteUrl({ replace });
}

function switchStagePane(paneName, { syncUrl = true, replace = false } = {}) {
  const cleanPane = paneName === "activity" ? "activity" : "preview";
  state.activeStagePane = cleanPane;
  document.querySelectorAll("[data-stage]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.stage === cleanPane);
  });
  document.querySelectorAll(".stage-pane").forEach((p) => {
    p.classList.toggle("active", p.id === `stage-pane-${cleanPane}`);
  });
  if (syncUrl && state.activeTab === "studio") syncRouteUrl({ replace });
}

function switchMedium(medium, { syncUrl = true, replace = false } = {}) {
  if (!["video", "image", "slide"].includes(medium)) medium = "video";
  state.activeMedium = medium;
  document.querySelectorAll("[data-medium]").forEach((btn) => {
    const on = btn.dataset.medium === medium;
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-selected", String(on));
  });
  ["video", "image", "slide"].forEach((m) => {
    $(`stage-medium-${m}`)?.classList.toggle("active", m === medium);
    $(`insp-medium-${m}`)?.classList.toggle("active", m === medium);
    $(`dock-${m}`)?.classList.toggle("hidden", m !== medium);
  });

  const headingMap = {
    video: "Sân khấu Video",
    image: "Sân khấu Ảnh AI",
    slide: "Sân khấu Slide",
  };
  const h1 = $("workbench-heading");
  if (h1) h1.textContent = headingMap[medium] || "Sân khấu dựng";

  switchStagePane("preview", { syncUrl: false });
  if (medium === "video") renderLivePreviewMockup();
  else if (medium === "image") renderImageStudio();
  else if (medium === "slide") renderSlideStudio();
  if (syncUrl && state.activeTab === "studio") syncRouteUrl({ replace });
}

function setLibraryFilter(filter, { syncUrl = true, replace = true, preserveInspector = false } = {}) {
  const clean = ["all", "video", "image", "slide"].includes(filter) ? filter : "all";
  state.libraryFilter = clean;
  document.querySelectorAll("[data-lib-filter]").forEach((b) =>
    b.classList.toggle("active", b.dataset.libFilter === clean)
  );
  if (!preserveInspector && clean !== "all" && clean !== "video") {
    closeVideoInspector({ syncUrl: false });
  }
  renderVideosGrid();
  if (syncUrl && state.activeTab === "videos") syncRouteUrl({ replace });
}

function switchVideoInspectorTab(vtab, { syncUrl = true, replace = true } = {}) {
  const clean = ["player", "sheet", "media", "storyboard"].includes(vtab) ? vtab : "player";
  state.activeVideoTab = clean;
  document.querySelectorAll("[data-vtab]").forEach((b) =>
    b.classList.toggle("active", b.dataset.vtab === clean)
  );
  document.querySelectorAll(".vtab-pane").forEach((p) =>
    p.classList.toggle("active", p.id === `vtab-${clean}`)
  );
  if (syncUrl && state.activeTab === "videos" && state.selectedVideoSlug) {
    syncRouteUrl({ replace });
  }
}

function setStyleCreatorMode(mode, { syncUrl = true, replace = true } = {}) {
  const clean = ["prompt", "url", "file"].includes(mode) ? mode : "prompt";
  state.activeStyleMode = clean;
  document.querySelectorAll("[data-style-mode]").forEach((b) =>
    b.classList.toggle("active", b.dataset.styleMode === clean)
  );
  document.querySelectorAll(".style-mode-pane").forEach((p) =>
    p.classList.toggle("active", p.id === `style-mode-${clean}`)
  );
  const hint = $("style-creator-hint");
  if (hint && STYLE_MODE_HINTS[clean]) hint.innerHTML = STYLE_MODE_HINTS[clean];
  if (syncUrl && state.activeTab === "styles") syncRouteUrl({ replace });
}

async function bootstrap(refreshModels = false) {
  try {
    const data = await api(`/api/bootstrap${refreshModels ? "?refresh=1" : ""}`);
    state.agentConnected = true;
    const hostLabel = state.agentUrl
      ? state.agentUrl.replace(/^https?:\/\//i, "")
      : window.location.host || "127.0.0.1:4400";
    updateAgentBridgeBadge(
      "ok",
      IS_LOCAL_HOST ? `Cục bộ · ${hostLabel}` : `Đã nối PC · ${hostLabel}`
    );
    state.status = data.status;
    state.workspace = data.workspace;
    state.options = data.options;
    state.mediaSettings = data.mediaSettings || null;
    state.styles = data.styles || [];
    state.contentTemplates = data.contentTemplates || [];
    state.videos = data.videos || [];
    state.images = data.images || [];
    state.slides = data.slides || [];
    state.jobs = data.jobs || [];

    if (
      state.styles.length &&
      !state.styles.some((s) => s.id === state.selectedStyleId)
    ) {
      state.selectedStyleId = state.styles[0].id;
    }
    if (
      state.selectedImageId &&
      !state.images.some((im) => im.id === state.selectedImageId)
    ) {
      state.selectedImageId = state.images[0]?.id || null;
      if (state.activeTab === "studio" && state.activeMedium === "image") {
        syncRouteUrl({ replace: true });
      }
    } else if (!state.selectedImageId && state.images.length) {
      state.selectedImageId = state.images[0].id;
    }

    renderConnectionCard();
    renderSelectOptions();
    renderStudioStylePosters();
    renderStudioTemplateChips();
    renderRecentVideosStrip();
    renderLivePreviewMockup();
    renderImageStudio();
    renderSlideStudio();
    renderStylesGallery();
    renderTemplatesGallery();
    renderVideosGrid();
    renderJobsSummary();
    checkAgentUpdate(false);

    if (state.selectedVideoSlug) {
      if (state.videos.some((v) => v.slug === state.selectedVideoSlug)) {
        await loadVideoInspector(state.selectedVideoSlug, { syncUrl: false });
        switchVideoInspectorTab(state.activeVideoTab, { syncUrl: false });
      } else {
        closeVideoInspector({ syncUrl: true, replace: true });
      }
    }

    if (state.activeSlideSlug) {
      if (state.slides.some((sl) => sl.slug === state.activeSlideSlug)) {
        if (!state.activeSlideDeck || state.activeSlideDeck.slug !== state.activeSlideSlug) {
          await loadSlideDeckOnStage(state.activeSlideSlug, { syncUrl: false });
        }
      } else {
        state.activeSlideSlug = null;
        state.activeSlideDeck = null;
        renderSlideStudio();
        syncRouteUrl({ replace: true });
      }
    }

    updateDocumentTitle();
  } catch (err) {
    toast(err.message, "err");
  }
}

function renderConnectionCard() {
  const st = state.status;
  if (!st) return;

  const dot = $("ag-dot");
  const title = $("ag-status-title");
  const meta = $("ag-status-meta");

  if (st.agyInstalled || st.desktopApiAvailable) {
    dot.className = "status-dot ok";
    title.textContent = "Antigravity sẵn sàng";
    const modes = [];
    if (st.agyInstalled) modes.push("agy CLI");
    if (st.desktopApiAvailable) modes.push("Desktop API");
    meta.textContent = `${modes.join(" + ")} · ${st.models.length} model`;
  } else {
    dot.className = "status-dot err";
    title.textContent = "Chưa kết nối Antigravity";
    meta.textContent = "Cài `agy` CLI để chạy tự động";
  }

  const engineSel = $("studio-engine");
  const prevEngine = engineSel.value;
  engineSel.innerHTML = "";
  if (st.agyInstalled) {
    engineSel.insertAdjacentHTML(
      "beforeend",
      `<option value="agy-cli">Chạy qua agy CLI</option>`
    );
  }
  if (st.desktopApiAvailable) {
    engineSel.insertAdjacentHTML(
      "beforeend",
      `<option value="antigravity-desktop">Mở hội thoại Desktop</option>`
    );
  }
  if (!engineSel.options.length) {
    engineSel.insertAdjacentHTML(
      "beforeend",
      `<option value="agy-cli">Chưa có agy CLI</option>`
    );
  }
  if (prevEngine && [...engineSel.options].some((o) => o.value === prevEngine)) {
    engineSel.value = prevEngine;
  }

  const modelSel = $("studio-model");
  const prevModel = modelSel.value;
  modelSel.innerHTML = `<option value="default">${escapeHtml(getDefaultModelOptionLabel())}</option>`;
  for (const m of st.models || []) {
    modelSel.insertAdjacentHTML(
      "beforeend",
      `<option value="${escapeHtml(m.id)}">${escapeHtml(m.label)}</option>`
    );
  }
  if (prevModel && [...modelSel.options].some((o) => o.value === prevModel)) {
    modelSel.value = prevModel;
  }
}

function getDefaultModelOptionLabel() {
  const st = state.status;
  const engine = $("studio-engine")?.value || st?.defaultEngine || "agy-cli";
  if (engine === "antigravity-desktop") {
    return `Mặc định (${st?.defaultDesktopModel || "Flash"})`;
  }
  const raw = st?.defaultCliModel;
  if (!raw) return "Mặc định của Antigravity";
  // Flatten nested parens: "Gemini 4 Neon (High)" -> "Gemini 4 Neon High"
  const clean = raw.replace(/\s*\(([^)]+)\)/g, " $1").trim();
  return `Mặc định (${clean})`;
}

function syncDefaultModelLabel() {
  const opt = $("studio-model")?.querySelector('option[value="default"]');
  if (opt) opt.textContent = getDefaultModelOptionLabel();
}

function populateSelect(el, items, selected) {
  const prev = el.value;
  el.innerHTML = items
    .map((it) => `<option value="${escapeHtml(it)}">${escapeHtml(it)}</option>`)
    .join("");
  if (prev && items.includes(prev)) el.value = prev;
  else if (selected && items.includes(selected)) el.value = selected;
}

function renderSelectOptions() {
  populateSelect($("studio-aspect"), state.options.aspects, "9:16");
  populateSelect(
    $("studio-voice"),
    state.options.voices,
    state.workspace?.defaultVoice || "Hải Đăng"
  );
  syncVoiceLabel();
  renderVoicePopoverList();
  populateSelect($("studio-bgm"), state.options.bgmPresets, "lofi-warm");
  populateSelect($("insp-bgm"), state.options.bgmPresets, "lofi-warm");

  const tplStyleSel = $("edit-tpl-style");
  if (tplStyleSel) {
    tplStyleSel.innerHTML = state.styles
      .map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`)
      .join("");
  }

  const slideStyleSel = $("slide-style-select");
  if (slideStyleSel) {
    const prevSlideStyle = slideStyleSel.value;
    slideStyleSel.innerHTML = state.styles
      .map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`)
      .join("");
    if (prevSlideStyle && state.styles.some((s) => s.id === prevSlideStyle)) {
      slideStyleSel.value = prevSlideStyle;
    } else if (state.styles.some((s) => s.id === "paper-editorial")) {
      slideStyleSel.value = "paper-editorial";
    }
  }

  renderInspectorBgmChips();
  updateInlineAudioButtons();
}

// ============================================================================
// VOICE & BGM AUDIO DEMO PLAYER + VOICE PICKER POPOVER
// ============================================================================

const ICON_PLAY = `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
const ICON_STOP = `<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="4" width="16" height="16" rx="2"/></svg>`;
const ICON_SPIN = `<svg class="spin" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>`;

function syncVoiceLabel() {
  const val = $("studio-voice").value || state.workspace?.defaultVoice || "Hải Đăng";
  $("studio-voice-label").textContent = val;
}

function stopDemoAudio() {
  try {
    state.audioPlayer.pause();
    state.audioPlayer.currentTime = 0;
  } catch {
    // ignore
  }
  state.playingAudioKey = null;
  state.loadingAudioKey = null;
  updateInlineAudioButtons();
  renderVoicePopoverList();
}

function updateInlineAudioButtons() {
  const curVoice = $("studio-voice").value || "Hải Đăng";
  const vKey = `voice:${curVoice}`;
  const vBtn = $("btn-play-current-voice");
  if (vBtn) {
    const isLoad = state.loadingAudioKey === vKey;
    const isPlay = state.playingAudioKey === vKey;
    vBtn.classList.toggle("loading", isLoad);
    vBtn.classList.toggle("playing", isPlay);
    vBtn.innerHTML = isLoad ? ICON_SPIN : isPlay ? ICON_STOP : ICON_PLAY;
    vBtn.title = isPlay ? "Dừng nghe thử giọng" : `Nghe thử giọng ${curVoice}`;
  }

  const curBgm = $("studio-bgm").value || "none";
  const bKey = `bgm:${curBgm}`;
  const bBtn = $("btn-play-current-bgm");
  if (bBtn) {
    const disabled = curBgm === "none";
    const isLoad = state.loadingAudioKey === bKey;
    const isPlay = state.playingAudioKey === bKey;
    bBtn.disabled = disabled;
    bBtn.style.opacity = disabled ? "0.35" : "1";
    bBtn.classList.toggle("loading", isLoad);
    bBtn.classList.toggle("playing", isPlay);
    bBtn.innerHTML = isLoad ? ICON_SPIN : isPlay ? ICON_STOP : ICON_PLAY;
    bBtn.title = disabled
      ? "Không có nhạc nền"
      : isPlay
        ? "Dừng nghe thử nhạc nền"
        : `Nghe thử nhạc ${curBgm}`;
  }
}

async function togglePlayVoiceDemo(voice) {
  const key = `voice:${voice}`;
  if (state.playingAudioKey === key || state.loadingAudioKey === key) {
    stopDemoAudio();
    return;
  }

  stopDemoAudio();
  state.loadingAudioKey = key;
  updateInlineAudioButtons();
  renderVoicePopoverList();

  const isCached = (state.options.cachedVoiceDemos || []).includes(voice);
  if (!isCached) {
    toast(`Đang tạo mẫu giọng "${voice}" (lần đầu mất vài giây, sau sẽ lưu cache)…`);
  }

  try {
    const offline = $("studio-offline")?.checked ? "1" : "0";
    const url = agentUrl(`/api/audio/voice-preview?voice=${encodeURIComponent(voice)}&offline=${offline}`);
    const res = await fetch(url, { headers: agentHeaders() });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `Không tạo được giọng demo (${res.status})`);
    }
    const blob = await res.blob();
    if (state.loadingAudioKey !== key) return; // cancelled while loading

    if (!state.options.cachedVoiceDemos.includes(voice)) {
      state.options.cachedVoiceDemos.push(voice);
    }

    const objUrl = URL.createObjectURL(blob);
    state.audioPlayer.src = objUrl;
    state.loadingAudioKey = null;
    state.playingAudioKey = key;
    updateInlineAudioButtons();
    renderVoicePopoverList();

    await state.audioPlayer.play();
    state.audioPlayer.onended = () => {
      URL.revokeObjectURL(objUrl);
      if (state.playingAudioKey === key) {
        state.playingAudioKey = null;
        updateInlineAudioButtons();
        renderVoicePopoverList();
      }
    };
  } catch (err) {
    if (state.loadingAudioKey === key || state.playingAudioKey === key) {
      stopDemoAudio();
    }
    toast(err.message, "err");
  }
}

async function togglePlayBgmDemo(preset) {
  if (!preset || preset === "none") return;
  const key = `bgm:${preset}`;
  if (state.playingAudioKey === key || state.loadingAudioKey === key) {
    stopDemoAudio();
    return;
  }

  stopDemoAudio();
  state.loadingAudioKey = key;
  updateInlineAudioButtons();

  try {
    const res = await fetch(
      agentUrl(`/api/audio/bgm-preview?preset=${encodeURIComponent(preset)}`),
      { headers: agentHeaders() }
    );
    if (!res.ok) throw new Error("Không thể phát thử nhạc nền.");
    const blob = await res.blob();
    if (state.loadingAudioKey !== key) return;

    const objUrl = URL.createObjectURL(blob);
    state.audioPlayer.src = objUrl;
    state.loadingAudioKey = null;
    state.playingAudioKey = key;
    updateInlineAudioButtons();

    await state.audioPlayer.play();
    state.audioPlayer.onended = () => {
      URL.revokeObjectURL(objUrl);
      if (state.playingAudioKey === key) {
        state.playingAudioKey = null;
        updateInlineAudioButtons();
      }
    };
  } catch (err) {
    stopDemoAudio();
    toast(err.message, "err");
  }
}

function renderVoicePopoverList() {
  const list = $("voice-popover-list");
  if (!list) return;
  const current = $("studio-voice").value || "Hải Đăng";
  const cachedSet = new Set(state.options.cachedVoiceDemos || []);

  list.innerHTML = (state.options.voices || [])
    .map((v) => {
      const key = `voice:${v}`;
      const isSel = v === current;
      const isPlay = state.playingAudioKey === key;
      const isLoad = state.loadingAudioKey === key;
      const desc = VOICE_PROFILES[v] || "Giọng đọc tiếng Việt VieNeu";
      return `
        <div class="voice-row ${isSel ? "selected" : ""}">
          <button type="button" class="voice-row-main" data-select-voice="${escapeHtml(v)}">
            <span class="voice-row-name">
              <span>${escapeHtml(v)}</span>
              ${cachedSet.has(v) ? `<span class="voice-cached-dot" title="Đã lưu cache — phát tức thì"></span>` : ""}
            </span>
            <span class="voice-row-desc">${escapeHtml(desc)}</span>
          </button>
          <button type="button" class="voice-play-btn ${isPlay ? "playing" : ""} ${isLoad ? "loading" : ""}" data-demo-voice="${escapeHtml(v)}">
            ${isLoad ? `${ICON_SPIN}<span>Đang tạo</span>` : isPlay ? `${ICON_STOP}<span>Dừng</span>` : `${ICON_PLAY}<span>Nghe thử</span>`}
          </button>
        </div>
      `;
    })
    .join("");

  list.querySelectorAll("[data-select-voice]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $("studio-voice").value = btn.dataset.selectVoice;
      syncVoiceLabel();
      renderVoicePopoverList();
      updateInlineAudioButtons();
      renderLivePreviewMockup();
      closeVoicePopover();
    });
  });

  list.querySelectorAll("[data-demo-voice]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      togglePlayVoiceDemo(btn.dataset.demoVoice);
    });
  });
}

function openVoicePopover() {
  closeDurationPopover();
  const pop = $("voice-popover");
  const trigger = $("btn-voice-picker");
  renderVoicePopoverList();
  pop.classList.remove("hidden");
  trigger.setAttribute("aria-expanded", "true");

  const rect = trigger.getBoundingClientRect();
  const popHeight = Math.min(390, pop.offsetHeight || 360);
  const spaceBelow = window.innerHeight - rect.bottom;
  const top = spaceBelow > popHeight + 12 ? rect.bottom + 6 : Math.max(12, rect.top - popHeight - 6);
  const left = Math.min(window.innerWidth - 332, Math.max(12, rect.left));
  pop.style.top = `${top}px`;
  pop.style.left = `${left}px`;
}

function closeVoicePopover() {
  $("voice-popover").classList.add("hidden");
  $("btn-voice-picker")?.setAttribute("aria-expanded", "false");
}

// ============================================================================
// TAB 1: VISUAL POSTER STRIP, PROMPT COMPOSER & LIVE PREVIEW STAGE
// ============================================================================

function styleSwatchColors(style) {
  const vis = getVisual(style?.defaultTheme || "warm-folk");
  return [vis.bg, vis.accent, vis.ink, vis.pillBg];
}

function renderSwatchBarsHtml(colors) {
  return colors.map((c) => `<span style="background:${c}"></span>`).join("");
}

function renderStudioStylePosters() {
  const drawer = $("studio-style-picker");
  if (!drawer) return;

  const active = state.styles.find((s) => s.id === state.selectedStyleId) || state.styles[0];
  if (active) {
    const barsEl = $("active-style-bars");
    if (barsEl) barsEl.innerHTML = renderSwatchBarsHtml(styleSwatchColors(active));
    const nameEl = $("active-style-name");
    if (nameEl) nameEl.textContent = active.name;
    const metaEl = $("active-style-meta");
    if (metaEl) metaEl.textContent = `${active.defaultTheme} · ${active.defaultVoice} · ${active.bgmPreset}`;
  }

  const rowsHtml = state.styles
    .map((s) => {
      const colors = styleSwatchColors(s);
      return `
        <button type="button" class="swatch-row ${
          s.id === state.selectedStyleId ? "selected" : ""
        }" data-style-pick="${escapeHtml(s.id)}">
          <div class="swatch-bars">${renderSwatchBarsHtml(colors)}</div>
          <div class="swatch-trigger-info">
            <div class="swatch-trigger-name">${escapeHtml(s.name)}</div>
            <div class="swatch-trigger-meta">${escapeHtml(s.defaultVoice)} · ${escapeHtml(s.bgmPreset)} · ${escapeHtml(s.aspect)}</div>
          </div>
        </button>
      `;
    })
    .join("");

  const addBtnHtml = `
    <button type="button" class="swatch-row swatch-row-add" id="btn-poster-add-style">
      + Tạo hoặc học phong cách mới
    </button>
  `;

  drawer.innerHTML = rowsHtml + addBtnHtml;

  drawer.querySelectorAll("[data-style-pick]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedStyleId = btn.dataset.stylePick;
      const style = state.styles.find((s) => s.id === state.selectedStyleId);
      if (style) {
        if (style.videoMode && VIDEO_MODE_META[style.videoMode]) {
          setVideoMode(style.videoMode, { skipAutoStyle: true });
        }
        if (style.aspect) $("studio-aspect").value = style.aspect;
        if (style.defaultVoice) {
          $("studio-voice").value = style.defaultVoice;
          syncVoiceLabel();
        }
        if (style.bgmPreset) $("studio-bgm").value = style.bgmPreset;
        updateInlineAudioButtons();
      }
      drawer.classList.remove("open");
      $("btn-toggle-style-drawer")?.setAttribute("aria-expanded", "false");
      renderStudioStylePosters();
      renderLivePreviewMockup();
      switchStagePane("preview");
    });
  });

  $("btn-poster-add-style")?.addEventListener("click", () => {
    switchTab("styles");
    $("gen-style-prompt").focus();
  });
}

function renderStudioTemplateChips() {
  const container = $("studio-tpl-chips");
  const hiddenSel = $("studio-content-tpl");

  hiddenSel.innerHTML =
    `<option value="">Tự do</option>` +
    state.contentTemplates
      .map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.name)}</option>`)
      .join("");
  hiddenSel.value = state.selectedTemplateId;

  const chips = [
    `<button type="button" class="chip ${!state.selectedTemplateId ? "active" : ""}" data-tpl-chip="">Tự do</button>`,
    ...state.contentTemplates.map((t) => {
      const shortLabel = t.name.split("(")[0].split("/")[0].trim();
      return `<button type="button" class="chip ${
        state.selectedTemplateId === t.id ? "active" : ""
      }" data-tpl-chip="${escapeHtml(t.id)}" title="${escapeHtml(t.name)}">${escapeHtml(shortLabel)}</button>`;
    }),
  ];
  container.innerHTML = chips.join("");

  container.querySelectorAll("[data-tpl-chip]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedTemplateId = btn.dataset.tplChip || "";
      hiddenSel.value = state.selectedTemplateId;
      const tpl = state.contentTemplates.find((t) => t.id === state.selectedTemplateId);
      if (tpl) {
        setDurationSelect(tpl.targetDurationSec || 60);
        if (tpl.aspect) $("studio-aspect").value = tpl.aspect;
        if (tpl.recommendedVoice) {
          $("studio-voice").value = tpl.recommendedVoice;
          syncVoiceLabel();
        }
        if (tpl.recommendedBgm) $("studio-bgm").value = tpl.recommendedBgm;
        updateInlineAudioButtons();
        if (
          tpl.recommendedStyleId &&
          state.styles.some((s) => s.id === tpl.recommendedStyleId)
        ) {
          state.selectedStyleId = tpl.recommendedStyleId;
          renderStudioStylePosters();
        }
      }
      renderStudioTemplateChips();
      renderLivePreviewMockup();
    });
  });

  const tpl = state.contentTemplates.find((t) => t.id === state.selectedTemplateId);
  $("studio-tpl-hint").textContent = tpl
    ? `${tpl.description} (${tpl.sceneBlueprint.length} cảnh)`
    : "";
}

function parseDurationInput(raw) {
  if (raw === undefined || raw === null) return null;
  const str = String(raw).trim().toLowerCase();
  if (!str) return null;

  const colon = str.match(/^(\d{1,2})\s*:\s*(\d{1,2})$/);
  if (colon) {
    const sec = Number(colon[1]) * 60 + Number(colon[2]);
    return sec >= 10 && sec <= 900 ? sec : null;
  }

  const mins = str.match(/^(\d+(?:[.,]\d+)?)\s*(?:p|ph|phut|phút|m|min|mins)$/);
  if (mins) {
    const sec = Math.round(Number(mins[1].replace(",", ".")) * 60);
    return sec >= 10 && sec <= 900 ? sec : null;
  }

  const secs = str.match(/^(\d+(?:[.,]\d+)?)\s*(?:s|sec|giay|giây)?$/);
  if (secs) {
    const sec = Math.round(Number(secs[1].replace(",", ".")));
    return sec >= 10 && sec <= 900 ? sec : null;
  }

  return null;
}

function formatDurationShort(sec) {
  const n = Math.max(10, Math.round(Number(sec) || 60));
  if (n < 60) return `${n} giây`;
  if (n === 90) return "90 giây";
  const m = Math.floor(n / 60);
  const s = n % 60;
  if (s === 0) return `${m} phút`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatDurationEstimate(sec) {
  const n = Math.max(10, Math.round(Number(sec) || 60));
  const minScenes = Math.max(3, Math.round(n / 13));
  const maxScenes = Math.max(minScenes + 2, Math.round(n / 9.5));
  const words = Math.round(n * 2.55);
  const note = n >= 180 ? " · tự chia chương dài" : "";
  return `Ước tính: ~${minScenes}–${maxScenes} cảnh · ~${words.toLocaleString("vi-VN")} từ${note}`;
}

function setDurationSelect(val) {
  const sec = parseDurationInput(val) ?? Math.max(10, Math.min(900, Math.round(Number(val) || 60)));
  $("studio-duration").value = String(sec);
  $("studio-duration-label").textContent = formatDurationShort(sec);
  const est = $("dur-estimate");
  if (est) est.textContent = formatDurationEstimate(sec);
  document.querySelectorAll(".dur-chip").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.dur) === sec);
  });
}

function openDurationPopover() {
  closeVoicePopover();
  const pop = $("duration-popover");
  const trigger = $("btn-duration-picker");
  const cur = Number($("studio-duration").value) || 60;
  setDurationSelect(cur);
  $("custom-duration-input").value = cur >= 120 && cur % 60 === 0 ? `${cur / 60}:00` : String(cur);

  pop.classList.remove("hidden");
  trigger.setAttribute("aria-expanded", "true");

  const rect = trigger.getBoundingClientRect();
  const popHeight = Math.min(390, pop.offsetHeight || 340);
  const spaceBelow = window.innerHeight - rect.bottom;
  const top = spaceBelow > popHeight + 12 ? rect.bottom + 6 : Math.max(12, rect.top - popHeight - 6);
  const left = Math.min(window.innerWidth - 330, Math.max(12, rect.left));
  pop.style.top = `${top}px`;
  pop.style.left = `${left}px`;
}

function closeDurationPopover() {
  $("duration-popover")?.classList.add("hidden");
  $("btn-duration-picker")?.setAttribute("aria-expanded", "false");
}

function renderLivePreviewMockup() {
  const style = state.styles.find((s) => s.id === state.selectedStyleId) || state.styles[0];
  const vis = getVisual(style?.defaultTheme || "warm-folk");
  const font = FONT_PREVIEW_STACK[style?.fontPreset || "folk-rounded"];
  const aspect = $("studio-aspect").value || "9:16";
  const durationSec = Number($("studio-duration").value) || 60;
  const durationText = formatDurationShort(durationSec);
  const voice = $("studio-voice").value || "Hải Đăng";
  const bgm = $("studio-bgm").value || "lofi-warm";
  const topic = ($("studio-topic").value || "").trim();

  const mockup = $("live-frame-mockup");
  mockup.className = `frame-mockup aspect-${aspect.replace(":", "-")}`;
  mockup.style.backgroundColor = vis.bg;
  mockup.style.color = vis.ink;

  const bgLayer = $("mockup-bg-layer");
  bgLayer.style.backgroundImage = "none";
  bgLayer.style.opacity = "0";

  const ch = $("mockup-channel");
  const showChannel = $("studio-show-channel")?.checked !== false;
  const showProgress = $("studio-show-progress")?.checked !== false;
  const showSubtitles = $("studio-show-subtitles")?.checked !== false;
  const channelText = ($("studio-channel-name")?.value || "").trim() || "Lộc Chôm Chỉa";

  $("mockup-progress-bar")?.classList.toggle("hidden", !showProgress);
  const pFill = $("mockup-progress-fill");
  if (pFill) pFill.style.backgroundColor = vis.accent;

  ch.textContent = channelText;
  ch.style.backgroundColor = vis.pillBg;
  ch.style.color = vis.pillInk;
  ch.style.visibility = showChannel ? "visible" : "hidden";

  $("mockup-aspect-tag").textContent = aspect;

  const modeMeta = VIDEO_MODE_META[state.selectedVideoMode] || VIDEO_MODE_META["2d-svg"];
  const badge = $("mockup-style-badge");
  badge.textContent =
    state.selectedVideoMode !== "2d-svg"
      ? `${modeMeta.short} · ${style ? style.name.split("(")[0].trim() : modeMeta.label}`
      : style
        ? style.name.split("(")[0].trim()
        : "2D Explainer";
  badge.style.backgroundColor = vis.pillBg.startsWith("rgba") ? vis.ink : vis.pillBg;
  badge.style.color = vis.pillBg.startsWith("rgba") ? vis.bg : vis.pillInk;

  const titleEl = $("mockup-title");
  titleEl.style.fontFamily = font;
  const firstDocName = state.attachedDocs.video[0]?.filename || "";
  const effectiveTitle = topic || (firstDocName ? `Tài liệu: ${firstDocName}` : "");
  titleEl.textContent =
    effectiveTitle.slice(0, 72) || (style ? style.name : "Nhập ý tưởng video của bạn");

  const sub = $("mockup-subtitle");
  sub.style.backgroundColor = "#1F1711";
  sub.style.color = "#FFFFFF";
  sub.classList.toggle("hidden", !showSubtitles);
  sub.textContent = effectiveTitle
    ? `Giọng ${voice} · ~${durationText} · chuẩn −14 LUFS`
    : "Phụ đề tiếng Việt rõ dấu, nằm gọn vùng an toàn 9:16.";

  const fpsVal = Number($("studio-fps")?.value) || 30;
  const dims = aspect === "16:9" ? "1920×1080" : aspect === "1:1" ? "1080×1080" : "1080×1920";
  if (state.activeMedium === "video") {
    $("stage-mode-label").textContent = `${dims} · ${fpsVal} FPS · ${durationText}`;
  }

  // Render proportional scene rhythm strip from active template or duration estimate
  const rhythmEl = $("stage-scene-rhythm");
  if (rhythmEl) {
    const tpl = state.contentTemplates.find((t) => t.id === state.selectedTemplateId);
    const steps = tpl?.sceneBlueprint?.length
      ? tpl.sceneBlueprint.slice(0, 6).map((b, i) => ({
          idx: `C${i + 1}`,
          label: b.split(":")[0].split("—")[0].trim().slice(0, 18),
        }))
      : [
          { idx: "C1", label: "Mở đầu Hook" },
          { idx: "C2", label: "Bối cảnh" },
          { idx: "C3", label: "Phân tích" },
          { idx: "C4", label: "Minh chứng" },
          { idx: "C5", label: "Kết & CTA" },
        ];
    const perSec = Math.max(4, Math.round(durationSec / steps.length));
    rhythmEl.innerHTML = steps
      .map(
        (st, i) =>
          `<span class="rhythm-pill ${i === 0 ? "lead" : ""}"><b>${escapeHtml(st.idx)}</b><span>${escapeHtml(st.label)}</span><b>${perSec}s</b></span>`
      )
      .join("");
  }

  const uiFlags = [
    showSubtitles ? "Phụ đề" : "Ẩn phụ đề",
    showProgress ? "Tiến trình" : "Ẩn thanh",
    showChannel ? "Nhãn kênh" : "Ẩn kênh",
  ].join(" · ");

  $("stage-specs").innerHTML = `
    <span class="spec-inline"><span class="spec-k">Chế độ</span><span class="spec-v">${escapeHtml(modeMeta.label)}</span></span>
    <span class="spec-inline"><span class="spec-k">Giọng đọc</span><span class="spec-v">${escapeHtml(voice)}</span></span>
    <span class="spec-inline"><span class="spec-k">Nhạc nền</span><span class="spec-v">${escapeHtml(bgm)}</span></span>
    <span class="spec-inline"><span class="spec-k">Hiển thị</span><span class="spec-v">${escapeHtml(uiFlags)}</span></span>
  `;
}

function renderRecentVideosStrip() {
  const strip = $("studio-recent-videos");
  if (!strip) return;

  const combined = [
    ...state.videos.map((v) => ({
      kind: "video",
      id: v.slug,
      title: v.title,
      tag: "MP4",
      time: v.updatedAt || "",
      colors: ["#FCE2B2", "#E86A33", "#2C1E14", "#588B5D"],
    })),
    ...state.images.map((im) => ({
      kind: "image",
      id: im.id,
      title: im.title,
      tag: "IMG",
      time: im.createdAt || "",
      colors: ["#0D1836", "#38BDF8", "#FACC15", "#34D399"],
    })),
    ...state.slides.map((sl) => {
      const vis = getVisual(sl.theme);
      return {
        kind: "slide",
        id: sl.slug,
        title: sl.title,
        tag: "SLIDE",
        time: sl.updatedAt || sl.createdAt || "",
        colors: [vis.bg, vis.accent, vis.ink, vis.pillBg],
      };
    }),
  ]
    .sort((a, b) => (b.time || "").localeCompare(a.time || ""))
    .slice(0, 6);

  if (!combined.length) {
    strip.innerHTML = `<div class="rail-recent-empty">Chưa có tác phẩm nào trên ổ D.</div>`;
    return;
  }

  strip.innerHTML = combined
    .map(
      (item) => `
      <button type="button" class="rail-recent-item" data-recent-kind="${item.kind}" data-recent-id="${escapeHtml(item.id)}" title="${escapeHtml(item.title)}">
        <div class="rail-recent-top">
          <span class="rail-recent-title">${escapeHtml(item.title)}</span>
          <span class="rail-recent-kind">${item.tag}</span>
        </div>
        <div class="saville-codebar">${renderSwatchBarsHtml(item.colors)}</div>
      </button>
    `
    )
    .join("");

  strip.querySelectorAll("[data-recent-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const kind = btn.dataset.recentKind;
      const id = btn.dataset.recentId;
      if (kind === "video") {
        switchTab("videos", { syncUrl: false });
        loadVideoInspector(id);
      } else if (kind === "image") {
        state.selectedImageId = id;
        switchTab("studio", { syncUrl: false });
        switchMedium("image");
      } else if (kind === "slide") {
        switchTab("studio", { syncUrl: false });
        switchMedium("slide", { syncUrl: false });
        loadSlideDeckOnStage(id);
      }
    });
  });
}

function collectStudioPayload() {
  const mode = state.selectedVideoMode || "2d-svg";
  const mediaLayout =
    mode === "ai-storybook"
      ? $("studio-media-layout-story")?.value
      : mode === "broll-footage"
        ? $("studio-media-layout-broll")?.value
        : undefined;
  return {
    slug: $("studio-slug").value.trim() || undefined,
    topic: $("studio-topic").value.trim(),
    audience: $("studio-audience").value.trim() || undefined,
    notes: $("studio-notes").value.trim() || undefined,
    videoMode: mode,
    artStyle: mode === "ai-storybook" ? $("studio-art-style")?.value : undefined,
    preset3d: mode === "3d-motion" ? $("studio-3d-preset")?.value || undefined : undefined,
    variant25d: mode === "25d-lottie" ? $("studio-25d-variant")?.value || undefined : undefined,
    mediaLayout,
    attachedMedia: state.attachedMedia.length ? state.attachedMedia : undefined,
    attachedDocs: state.attachedDocs.video.length
      ? state.attachedDocs.video.map((d) => ({ id: d.id, filename: d.filename }))
      : undefined,
    styleId: state.selectedStyleId || undefined,
    contentTemplateId: state.selectedTemplateId || undefined,
    aspect: $("studio-aspect").value,
    durationSec: Number($("studio-duration").value) || 60,
    voice: $("studio-voice").value,
    bgmPreset: $("studio-bgm").value,
    sfxEnabled: $("studio-sfx").checked,
    ttsOffline: $("studio-offline").checked,
    showProgressBar: $("studio-show-progress").checked,
    showChannelBadge: $("studio-show-channel").checked,
    showSubtitles: $("studio-show-subtitles").checked,
    channelName: $("studio-channel-name").value.trim() || undefined,
    fps: Number($("studio-fps").value) || 30,
    normalizeLoudness: $("studio-loudnorm").checked,
    engine: $("studio-engine").value,
    model: $("studio-model").value,
  };
}

async function compileStudioPrompt() {
  const payload = collectStudioPayload();
  if (!payload.topic && !state.attachedDocs.video.length) {
    toast("Hãy nhập chủ đề hoặc đính kèm tệp tài liệu trước.", "err");
    $("studio-topic").focus();
    return null;
  }
  const data = await api("/api/prompt/compile", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  $("studio-compiled-prompt").value = data.prompt;
  return data;
}

async function runCreateVideo() {
  const payload = collectStudioPayload();
  const customPrompt = $("studio-compiled-prompt").value.trim();
  if (!payload.topic && !customPrompt && !state.attachedDocs.video.length) {
    toast("Hãy nhập chủ đề hoặc đính kèm tệp tài liệu (DOCX, PDF, MD…).", "err");
    $("studio-topic").focus();
    return;
  }

  const btn = $("btn-run-create-video");
  btn.disabled = true;
  try {
    const res = await api("/api/jobs/create-video", {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        customPrompt: customPrompt || undefined,
      }),
    });
    if (res.job.status === "queued") {
      toast(
        `Đã xếp "${res.slug}" vào hàng đợi (#${res.job.queuePosition || 1}) — tự động chạy ngay khi video trước xong!`,
        "ok"
      );
    } else {
      toast(`Antigravity đang tạo video "${res.slug}"…`, "ok");
    }
    upsertJob(res.job);
    switchStagePane("activity");
    attachLiveJob(res.job);
    await refreshJobsList();
  } catch (err) {
    toast(err.message, "err");
  } finally {
    btn.disabled = false;
  }
}

// ============================================================================
// LIVE STEPPER & SSE JOB STREAMING
// ============================================================================

function computePipelineStep(job) {
  if (job.status === "done") return 5;
  const log = (job.logs || "").toLowerCase();
  if (log.includes("video:render") || log.includes("rendering...") || log.includes("normalizing loudness")) return 4;
  if (log.includes("video:stills") || log.includes("contact sheet") || log.includes("preview-sheet")) return 3;
  if (log.includes("video:tts") || log.includes("vieneu") || log.includes("timeline.json")) return 2;
  if (log.includes("video:check") || log.includes("typecheck")) return 1;
  return 0;
}

function updatePipelineStepper(job) {
  const stepIdx = computePipelineStep(job);
  const isVideoJob = ["create-video", "revise-video", "render-video"].includes(job.kind);
  $("live-pipeline-steps").classList.toggle("hidden", !isVideoJob);
  if (!isVideoJob) return;

  document.querySelectorAll("#live-pipeline-steps .pstep").forEach((li) => {
    const idx = Number(li.dataset.step);
    li.classList.remove("done", "active");
    if (job.status === "queued") return;
    if (job.status === "done" || idx < stepIdx) {
      li.classList.add("done");
    } else if (job.status === "running" && idx === stepIdx) {
      li.classList.add("active");
    }
  });
}

function attachLiveJob(job) {
  state.activeJobId = job.id;
  if (state.activeEventSource) {
    state.activeEventSource.close();
    state.activeEventSource = null;
  }
  renderLiveConsole(job);
  renderLiveQueueStrip();

  if (isJobLive(job.status)) {
    const es = new EventSource(
      agentMediaUrl(`/api/jobs/${encodeURIComponent(job.id)}/stream`)
    );
    state.activeEventSource = es;
    es.onmessage = (ev) => {
      try {
        const updated = JSON.parse(ev.data);
        renderLiveConsole(updated);
        upsertJob(updated);
        if (!isJobLive(updated.status)) {
          es.close();
          state.activeEventSource = null;
          onJobFinished(updated);
        }
      } catch {
        // ignore
      }
    };
    es.onerror = () => {
      es.close();
      state.activeEventSource = null;
    };
  }
}

function renderLiveConsole(job) {
  $("live-job-title").textContent = job.title;
  $("live-job-meta").textContent = `${job.engine}${job.model ? ` · ${job.model}` : ""} · ${fmtTime(
    job.createdAt
  )}`;

  const badge = statusBadgeMeta(job.status, job.queuePosition);
  const stEl = $("live-job-status");
  stEl.className = `badge ${badge.cls}`;
  stEl.textContent = badge.text;

  $("btn-cancel-live-job").classList.toggle("hidden", !isJobLive(job.status));
  $("btn-cancel-live-job").textContent = job.status === "queued" ? "Bỏ khỏi hàng đợi" : "Hủy";

  updatePipelineStepper(job);

  const tickerWrap = $("live-action-ticker");
  const tickerText = $("live-ticker-text");
  if (tickerWrap && tickerText) {
    const latestEv = Array.isArray(job.events) && job.events.length
      ? job.events[job.events.length - 1]
      : null;
    const actionLabel = job.currentAction || latestEv?.title || "";
    if (actionLabel) {
      tickerWrap.classList.remove("hidden");
      tickerText.textContent =
        job.status === "running" ? `Đang chạy: ${actionLabel}` : `Hoàn tất: ${actionLabel}`;
    } else {
      tickerWrap.classList.add("hidden");
    }
  }

  const logEl = $("live-job-log");
  logEl.textContent = formatConsoleLog(job.logs) || "Đang chờ Antigravity phản hồi…";
  logEl.scrollTop = logEl.scrollHeight;

  const canOpenVideo =
    job.status === "done" &&
    job.targetSlug &&
    [
      "create-video",
      "revise-video",
      "render-video",
      "remix-audio",
      "create-slide",
      "revise-slide",
      "create-poster",
      "revise-poster",
    ].includes(job.kind);
  $("live-job-footer").classList.toggle("hidden", !canOpenVideo);
  const openBtn = $("btn-open-created-video");
  if (openBtn) {
    openBtn.dataset.slug = job.targetSlug || "";
    openBtn.dataset.kind = job.kind || "";
    openBtn.textContent =
      job.kind === "create-slide" || job.kind === "revise-slide"
        ? "Mở bộ Slide vừa tạo trên Sân khấu"
        : job.kind === "create-poster" || job.kind === "revise-poster"
          ? "Mở Poster vừa thiết kế trên Sân khấu"
          : "Mở video vừa tạo trong Thư viện";
  }
}

function renderLiveQueueStrip() {
  const strip = $("live-queue-strip");
  if (!strip) return;
  const activeJobs = state.jobs.filter((j) => isJobLive(j.status));
  if (activeJobs.length < 2) {
    strip.classList.add("hidden");
    return;
  }
  strip.classList.remove("hidden");
  strip.innerHTML = activeJobs
    .map((j) => {
      const tag = j.status === "queued" ? `#${j.queuePosition || "?"}` : "●";
      const label = j.targetSlug || j.title;
      return `
        <button type="button" class="queue-pill ${j.id === state.activeJobId ? "active" : ""}" data-switch-live-job="${escapeHtml(
          j.id
        )}">
          <span>${escapeHtml(tag)}</span>
          <span class="queue-pill-label">${escapeHtml(label)}</span>
        </button>
      `;
    })
    .join("");

  strip.querySelectorAll("[data-switch-live-job]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = state.jobs.find((j) => j.id === btn.dataset.switchLiveJob);
      if (target) attachLiveJob(target);
    });
  });
}

async function onJobFinished(job) {
  if (job.status === "done") toast(`Hoàn tất: ${job.title}`, "ok");
  else if (job.status === "error") toast(`Lỗi: ${job.error || job.title}`, "err");
  await bootstrap(false);
  if (job.status === "done" && job.targetSlug) {
    if (job.kind === "create-slide" || job.kind === "revise-slide") {
      switchTab("studio", { syncUrl: false });
      switchMedium("slide", { syncUrl: false });
      await loadSlideDeckOnStage(job.targetSlug);
    } else if (job.kind === "create-poster" || job.kind === "revise-poster") {
      state.selectedImageId = job.targetSlug;
      switchTab("studio", { syncUrl: false });
      switchMedium("image");
    }
  }
}

function upsertJob(job) {
  const idx = state.jobs.findIndex((j) => j.id === job.id);
  if (idx >= 0) state.jobs[idx] = job;
  else state.jobs.unshift(job);
  renderJobsSummary();
  if (!$("jobs-drawer").classList.contains("hidden")) renderJobsDrawerList();
}

async function refreshJobsList() {
  const data = await api("/api/jobs");
  state.jobs = data.jobs;
  renderJobsSummary();
}

function renderJobsSummary() {
  const runningCount = state.jobs.filter((j) => j.status === "running").length;
  const queuedCount = state.jobs.filter((j) => j.status === "queued").length;
  const liveCount = runningCount + queuedCount;
  if (runningCount > 0 && queuedCount > 0) {
    $("count-jobs").textContent = `${runningCount}+${queuedCount}`;
  } else if (liveCount > 0) {
    $("count-jobs").textContent = String(liveCount);
  } else {
    $("count-jobs").textContent = String(state.jobs.length);
  }
  $("jobs-pulse").classList.toggle("running", liveCount > 0);
  $("stage-running-dot").classList.toggle("hidden", liveCount === 0);
  $("count-videos").textContent = String(
    state.videos.length + state.images.length + state.slides.length
  );
  $("count-styles").textContent = String(state.styles.length);
  $("count-templates").textContent = String(state.contentTemplates.length);
  renderLiveQueueStrip();
}

// ============================================================================
// TAB 2: THƯ VIỆN TỔNG HỢP (VIDEO · ẢNH AI · SLIDE) & INSPECTOR
// ============================================================================

function renderVideosGrid() {
  const q = ($("video-search").value || "").trim().toLowerCase();
  const filter = state.libraryFilter || "all";

  const showVideos = filter === "all" || filter === "video";
  const showImages = filter === "all" || filter === "image";
  const showSlides = filter === "all" || filter === "slide";

  const matchedVideos = showVideos
    ? state.videos.filter(
        (v) =>
          !q ||
          v.title.toLowerCase().includes(q) ||
          v.slug.toLowerCase().includes(q) ||
          (v.subtitle || "").toLowerCase().includes(q)
      )
    : [];

  const matchedImages = showImages
    ? state.images.filter(
        (im) =>
          !q ||
          (im.title || "").toLowerCase().includes(q) ||
          (im.prompt || "").toLowerCase().includes(q) ||
          (im.artStyle || "").toLowerCase().includes(q)
      )
    : [];

  const matchedSlides = showSlides
    ? state.slides.filter(
        (sl) =>
          !q ||
          (sl.title || "").toLowerCase().includes(q) ||
          (sl.slug || "").toLowerCase().includes(q) ||
          (sl.deckType || "").toLowerCase().includes(q)
      )
    : [];

  const list = $("video-list");
  if (!matchedVideos.length && !matchedImages.length && !matchedSlides.length) {
    const emptyMsg =
      filter === "image"
        ? "Chưa có ảnh AI nào. Chuyển sang <b>Sân khấu dựng → Ảnh AI</b> để sinh ảnh miễn phí trên ổ D."
        : filter === "slide"
          ? "Chưa có bộ slide nào. Chuyển sang <b>Sân khấu dựng → Slide</b> để tạo bài thuyết trình với Antigravity."
          : "Không tìm thấy tác phẩm nào. Chuyển sang <b>Sân khấu dựng</b> để bắt đầu tạo Video, Ảnh AI hoặc Slide.";
    list.innerHTML = `<div class="empty-state">${emptyMsg}</div>`;
    return;
  }

  const videoCards = matchedVideos
    .map((v) => {
      const thumbHtml = v.contactSheetUrl
        ? `<img src="${agentMediaUrl(v.contactSheetUrl)}" alt="${escapeHtml(v.title)}" loading="lazy" />`
        : v.previews[0]
          ? `<img src="${agentMediaUrl(v.previews[0])}" alt="${escapeHtml(v.title)}" loading="lazy" />`
          : v.videoUrl
            ? `<video src="${agentMediaUrl(v.videoUrl)}#t=2" muted playsinline preload="metadata"></video>`
            : `<span class="card-slug">${escapeHtml(v.slug)}</span>`;

      const qaTag = v.lint
        ? v.lint.errors > 0
          ? `<span class="badge badge-error">${v.lint.errors} lỗi</span>`
          : v.lint.warnings > 0
            ? `<span class="badge badge-running">${v.lint.warnings} lưu ý</span>`
            : `<span class="badge badge-done">QA PASS</span>`
        : "";

      return `
        <article class="video-card ${
          v.slug === state.selectedVideoSlug ? "active" : ""
        }" data-video-slug="${escapeHtml(v.slug)}">
          <div class="video-thumb">
            ${thumbHtml}
            <div class="play-overlay"><span class="play-circle"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"/></svg></span></div>
            <span class="thumb-badge-tl">VIDEO · ${escapeHtml(v.aspect)}</span>
            <span class="thumb-badge-br">${v.durationSec ? `${v.durationSec}s` : `${v.sceneCount} cảnh`}</span>
          </div>
          <div class="video-card-body">
            <div>
              <h3 class="card-title" title="${escapeHtml(v.title)}">${escapeHtml(v.title)}</h3>
              <div class="card-slug" title="${escapeHtml(v.slug)}">${escapeHtml(v.slug)}</div>
            </div>
            <div class="tag-row">
              ${
                v.videoMode && v.videoMode !== "2d-svg"
                  ? `<span class="meta-tag">${escapeHtml(
                      VIDEO_MODE_META[v.videoMode]?.short || v.videoMode
                    )}</span>`
                  : ""
              }
              <span class="meta-tag">${escapeHtml(v.voice)}</span>
              <span class="meta-tag">${escapeHtml(v.bgmPreset)}</span>
              ${v.fileSizeMb ? `<span class="meta-tag">${v.fileSizeMb} MB</span>` : ""}
              ${qaTag}
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  const imageCards = matchedImages
    .map(
      (im) => `
      <article class="video-card" data-open-lib-image="${escapeHtml(im.id)}">
        <div class="video-thumb">
          <img src="${agentMediaUrl(im.imageUrl)}" alt="${escapeHtml(im.title)}" loading="lazy" />
          <span class="thumb-badge-tl">${im.kind === "poster" ? "POSTER" : "ẢNH AI"} · ${escapeHtml(im.aspect)}</span>
          <span class="thumb-badge-br">${im.fileSizeKb} KB</span>
        </div>
        <div class="video-card-body">
          <div>
            <h3 class="card-title" title="${escapeHtml(im.title)}">${escapeHtml(im.title)}</h3>
            <div class="card-slug" title="${escapeHtml(im.filename)}">${escapeHtml(im.filename)}</div>
          </div>
          <div class="tag-row">
            <span class="meta-tag">${escapeHtml(IMG_STYLE_LABELS[im.artStyle] || im.artStyle)}</span>
            <span class="meta-tag">${escapeHtml(im.kind === "poster" ? "PNG 2× + HTML" : im.provider)}</span>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  const slideCards = matchedSlides
    .map((sl) => {
      const vis = getVisual(sl.theme);
      return `
        <article class="video-card" data-open-lib-slide="${escapeHtml(sl.slug)}">
          <div class="video-thumb">
            <div class="slide-thumb-card" style="background:${vis.bg};color:${vis.ink}">
              <div style="font-size:11px;font-weight:700;color:${vis.accent};">${escapeHtml(sl.deckType)}</div>
              <div class="slide-thumb-title">${escapeHtml(sl.title)}</div>
              <div style="font-size:11px;opacity:0.72;">${sl.slideCount} trang · ${escapeHtml(sl.aspect)}</div>
            </div>
            <span class="thumb-badge-tl">SLIDE · ${escapeHtml(sl.aspect)}</span>
            <span class="thumb-badge-br">${sl.slideCount} trang</span>
          </div>
          <div class="video-card-body">
            <div>
              <h3 class="card-title">${escapeHtml(sl.title)}</h3>
              <div class="card-slug">output/slides/${escapeHtml(sl.slug)}/</div>
            </div>
            <div class="tag-row">
              <span class="meta-tag">${escapeHtml(sl.theme)}</span>
              <span class="meta-tag">HTML + PDF</span>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  list.innerHTML = videoCards + slideCards + imageCards;

  list.querySelectorAll("[data-video-slug]").forEach((card) => {
    card.addEventListener("click", () => loadVideoInspector(card.dataset.videoSlug));
  });

  list.querySelectorAll("[data-open-lib-image]").forEach((card) => {
    card.addEventListener("click", () => {
      state.selectedImageId = card.dataset.openLibImage;
      switchTab("studio", { syncUrl: false });
      switchMedium("image");
    });
  });

  list.querySelectorAll("[data-open-lib-slide]").forEach((card) => {
    card.addEventListener("click", () => {
      const slug = card.dataset.openLibSlide;
      switchTab("studio", { syncUrl: false });
      switchMedium("slide", { syncUrl: false });
      loadSlideDeckOnStage(slug);
    });
  });
}

function renderInspectorBgmChips() {
  const container = $("insp-bgm-chips");
  const sel = $("insp-bgm");
  const activeVal = sel.value || "lofi-warm";
  container.innerHTML = state.options.bgmPresets
    .map(
      (p) =>
        `<button type="button" class="chip ${p === activeVal ? "active" : ""}" data-bgm-chip="${escapeHtml(
          p
        )}">${escapeHtml(p)}</button>`
    )
    .join("");
  container.querySelectorAll("[data-bgm-chip]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sel.value = btn.dataset.bgmChip;
      renderInspectorBgmChips();
    });
  });
}

async function loadVideoInspector(slug, { syncUrl = true, replace = false } = {}) {
  state.selectedVideoSlug = slug;
  renderVideosGrid();
  if (syncUrl && state.activeTab === "videos") syncRouteUrl({ replace });
  try {
    const detail = await api(`/api/videos/${encodeURIComponent(slug)}`);
    const v = detail.summary;
    if (!v) return;

    $("videos-layout").classList.add("with-inspector");
    $("video-inspector").classList.remove("hidden");

    $("insp-title").textContent = v.title;
    $("insp-meta").textContent = `${v.slug} · ${v.aspect} · ${v.sceneCount} cảnh · ${
      v.durationSec ? `${v.durationSec}s` : "chưa TTS"
    } · giọng ${v.voice}`;

    $("insp-theater").innerHTML = v.hasVideo
      ? `<video controls playsinline src="${agentMediaUrl(v.videoUrl)}"></video>`
      : `<div class="empty-state">Dự án này chưa render MP4. Bấm <b>Render lại MP4</b> bên dưới.</div>`;

    if (v.hasContactSheet) {
      $("insp-sheet").innerHTML = `<img src="${agentMediaUrl(v.contactSheetUrl)}" alt="Contact sheet ${escapeHtml(
        v.slug
      )}" />`;
    } else if (v.previews.length) {
      $("insp-sheet").innerHTML = v.previews
        .map((src) => `<img src="${agentMediaUrl(src)}" style="max-height:200px;margin:4px;" />`)
        .join("");
    } else {
      $("insp-sheet").innerHTML = `<div class="empty-state">Chưa có ảnh lưới. Bấm <b>Xuất ảnh lưới</b> bên dưới.</div>`;
    }

    $("insp-storyboard-editor").value = detail.storyboardRaw || "";
    $("insp-qa-output").classList.add("hidden");
    try {
      state.currentVideoStoryboard = JSON.parse(detail.storyboardRaw || "{}");
    } catch {
      state.currentVideoStoryboard = null;
    }
    renderInspectorSceneMedia(v.slug, state.currentVideoStoryboard);

    $("insp-bgm").value = state.options.bgmPresets.includes(v.bgmPreset)
      ? v.bgmPreset
      : "lofi-warm";
    renderInspectorBgmChips();
    $("insp-bgm-vol").value = String(v.bgmVolume ?? 0.14);
    $("insp-bgm-vol-val").textContent = String(v.bgmVolume ?? 0.14);
    $("insp-sfx").checked = v.sfxEnabled !== false;
    $("insp-loudnorm").checked = v.normalizeLoudness !== false;
    $("insp-channel-name").value = v.channelName || "Lộc Chôm Chỉa";
    $("insp-fps").value = String(v.fps === 60 ? 60 : 30);
    $("insp-show-progress").checked = v.showProgressBar !== false;
    $("insp-show-channel").checked = v.showChannelBadge !== false;
    $("insp-show-subtitles").checked = v.showSubtitles !== false;
  } catch (err) {
    toast(err.message, "err");
  }
}

function closeVideoInspector({ syncUrl = true, replace = false } = {}) {
  state.selectedVideoSlug = null;
  state.activeVideoTab = "player";
  $("videos-layout").classList.remove("with-inspector");
  $("video-inspector").classList.add("hidden");
  renderVideosGrid();
  if (syncUrl && state.activeTab === "videos") syncRouteUrl({ replace });
}

// ============================================================================
// TAB 3: MẪU PHONG CÁCH (VISUAL POSTER GALLERY)
// ============================================================================

function renderStylesGallery() {
  const grid = $("styles-grid");
  if (!state.styles.length) {
    grid.innerHTML = `<div class="empty-state">Chưa có mẫu phong cách nào. Hãy mô tả ý tưởng ở thanh Prompt phía trên để Antigravity tạo giúp bạn.</div>`;
    return;
  }

  grid.innerHTML = state.styles
    .map((s) => {
      const vis = getVisual(s.defaultTheme);
      const font = FONT_PREVIEW_STACK[s.fontPreset] || FONT_PREVIEW_STACK["folk-rounded"];
      return `
        <article class="style-poster-tile">
          <div class="style-poster-hero" style="${visualBgStyle(vis)}color:${vis.ink}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;min-width:0;">
              <span class="poster-visual-pill" style="background:${vis.pillBg};color:${vis.pillInk}">${escapeHtml(s.category)} · ${escapeHtml(s.aspect)}</span>
              <span class="poster-visual-pill" style="background:${vis.accent};color:${vis.bg}">${escapeHtml(s.bgmPreset)}</span>
            </div>
            <div class="style-poster-hero-title" style="font-family:${font}">${escapeHtml(s.name)}</div>
          </div>
          <div class="style-swatch-strip">${renderSwatchBarsHtml(styleSwatchColors(s))}</div>
          <div class="style-poster-body">
            <div class="card-slug">styles/${escapeHtml(s.id)}.md</div>
            <p class="style-desc">${escapeHtml(s.summary || "Mẫu phong cách dựng video Remotion 2D.")}</p>
            <div class="tag-row">
              <span class="meta-tag">${escapeHtml(s.defaultTheme)}</span>
              <span class="meta-tag">${escapeHtml(s.fontPreset)}</span>
              <span class="meta-tag">${escapeHtml(s.defaultVoice)}</span>
            </div>
            <div class="card-foot-actions">
              <button class="btn-create btn-xs" data-use-style="${escapeHtml(s.id)}" type="button">Dùng mẫu này</button>
              <button class="btn-ghost btn-xs" data-edit-style="${escapeHtml(s.id)}" type="button">Sửa Markdown</button>
              <button class="btn-danger btn-xs" data-del-style="${escapeHtml(s.id)}" type="button">Xoá</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  grid.querySelectorAll("[data-use-style]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedStyleId = btn.dataset.useStyle;
      const st = state.styles.find((s) => s.id === state.selectedStyleId);
      if (st) {
        if (st.aspect) $("studio-aspect").value = st.aspect;
        if (st.defaultVoice) {
          $("studio-voice").value = st.defaultVoice;
          syncVoiceLabel();
        }
        if (st.bgmPreset) $("studio-bgm").value = st.bgmPreset;
        updateInlineAudioButtons();
      }
      renderStudioStylePosters();
      renderLivePreviewMockup();
      switchTab("studio");
      $("studio-topic").focus();
      toast(`Đã chọn phong cách "${st?.name || state.selectedStyleId}".`, "ok");
    });
  });

  grid.querySelectorAll("[data-edit-style]").forEach((btn) => {
    btn.addEventListener("click", () => openStyleModal(btn.dataset.editStyle));
  });

  grid.querySelectorAll("[data-del-style]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.delStyle;
      if (!confirm(`Xoá mẫu phong cách "${id}"?`)) return;
      try {
        await api(`/api/styles/${encodeURIComponent(id)}`, { method: "DELETE" });
        toast(`Đã xoá mẫu "${id}".`, "ok");
        await bootstrap();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  });
}

function openStyleModal(id = null) {
  const existing = id ? state.styles.find((s) => s.id === id) : null;
  $("style-modal-title").textContent = existing
    ? `Chỉnh sửa Mẫu Phong Cách: ${existing.id}`
    : "Tạo Mẫu Phong Cách mới";
  $("edit-style-id").value = existing ? existing.id : "";
  $("edit-style-id").disabled = Boolean(existing);
  $("edit-style-content").value = existing
    ? existing.content
    : `---
id: mau-moi
name: Tên phong cách mới
category: explainer
defaultTheme: warm-folk
fontPreset: folk-rounded
bgmPreset: lofi-warm
defaultVoice: Hải Đăng
aspect: "9:16"
---

## 1. Tinh thần phong cách
Mô tả cảm giác và màu sắc chủ đạo của video.

## 2. Nội dung phù hợp
- **Hợp:** ...
- **Không hợp:** ...

## 3. Theme & Background xoay vòng
- ...

## 4. Typography & Chữ Việt
- ...

## 5. Vùng an toàn 9:16
- Top 0%–8%, Bottom 82%–100%, cột phải 85%–100% không đặt chữ chính.

## 6. Nhịp độ & Âm thanh
- ...

## 7. Tự kiểm trước khi render
- [ ] npm run video:check đạt 0 errors.
`;
  $("style-modal").classList.remove("hidden");
}

// ============================================================================
// TAB 4: MẪU KỊCH BẢN (CONTENT TEMPLATES)
// ============================================================================

function renderTemplatesGallery() {
  const grid = $("templates-grid");
  if (!state.contentTemplates.length) {
    grid.innerHTML = `<div class="empty-state">Chưa có mẫu kịch bản nào. Hãy nhập mô tả ở trên để Antigravity tạo nhanh giúp bạn.</div>`;
    return;
  }

  grid.innerHTML = state.contentTemplates
    .map(
      (t) => `
      <article class="tpl-card">
        <div class="tpl-head">
          <div>
            <h3 class="card-title">${escapeHtml(t.name)}</h3>
            <div class="card-slug">${escapeHtml(t.id)}.json</div>
          </div>
          <span class="meta-tag">~${t.targetDurationSec}s</span>
        </div>
        <p class="style-desc">${escapeHtml(t.description)}</p>
        <div class="tag-row">
          <span class="meta-tag">${escapeHtml(t.category)}</span>
          <span class="meta-tag">${escapeHtml(t.aspect)}</span>
          <span class="meta-tag">${escapeHtml(t.recommendedStyleId)}</span>
          <span class="meta-tag">${escapeHtml(t.recommendedVoice)}</span>
        </div>
        ${
          t.sceneBlueprint.length
            ? `<ul class="blueprint-steps">${t.sceneBlueprint
                .slice(0, 4)
                .map((b) => `<li><span class="bp-bullet"></span><span>${escapeHtml(b)}</span></li>`)
                .join("")}${
                t.sceneBlueprint.length > 4
                  ? `<li><span class="bp-bullet"></span><span>+${t.sceneBlueprint.length - 4} cảnh tiếp theo</span></li>`
                  : ""
              }</ul>`
            : ""
        }
        <div class="card-foot-actions">
          <button class="btn-create btn-xs" data-use-tpl="${escapeHtml(t.id)}" type="button">Dùng để tạo video</button>
          <button class="btn-ghost btn-xs" data-edit-tpl="${escapeHtml(t.id)}" type="button">Chỉnh sửa</button>
          <button class="btn-danger btn-xs" data-del-tpl="${escapeHtml(t.id)}" type="button">Xoá</button>
        </div>
      </article>
    `
    )
    .join("");

  grid.querySelectorAll("[data-use-tpl]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tpl = state.contentTemplates.find((t) => t.id === btn.dataset.useTpl);
      if (!tpl) return;
      state.selectedTemplateId = tpl.id;
      setDurationSelect(tpl.targetDurationSec || 60);
      if (tpl.aspect) $("studio-aspect").value = tpl.aspect;
      if (tpl.recommendedVoice) {
        $("studio-voice").value = tpl.recommendedVoice;
        syncVoiceLabel();
      }
      if (tpl.recommendedBgm) $("studio-bgm").value = tpl.recommendedBgm;
      updateInlineAudioButtons();
      if (
        tpl.recommendedStyleId &&
        state.styles.some((s) => s.id === tpl.recommendedStyleId)
      ) {
        state.selectedStyleId = tpl.recommendedStyleId;
      }
      renderStudioStylePosters();
      renderStudioTemplateChips();
      renderLivePreviewMockup();
      switchTab("studio");
      $("studio-topic").focus();
      toast(`Đã chọn kịch bản "${tpl.name}".`, "ok");
    });
  });

  grid.querySelectorAll("[data-edit-tpl]").forEach((btn) => {
    btn.addEventListener("click", () => openTemplateModal(btn.dataset.editTpl));
  });

  grid.querySelectorAll("[data-del-tpl]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.delTpl;
      if (!confirm(`Xoá mẫu kịch bản "${id}"?`)) return;
      try {
        await api(`/api/content-templates/${encodeURIComponent(id)}`, { method: "DELETE" });
        toast(`Đã xoá mẫu kịch bản "${id}".`, "ok");
        await bootstrap();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  });
}

function openTemplateModal(id = null) {
  const existing = id ? state.contentTemplates.find((t) => t.id === id) : null;
  $("tpl-modal-title").textContent = existing
    ? `Chỉnh sửa Mẫu Kịch Bản: ${existing.id}`
    : "Tạo Mẫu Kịch Bản mới";
  $("edit-tpl-id").value = existing ? existing.id : "";
  $("edit-tpl-id").disabled = Boolean(existing);
  $("edit-tpl-name").value = existing ? existing.name : "";
  $("edit-tpl-category").value = existing ? existing.category : "explainer";
  $("edit-tpl-duration").value = String(existing ? existing.targetDurationSec : 60);
  if (existing?.recommendedStyleId) $("edit-tpl-style").value = existing.recommendedStyleId;
  $("edit-tpl-desc").value = existing ? existing.description : "";
  $("edit-tpl-blueprint").value = existing ? existing.sceneBlueprint.join("\n") : "";
  $("edit-tpl-prompt").value = existing
    ? existing.promptTemplate
    : `Hãy tạo video khoảng {{duration}} giây về chủ đề: "{{topic}}".\nĐối tượng: {{audience}}.\nGhi chú: {{notes}}`;
  $("tpl-modal").classList.remove("hidden");
}

// ============================================================================
// JOBS DRAWER
// ============================================================================

function openJobsDrawer(selectJobId = null) {
  $("jobs-drawer").classList.remove("hidden");
  renderJobsDrawerList();
  const target = selectJobId || state.drawerJobId || state.jobs[0]?.id;
  if (target) selectDrawerJob(target);
}

function closeJobsDrawer() {
  $("jobs-drawer").classList.add("hidden");
  if (state.drawerEventSource) {
    state.drawerEventSource.close();
    state.drawerEventSource = null;
  }
}

function formatConsoleLog(raw) {
  if (!raw) return "";
  return String(raw)
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => {
      if (!line.includes("\r")) return line;
      const parts = line.split("\r").filter((p) => p.length > 0);
      return parts.length ? parts[parts.length - 1] : "";
    })
    .join("\n");
}

function formatTraceInlineMarkdown(raw) {
  let html = escapeHtml(raw);
  // Convert markdown links [label](url) safely to readable inline code/text
  html = html.replace(/\[([^\]]+)\]\((?:file:\/\/\/[^)]+|https?:\/\/[^)]+)\)/g, "<code>$1</code>");
  html = html.replace(/`([^`\n]+)`/g, "<code>$1</code>");
  html = html.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
  return html;
}

function formatTraceMarkdown(raw) {
  const lines = String(raw || "")
    .replace(/\r\n/g, "\n")
    .split("\n");
  const blocks = [];
  let listType = null;
  let listItems = [];

  const flushList = () => {
    if (!listType || !listItems.length) return;
    blocks.push(`<${listType}>${listItems.map((it) => `<li>${it}</li>`).join("")}</${listType}>`);
    listType = null;
    listItems = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }
    const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      flushList();
      blocks.push(`<h4>${formatTraceInlineMarkdown(headingMatch[1])}</h4>`);
      continue;
    }
    const ulMatch = line.match(/^[-*•]\s+(.+)$/);
    if (ulMatch) {
      if (listType && listType !== "ul") flushList();
      listType = "ul";
      listItems.push(formatTraceInlineMarkdown(ulMatch[1]));
      continue;
    }
    const olMatch = line.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (listType && listType !== "ol") flushList();
      listType = "ol";
      listItems.push(formatTraceInlineMarkdown(olMatch[1]));
      continue;
    }
    if (/^\|[\s:|-]+\|$/.test(line)) {
      continue;
    }
    if (line.startsWith("|") && line.endsWith("|")) {
      flushList();
      const cells = line
        .slice(1, -1)
        .split("|")
        .map((c) => formatTraceInlineMarkdown(c.trim()))
        .filter(Boolean);
      if (cells.length) blocks.push(`<p>${cells.join(" · ")}</p>`);
      continue;
    }
    flushList();
    blocks.push(`<p>${formatTraceInlineMarkdown(line)}</p>`);
  }
  flushList();
  return blocks.join("");
}

function resolveResponseDetail(job, ev) {
  const detail = typeof ev.detail === "string" ? ev.detail.trim() : "";
  if (
    ev.kind !== "response" ||
    ev.state !== "done" ||
    !detail ||
    detail.length > 265 ||
    !job.logs
  ) {
    return detail;
  }
  const logs = formatConsoleLog(job.logs);
  const hit = logs.indexOf(detail);
  if (hit < 0) return detail;

  const before = logs.slice(0, hit);
  const startMarkers = ["\n  ✓ ", "\n  ▸ ", "\n[Antigravity]", "\n[Bước ", "\n$ npm "];
  let start = 0;
  for (const m of startMarkers) {
    const idx = before.lastIndexOf(m);
    if (idx >= 0) {
      const nl = before.indexOf("\n", idx + 1);
      if (nl >= 0 && nl + 1 > start) start = nl + 1;
    }
  }

  const after = logs.slice(hit + detail.length);
  const endMarkers = [
    "\n[Antigravity CLI]",
    "\n  ▸ ",
    "\n  ✓ ",
    "\n[Bước ",
    "\n[Hoàn tất]",
    "\n[ERROR]",
    "\n$ npm ",
  ];
  let endOffset = after.length;
  for (const m of endMarkers) {
    const idx = after.indexOf(m);
    if (idx >= 0 && idx < endOffset) endOffset = idx;
  }

  const recovered = logs.slice(start, hit + detail.length + endOffset).trim();
  if (recovered.length > detail.length && recovered.length <= 6000) {
    return recovered;
  }
  return detail;
}

function renderJobsDrawerList() {
  const list = $("jobs-list");
  if (!state.jobs.length) {
    list.innerHTML = `<div class="empty-state">Chưa có tiến trình nào.</div>`;
    return;
  }
  list.innerHTML = state.jobs
    .map((j) => {
      const b = statusBadgeMeta(j.status, j.queuePosition);
      return `
        <button type="button" class="job-row ${
          j.id === state.drawerJobId ? "active" : ""
        }" data-drawer-job="${escapeHtml(j.id)}" title="${escapeHtml(j.title)}">
          <div class="job-row-top">
            <span class="job-row-title">${escapeHtml(j.title)}</span>
            <span class="badge ${b.cls}">${b.text}</span>
          </div>
          <div class="job-row-meta">${escapeHtml(j.engine)} · ${fmtTime(j.createdAt)}</div>
        </button>
      `;
    })
    .join("");

  list.querySelectorAll("[data-drawer-job]").forEach((btn) => {
    btn.addEventListener("click", () => selectDrawerJob(btn.dataset.drawerJob));
  });
}

function renderDrawerTrace(job) {
  const feed = $("drawer-job-trace");
  if (!feed) return;
  const events = Array.isArray(job.events) ? job.events : [];
  if (!events.length) {
    feed.innerHTML = `<div class="empty-state">${
      isJobLive(job.status)
        ? "Đang khởi chạy tiến trình — chi tiết từng bước đọc/ghi file của Antigravity sẽ hiện trực tiếp tại đây…"
        : "Tiến trình này chưa có dữ liệu chi tiết từng bước (xem tab <b>Nhật ký gốc</b> để đọc toàn bộ log)."
    }</div>`;
    return;
  }

  feed.innerHTML = events
    .map((ev) => {
      const metaParts = [];
      if (ev.durationSec !== undefined) metaParts.push(`${ev.durationSec}s`);
      if (ev.tokens) metaParts.push(`${(ev.tokens / 1000).toFixed(1)}k tok`);
      const isResponse = ev.kind === "response";
      const resolvedDetail = isResponse ? resolveResponseDetail(job, ev) : ev.detail;
      const detailHtml = resolvedDetail
        ? isResponse
          ? `<div class="trace-detail trace-detail-prose">${formatTraceMarkdown(resolvedDetail)}</div>`
          : `<div class="trace-detail">${escapeHtml(resolvedDetail)}</div>`
        : "";
      return `
        <div class="trace-item ${escapeHtml(ev.state || "done")}">
          <span class="trace-dot"></span>
          <div class="trace-body">
            <div class="trace-top">
              <span class="trace-title">${escapeHtml(ev.title)}</span>
              ${metaParts.length ? `<span class="trace-meta">${escapeHtml(metaParts.join(" · "))}</span>` : ""}
            </div>
            ${detailHtml}
          </div>
        </div>
      `;
    })
    .join("");
  feed.scrollTop = feed.scrollHeight;
}

function setDrawerSubTab(tab) {
  state.drawerTab = tab;
  document.querySelectorAll("[data-dtab]").forEach((b) =>
    b.classList.toggle("active", b.dataset.dtab === tab)
  );
  $("drawer-job-trace").classList.toggle("hidden", tab !== "trace");
  $("drawer-job-log").classList.toggle("hidden", tab !== "raw");
}

function selectDrawerJob(id) {
  state.drawerJobId = id;
  renderJobsDrawerList();
  if (state.drawerEventSource) {
    state.drawerEventSource.close();
    state.drawerEventSource = null;
  }
  const job = state.jobs.find((j) => j.id === id);
  if (!job) return;

  const updateDrawerPane = (j) => {
    $("drawer-job-title").textContent = j.title;
    const badgeEl = $("drawer-job-status");
    if (badgeEl) {
      const b = statusBadgeMeta(j.status, j.queuePosition);
      badgeEl.className = `badge ${b.cls}`;
      badgeEl.textContent = b.text;
    }
    $("drawer-job-meta").textContent = `${j.engine}${j.model ? ` · ${j.model}` : ""} · ${fmtTime(
      j.createdAt
    )}`;
    $("btn-cancel-drawer-job").classList.toggle("hidden", !isJobLive(j.status));
    $("btn-cancel-drawer-job").textContent =
      j.status === "queued" ? "Bỏ khỏi hàng đợi" : "Hủy tiến trình";
    const prevWrap = $("drawer-job-preview");
    const prevLink = $("drawer-job-preview-link");
    const prevBtn = $("drawer-job-preview-btn");
    if (prevWrap && prevLink) {
      if (j.previewImageUrl) {
        const mediaUrl = agentMediaUrl(j.previewImageUrl);
        prevWrap.classList.remove("hidden");
        prevLink.href = mediaUrl;
        prevLink.innerHTML = `<img id="drawer-job-preview-img" src="${escapeHtml(mediaUrl)}" alt="Khung hình xem trước của tiến trình" />`;
        if (prevBtn) prevBtn.href = mediaUrl;
      } else {
        prevWrap.classList.add("hidden");
        prevLink.innerHTML = "";
      }
    }
    renderDrawerTrace(j);
    const pre = $("drawer-job-log");
    pre.textContent = formatConsoleLog(j.logs) || "Đang khởi chạy…";
    pre.scrollTop = pre.scrollHeight;
  };

  setDrawerSubTab(Array.isArray(job.events) && job.events.length ? "trace" : state.drawerTab);
  updateDrawerPane(job);

  if (isJobLive(job.status)) {
    const es = new EventSource(
      agentMediaUrl(`/api/jobs/${encodeURIComponent(id)}/stream`)
    );
    state.drawerEventSource = es;
    es.onmessage = (ev) => {
      try {
        const updated = JSON.parse(ev.data);
        upsertJob(updated);
        updateDrawerPane(updated);
        if (!isJobLive(updated.status)) {
          es.close();
          state.drawerEventSource = null;
          onJobFinished(updated);
        }
      } catch {
        // ignore
      }
    };
  }
}

// ============================================================================
// WIRE EVENTS
// ============================================================================

document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    if (tab === "videos" && state.activeTab === "videos" && state.selectedVideoSlug) {
      closeVideoInspector();
      return;
    }
    switchTab(tab);
  });
});

document.querySelectorAll("[data-jump]").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.jump));
});

document.querySelectorAll("[data-stage]").forEach((btn) => {
  btn.addEventListener("click", () => switchStagePane(btn.dataset.stage));
});

document.querySelectorAll("[data-medium]").forEach((btn) => {
  btn.addEventListener("click", () => switchMedium(btn.dataset.medium));
});

document.querySelectorAll("[data-skin]").forEach((btn) => {
  btn.addEventListener("click", () => applyStudioSkin(btn.dataset.skin));
});

document.querySelectorAll("[data-lib-filter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    setLibraryFilter(btn.dataset.libFilter || "all");
  });
});

$("btn-toggle-style-drawer")?.addEventListener("click", () => {
  const drawer = $("studio-style-picker");
  const trigger = $("btn-toggle-style-drawer");
  if (!drawer || !trigger) return;
  const open = drawer.classList.toggle("open");
  trigger.setAttribute("aria-expanded", String(open));
});

$("btn-mobile-nav")?.addEventListener("click", () => {
  const isOpen = $("app-sidebar")?.classList.contains("mobile-open");
  setMobileNavOpen(!isOpen);
});
$("sidebar-scrim")?.addEventListener("click", () => setMobileNavOpen(false));
$("btn-mobile-jobs")?.addEventListener("click", () => openJobsDrawer());
$("btn-img-open-api")?.addEventListener("click", openMediaSettingsModal);

$("btn-refresh-ag").addEventListener("click", async () => {
  toast("Đang làm mới kết nối Antigravity…");
  await bootstrap(true);
});

$("studio-engine").addEventListener("change", syncDefaultModelLabel);

$("btn-toggle-advanced").addEventListener("click", () => {
  const drawer = $("studio-advanced-drawer");
  const isOpen = drawer.classList.toggle("hidden") === false;
  $("btn-toggle-advanced").classList.toggle("active", isOpen);
  $("btn-toggle-advanced").setAttribute("aria-expanded", String(isOpen));
});

[
  "studio-topic",
  "studio-aspect",
  "studio-duration",
  "studio-voice",
  "studio-bgm",
  "studio-sfx",
  "studio-show-progress",
  "studio-show-channel",
  "studio-show-subtitles",
  "studio-channel-name",
  "studio-fps",
].forEach((id) => {
  $(id)?.addEventListener("input", renderLivePreviewMockup);
  $(id)?.addEventListener("change", renderLivePreviewMockup);
});

$("studio-topic").addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    runCreateVideo();
  }
});

$("btn-compile-prompt").addEventListener("click", async () => {
  try {
    await compileStudioPrompt();
    toast("Đã biên soạn Prompt sẵn sàng.", "ok");
  } catch (err) {
    toast(err.message, "err");
  }
});

$("btn-copy-prompt").addEventListener("click", async () => {
  let text = $("studio-compiled-prompt").value.trim();
  if (!text) {
    const compiled = await compileStudioPrompt();
    if (!compiled) return;
    text = compiled.prompt;
  }
  await navigator.clipboard.writeText(text);
  toast("Đã sao chép Prompt vào clipboard.", "ok");
});

$("btn-run-create-video").addEventListener("click", runCreateVideo);

$("btn-cancel-live-job").addEventListener("click", async () => {
  if (!state.activeJobId) return;
  await api(`/api/jobs/${encodeURIComponent(state.activeJobId)}/cancel`, { method: "POST" });
  toast("Đã hủy tiến trình.", "ok");
});

$("btn-open-created-video").addEventListener("click", () => {
  const btn = $("btn-open-created-video");
  const slug = btn.dataset.slug;
  const kind = btn.dataset.kind;
  if (!slug) return;
  if (kind === "create-slide" || kind === "revise-slide") {
    switchTab("studio", { syncUrl: false });
    switchMedium("slide", { syncUrl: false });
    loadSlideDeckOnStage(slug);
    return;
  }
  if (kind === "create-poster" || kind === "revise-poster") {
    state.selectedImageId = slug;
    switchTab("studio", { syncUrl: false });
    switchMedium("image");
    return;
  }
  switchTab("videos", { syncUrl: false });
  loadVideoInspector(slug);
});

// Videos tab
$("video-search").addEventListener("input", renderVideosGrid);
$("btn-refresh-videos").addEventListener("click", () => bootstrap(false));
$("btn-close-inspector").addEventListener("click", () => closeVideoInspector());

document.querySelectorAll("[data-vtab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    switchVideoInspectorTab(btn.dataset.vtab);
  });
});

$("insp-bgm-vol").addEventListener("input", (e) => {
  $("insp-bgm-vol-val").textContent = e.target.value;
});

$("btn-save-storyboard").addEventListener("click", async () => {
  if (!state.selectedVideoSlug) return;
  try {
    await api(`/api/videos/${encodeURIComponent(state.selectedVideoSlug)}/storyboard`, {
      method: "PUT",
      body: JSON.stringify({ storyboardRaw: $("insp-storyboard-editor").value }),
    });
    toast("Đã lưu Storyboard.", "ok");
    await bootstrap(false);
  } catch (err) {
    toast(err.message, "err");
  }
});

$("btn-run-qa").addEventListener("click", async () => {
  if (!state.selectedVideoSlug) return;
  try {
    const { report } = await api(
      `/api/videos/${encodeURIComponent(state.selectedVideoSlug)}/check`,
      { method: "POST" }
    );
    const out = $("insp-qa-output");
    out.classList.remove("hidden");
    out.textContent = !report.issues.length
      ? `PASS — 0 lỗi, 0 cảnh báo cho "${report.slug}".`
      : report.issues
          .map((i) => `[${i.severity.toUpperCase()}] (${i.sceneId}) ${i.code}: ${i.message}`)
          .join("\n");
  } catch (err) {
    toast(err.message, "err");
  }
});

async function saveInspectorDisplaySettings(rerender) {
  if (!state.selectedVideoSlug) return;
  try {
    const res = await api(
      `/api/videos/${encodeURIComponent(state.selectedVideoSlug)}/settings`,
      {
        method: "PATCH",
        body: JSON.stringify({
          channelName: $("insp-channel-name").value.trim() || undefined,
          fps: Number($("insp-fps").value) || 30,
          showProgressBar: $("insp-show-progress").checked,
          showChannelBadge: $("insp-show-channel").checked,
          showSubtitles: $("insp-show-subtitles").checked,
          rerender,
        }),
      }
    );
    if (rerender && res.job) {
      toast("Đã lưu cấu hình hiển thị & bắt đầu render lại MP4!", "ok");
      upsertJob(res.job);
      openJobsDrawer(res.job.id);
    } else {
      toast("Đã lưu cấu hình hiển thị vào storyboard.json.", "ok");
      await bootstrap(false);
    }
  } catch (err) {
    toast(err.message, "err");
  }
}

$("btn-save-display-settings").addEventListener("click", () =>
  saveInspectorDisplaySettings(false)
);
$("btn-save-rerender-display").addEventListener("click", () =>
  saveInspectorDisplaySettings(true)
);

$("btn-remix-audio").addEventListener("click", async () => {
  if (!state.selectedVideoSlug) return;
  try {
    const { job } = await api(
      `/api/videos/${encodeURIComponent(state.selectedVideoSlug)}/remix-audio`,
      {
        method: "POST",
        body: JSON.stringify({
          bgmPreset: $("insp-bgm").value,
          bgmVolume: Number($("insp-bgm-vol").value),
          sfxEnabled: $("insp-sfx").checked,
          normalizeLoudness: $("insp-loudnorm").checked,
          save: true,
        }),
      }
    );
    toast("Đang remix âm thanh (~2s)…", "ok");
    upsertJob(job);
    openJobsDrawer(job.id);
  } catch (err) {
    toast(err.message, "err");
  }
});

document.querySelectorAll("[data-vaction]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    if (!state.selectedVideoSlug) return;
    try {
      const { job } = await api(
        `/api/videos/${encodeURIComponent(state.selectedVideoSlug)}/action`,
        { method: "POST", body: JSON.stringify({ action: btn.dataset.vaction }) }
      );
      toast(`Đang chạy: ${job.title}`, "ok");
      upsertJob(job);
      openJobsDrawer(job.id);
    } catch (err) {
      toast(err.message, "err");
    }
  });
});

$("btn-revise-video").addEventListener("click", async () => {
  if (!state.selectedVideoSlug) return;
  const instruction = $("insp-revise-prompt").value.trim();
  if (!instruction) {
    toast("Hãy nhập yêu cầu chỉnh sửa video.", "err");
    return;
  }
  try {
    const { job } = await api(
      `/api/videos/${encodeURIComponent(state.selectedVideoSlug)}/revise`,
      {
        method: "POST",
        body: JSON.stringify({
          instruction,
          engine: $("studio-engine").value,
          model: $("studio-model").value,
          ttsOffline: $("studio-offline").checked,
        }),
      }
    );
    $("insp-revise-prompt").value = "";
    toast("Đã gửi yêu cầu sửa video tới Antigravity!", "ok");
    upsertJob(job);
    openJobsDrawer(job.id);
  } catch (err) {
    toast(err.message, "err");
  }
});

$("btn-delete-video").addEventListener("click", async () => {
  if (!state.selectedVideoSlug) return;
  if (!confirm(`Xoá vĩnh viễn dự án và video "${state.selectedVideoSlug}"?`)) return;
  try {
    await api(`/api/videos/${encodeURIComponent(state.selectedVideoSlug)}`, {
      method: "DELETE",
    });
    toast(`Đã xoá dự án "${state.selectedVideoSlug}".`, "ok");
    closeVideoInspector();
    await bootstrap(false);
  } catch (err) {
    toast(err.message, "err");
  }
});

// Styles tab
$("btn-new-style-manual").addEventListener("click", () => openStyleModal(null));
$("btn-close-style-modal").addEventListener("click", () =>
  $("style-modal").classList.add("hidden")
);
$("btn-save-style").addEventListener("click", async () => {
  const id = $("edit-style-id").value.trim();
  const content = $("edit-style-content").value;
  if (!id) {
    toast("Vui lòng nhập Style ID.", "err");
    return;
  }
  try {
    const method = $("edit-style-id").disabled ? "PUT" : "POST";
    const url =
      method === "PUT" ? `/api/styles/${encodeURIComponent(id)}` : "/api/styles";
    await api(url, { method, body: JSON.stringify({ id, content }) });
    $("style-modal").classList.add("hidden");
    toast(`Đã lưu phong cách "${id}".`, "ok");
    await bootstrap(false);
  } catch (err) {
    toast(err.message, "err");
  }
});

$("btn-gen-style").addEventListener("click", async () => {
  const prompt = $("gen-style-prompt").value.trim();
  const suggestedId = $("gen-style-id").value.trim() || undefined;
  if (!prompt) {
    toast("Hãy nhập mô tả mẫu phong cách bạn muốn tạo.", "err");
    $("gen-style-prompt").focus();
    return;
  }
  try {
    const { job } = await api("/api/styles/generate", {
      method: "POST",
      body: JSON.stringify({
        prompt,
        suggestedId,
        engine: $("studio-engine").value,
        model: $("studio-model").value,
      }),
    });
    $("gen-style-prompt").value = "";
    $("gen-style-id").value = "";
    toast("Antigravity đang tạo mẫu phong cách mới…", "ok");
    upsertJob(job);
    openJobsDrawer(job.id);
  } catch (err) {
    toast(err.message, "err");
  }
});

// Style Creator 3-mode switcher (Prompt | Link TikTok/YT/FB | Upload File)
const STYLE_MODE_HINTS = {
  prompt: 'Mô tả phong cách bạn muốn, Antigravity sẽ tự viết chuẩn <code>styles/*.md</code>',
  url: 'Hỗ trợ link TikTok, YouTube, YouTube Shorts, Facebook Reels — tự tải về ổ D, tách 16 khung hình cho Antigravity học phong cách',
  file: 'Tải lên file .mp4 / .mov / .webm từ máy — video gốc tự dọn sau khi tách 16 khung hình',
};

document.querySelectorAll("[data-style-mode]").forEach((btn) => {
  btn.addEventListener("click", () => {
    setStyleCreatorMode(btn.dataset.styleMode);
  });
});

$("btn-gen-style-url").addEventListener("click", async () => {
  const url = $("gen-style-url").value.trim();
  const suggestedId = $("gen-style-url-id").value.trim() || undefined;
  const notes = $("gen-style-url-notes").value.trim() || undefined;
  if (!url) {
    toast("Vui lòng dán link video TikTok, YouTube hoặc Facebook.", "err");
    $("gen-style-url").focus();
    return;
  }
  const btn = $("btn-gen-style-url");
  btn.disabled = true;
  try {
    const { job } = await api("/api/styles/from-video", {
      method: "POST",
      body: JSON.stringify({
        url,
        notes,
        suggestedId,
        engine: $("studio-engine").value,
        model: $("studio-model").value,
      }),
    });
    $("gen-style-url").value = "";
    $("gen-style-url-id").value = "";
    $("gen-style-url-notes").value = "";
    toast("Đang tải video mẫu & trích xuất 16 khung hình cho Antigravity…", "ok");
    upsertJob(job);
    openJobsDrawer(job.id);
  } catch (err) {
    toast(err.message, "err");
  } finally {
    btn.disabled = false;
  }
});

function setSelectedStyleVideoFile(file) {
  state.selectedStyleVideoFile = file || null;
  const dz = $("style-video-dropzone");
  if (!file) {
    dz.classList.remove("has-file");
    $("dropzone-file-label").textContent =
      "Kéo thả file video vào đây hoặc bấm để chọn (.mp4, .mov, .webm · tối đa 250 MB)";
    $("dropzone-file-sub").textContent =
      "Video sẽ được tách thành bảng 16 khung hình 4×4 trên ổ D để Antigravity học màu sắc, font chữ và bố cục.";
    return;
  }
  const mb = (file.size / (1024 * 1024)).toFixed(1);
  dz.classList.add("has-file");
  $("dropzone-file-label").textContent = `Đã chọn: ${file.name} (${mb} MB)`;
  $("dropzone-file-sub").textContent =
    'Bấm "Tải lên & Tạo mẫu" bên dưới để trích xuất 16 khung hình và giao cho Antigravity phân tích.';
}

const styleDropzone = $("style-video-dropzone");
const styleFileInput = $("style-video-file-input");

styleDropzone.addEventListener("click", () => styleFileInput.click());
styleDropzone.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    styleFileInput.click();
  }
});
styleFileInput.addEventListener("change", () => {
  if (styleFileInput.files?.[0]) setSelectedStyleVideoFile(styleFileInput.files[0]);
});
styleDropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  styleDropzone.classList.add("dragover");
});
styleDropzone.addEventListener("dragleave", () => {
  styleDropzone.classList.remove("dragover");
});
styleDropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  styleDropzone.classList.remove("dragover");
  const file = e.dataTransfer?.files?.[0];
  if (file) setSelectedStyleVideoFile(file);
});

$("btn-gen-style-file").addEventListener("click", async () => {
  const file = state.selectedStyleVideoFile;
  if (!file) {
    toast("Vui lòng chọn hoặc kéo thả file video mẫu trước.", "err");
    styleFileInput.click();
    return;
  }
  if (file.size > 250 * 1024 * 1024) {
    toast("File video vượt quá giới hạn 250 MB.", "err");
    return;
  }

  const btn = $("btn-gen-style-file");
  btn.disabled = true;
  const origLabel = btn.textContent;
  btn.textContent = "Đang tải lên…";

  try {
    const upRes = await fetch(agentUrl("/api/styles/upload-video"), {
      method: "POST",
      headers: agentHeaders({
        "Content-Type": "application/octet-stream",
        "x-filename": encodeURIComponent(file.name),
      }),
      body: file,
    });
    const upData = await upRes.json().catch(() => ({}));
    if (!upRes.ok) {
      throw new Error(upData.error || `Tải file thất bại (${upRes.status})`);
    }

    const { job } = await api("/api/styles/from-video", {
      method: "POST",
      body: JSON.stringify({
        uploadedRefId: upData.refId,
        notes: $("gen-style-file-notes").value.trim() || undefined,
        suggestedId: $("gen-style-file-id").value.trim() || undefined,
        engine: $("studio-engine").value,
        model: $("studio-model").value,
      }),
    });

    setSelectedStyleVideoFile(null);
    styleFileInput.value = "";
    $("gen-style-file-notes").value = "";
    $("gen-style-file-id").value = "";
    toast("Đã tải video lên ổ D! Đang tách 16 khung hình cho Antigravity…", "ok");
    upsertJob(job);
    openJobsDrawer(job.id);
  } catch (err) {
    toast(err.message, "err");
  } finally {
    btn.disabled = false;
    btn.textContent = origLabel;
  }
});

// Templates tab
$("btn-new-tpl-manual").addEventListener("click", () => openTemplateModal(null));
$("btn-close-tpl-modal").addEventListener("click", () =>
  $("tpl-modal").classList.add("hidden")
);
$("btn-save-tpl").addEventListener("click", async () => {
  const id = $("edit-tpl-id").value.trim();
  const name = $("edit-tpl-name").value.trim();
  if (!name) {
    toast("Vui lòng nhập tên mẫu kịch bản.", "err");
    return;
  }
  const payload = {
    id,
    name,
    category: $("edit-tpl-category").value.trim() || "explainer",
    targetDurationSec: Number($("edit-tpl-duration").value) || 60,
    recommendedStyleId: $("edit-tpl-style").value || "warm-folk-2d",
    recommendedVoice: state.workspace?.defaultVoice || "Hải Đăng",
    recommendedBgm: "lofi-warm",
    aspect: "9:16",
    description: $("edit-tpl-desc").value.trim(),
    sceneBlueprint: $("edit-tpl-blueprint")
      .value.split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean),
    promptTemplate: $("edit-tpl-prompt").value.trim(),
  };
  try {
    const method = $("edit-tpl-id").disabled ? "PUT" : "POST";
    const url =
      method === "PUT"
        ? `/api/content-templates/${encodeURIComponent(id)}`
        : "/api/content-templates";
    await api(url, { method, body: JSON.stringify(payload) });
    $("tpl-modal").classList.add("hidden");
    toast("Đã lưu mẫu kịch bản.", "ok");
    await bootstrap(false);
  } catch (err) {
    toast(err.message, "err");
  }
});

$("btn-gen-tpl").addEventListener("click", async () => {
  const prompt = $("gen-tpl-prompt").value.trim();
  const suggestedId = $("gen-tpl-id").value.trim() || undefined;
  if (!prompt) {
    toast("Hãy nhập mô tả mẫu kịch bản bạn muốn tạo.", "err");
    $("gen-tpl-prompt").focus();
    return;
  }
  try {
    const { job } = await api("/api/content-templates/generate", {
      method: "POST",
      body: JSON.stringify({
        prompt,
        suggestedId,
        engine: $("studio-engine").value,
        model: $("studio-model").value,
      }),
    });
    $("gen-tpl-prompt").value = "";
    $("gen-tpl-id").value = "";
    toast("Antigravity đang tạo mẫu kịch bản mới…", "ok");
    upsertJob(job);
    openJobsDrawer(job.id);
  } catch (err) {
    toast(err.message, "err");
  }
});

// Jobs Drawer
$("btn-open-jobs").addEventListener("click", () => openJobsDrawer());
$("btn-inspect-live-job")?.addEventListener("click", () => {
  if (state.activeJobId) openJobsDrawer(state.activeJobId);
  else openJobsDrawer();
});
document.querySelectorAll("[data-dtab]").forEach((btn) => {
  btn.addEventListener("click", () => setDrawerSubTab(btn.dataset.dtab));
});
$("btn-close-jobs").addEventListener("click", closeJobsDrawer);
$("jobs-drawer").addEventListener("click", (e) => {
  if (e.target === $("jobs-drawer")) closeJobsDrawer();
});
$("btn-cancel-drawer-job").addEventListener("click", async () => {
  if (!state.drawerJobId) return;
  await api(`/api/jobs/${encodeURIComponent(state.drawerJobId)}/cancel`, { method: "POST" });
  toast("Đã hủy tiến trình.", "ok");
});

$("btn-duration-picker").addEventListener("click", (e) => {
  e.stopPropagation();
  const isOpen = !$("duration-popover").classList.contains("hidden");
  if (isOpen) closeDurationPopover();
  else openDurationPopover();
});

document.querySelectorAll(".dur-chip").forEach((btn) => {
  btn.addEventListener("click", () => {
    setDurationSelect(Number(btn.dataset.dur));
    renderLivePreviewMockup();
    closeDurationPopover();
  });
});

function applyCustomDurationFromInput() {
  const parsed = parseDurationInput($("custom-duration-input").value);
  if (!parsed) {
    toast("Thời lượng hợp lệ từ 10 giây đến 15 phút (VD: 75, 1:30, 10:00, 10p).", "err");
    return;
  }
  setDurationSelect(parsed);
  renderLivePreviewMockup();
  closeDurationPopover();
  toast(`Đã đặt thời lượng: ${formatDurationShort(parsed)}`, "ok");
}

$("btn-apply-custom-duration").addEventListener("click", applyCustomDurationFromInput);
$("custom-duration-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    applyCustomDurationFromInput();
  }
});

$("custom-duration-input").addEventListener("input", () => {
  const parsed = parseDurationInput($("custom-duration-input").value);
  $("dur-estimate").textContent = parsed
    ? formatDurationEstimate(parsed)
    : "Nhập số giây (VD: 90), mm:ss (VD: 10:00) hoặc phút (VD: 10p)";
});

$("btn-voice-picker").addEventListener("click", (e) => {
  e.stopPropagation();
  const isOpen = !$("voice-popover").classList.contains("hidden");
  if (isOpen) closeVoicePopover();
  else openVoicePopover();
});

$("btn-play-current-voice").addEventListener("click", (e) => {
  e.stopPropagation();
  const voice = $("studio-voice").value || "Hải Đăng";
  togglePlayVoiceDemo(voice);
});

$("btn-play-current-bgm").addEventListener("click", (e) => {
  e.stopPropagation();
  togglePlayBgmDemo($("studio-bgm").value);
});

$("studio-bgm").addEventListener("change", () => {
  updateInlineAudioButtons();
});

document.addEventListener("click", (e) => {
  const vPop = $("voice-popover");
  if (
    !vPop.classList.contains("hidden") &&
    !vPop.contains(e.target) &&
    !$("btn-voice-picker").contains(e.target)
  ) {
    closeVoicePopover();
  }
  const dPop = $("duration-popover");
  if (
    !dPop.classList.contains("hidden") &&
    !dPop.contains(e.target) &&
    !$("btn-duration-picker").contains(e.target)
  ) {
    closeDurationPopover();
  }
});

// Close modals on Escape key
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeVoicePopover();
    closeDurationPopover();
    $("style-modal").classList.add("hidden");
    $("tpl-modal").classList.add("hidden");
    $("media-settings-modal")?.classList.add("hidden");
    $("agent-connect-modal")?.classList.add("hidden");
    closeJobsDrawer();
  }
});

// ============================================================================
// 5-MODE VIDEO SWITCHER, STAGED MEDIA UPLOADS, SCENE MEDIA MANAGER & API MODAL
// ============================================================================

function setVideoMode(mode, opts = {}) {
  if (!VIDEO_MODE_META[mode]) mode = "2d-svg";
  state.selectedVideoMode = mode;
  document.querySelectorAll("[data-vmode]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.vmode === mode);
  });

  const meta = VIDEO_MODE_META[mode];
  const descEl = $("studio-mode-desc");
  if (descEl) descEl.textContent = meta.desc;

  const optBar = $("studio-mode-options");
  const showBar = mode !== "2d-svg";
  optBar?.classList.toggle("hidden", !showBar);
  $("mode-opt-storybook")?.classList.toggle("hidden", mode !== "ai-storybook");
  $("mode-opt-3d")?.classList.toggle("hidden", mode !== "3d-motion");
  $("mode-opt-broll")?.classList.toggle("hidden", mode !== "broll-footage");
  $("mode-opt-25d")?.classList.toggle("hidden", mode !== "25d-lottie");

  if (!opts.skipAutoStyle && meta.defaultStyle) {
    const match = state.styles.find((s) => s.id === meta.defaultStyle);
    if (match) {
      state.selectedStyleId = match.id;
      if (match.defaultVoice) {
        $("studio-voice").value = match.defaultVoice;
        syncVoiceLabel();
      }
      if (match.bgmPreset) $("studio-bgm").value = match.bgmPreset;
      updateInlineAudioButtons();
      renderStudioStylePosters();
    }
  }
  renderLivePreviewMockup();
}

function formatAttachedDocMeta(doc) {
  if (doc.charCount > 0) {
    if (doc.charCount >= 1000) {
      return `${(doc.charCount / 1000).toFixed(1)}k ký tự`;
    }
    return `${doc.charCount} ký tự`;
  }
  if (doc.sizeKb >= 1024) {
    return `${(doc.sizeKb / 1024).toFixed(1)} MB`;
  }
  return `${doc.sizeKb || 1} KB`;
}

function renderAttachedDocs(medium) {
  const list = state.attachedDocs[medium] || [];
  const wrap = $(`${medium}-attached-docs-list`);
  const btn = $(`btn-attach-${medium}-doc`);
  const label = $(`btn-attach-${medium}-doc-label`);

  if (btn) btn.classList.toggle("has-files", list.length > 0);
  if (label) label.textContent = list.length > 0 ? `Đính kèm · ${list.length}` : "Đính kèm";

  if (wrap) {
    if (!list.length) {
      wrap.classList.add("hidden");
      wrap.innerHTML = "";
    } else {
      wrap.classList.remove("hidden");
      wrap.innerHTML = list
        .map((doc, idx) => {
          const extBadge = (doc.ext || "").replace(/^\./, "").toUpperCase() || "FILE";
          const meta = formatAttachedDocMeta(doc);
          return `
            <span class="doc-chip" title="${escapeHtml(doc.filename)}${doc.warning ? ` — ${escapeHtml(doc.warning)}` : ""}">
              <span class="doc-chip-ext">${escapeHtml(extBadge)}</span>
              <span class="doc-chip-name">${escapeHtml(doc.filename)}</span>
              <span class="doc-chip-meta">${escapeHtml(meta)}</span>
              <button type="button" class="doc-chip-rm" data-rm-doc-medium="${medium}" data-rm-doc-idx="${idx}" title="Gỡ tài liệu này" aria-label="Gỡ ${escapeHtml(doc.filename)}">×</button>
            </span>
          `;
        })
        .join("");

      wrap.querySelectorAll("[data-rm-doc-idx]").forEach((rmBtn) => {
        rmBtn.addEventListener("click", () => {
          const m = rmBtn.dataset.rmDocMedium;
          const i = Number(rmBtn.dataset.rmDocIdx);
          if (state.attachedDocs[m]) {
            state.attachedDocs[m].splice(i, 1);
            renderAttachedDocs(m);
          }
        });
      });
    }
  }

  if (medium === "video") renderLivePreviewMockup();
  else if (medium === "image") renderImageStudio();
  else if (medium === "slide") renderSlideStudio();
}

async function uploadAttachedDocFiles(medium, fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  const btn = $(`btn-attach-${medium}-doc`);
  btn?.classList.add("uploading");
  try {
    for (const file of files) {
      try {
        toast(`Đang tải & đọc "${file.name}"…`);
        const res = await fetch(agentUrl("/api/documents/upload"), {
          method: "POST",
          headers: agentHeaders({
            "Content-Type": file.type || "application/octet-stream",
            "X-Filename": encodeURIComponent(file.name),
          }),
          body: file,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `Không thể đính kèm tệp (${res.status})`);
        if (data.doc) {
          state.attachedDocs[medium].push(data.doc);
          const summary =
            data.doc.charCount > 0
              ? `đã trích xuất ${formatAttachedDocMeta(data.doc)}`
              : `${formatAttachedDocMeta(data.doc)} · sẵn sàng đọc trực tiếp`;
          toast(`Đã đính kèm "${data.doc.filename}" (${summary}).`, "ok");
        }
      } catch (err) {
        toast(err.message, "err");
      }
    }
  } finally {
    btn?.classList.remove("uploading");
    renderAttachedDocs(medium);
  }
}

function bindDocComposerUpload(medium, dockId, btnId, inputId) {
  const dock = $(dockId);
  const btn = $(btnId);
  const input = $(inputId);

  btn?.addEventListener("click", () => input?.click());
  input?.addEventListener("change", async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length) await uploadAttachedDocFiles(medium, files);
  });

  if (dock) {
    let dragDepth = 0;
    const hasFiles = (ev) =>
      Array.from(ev.dataTransfer?.types || []).includes("Files");

    dock.addEventListener("dragenter", (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth++;
      dock.classList.add("drag-over");
    });
    dock.addEventListener("dragover", (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
      dock.classList.add("drag-over");
    });
    dock.addEventListener("dragleave", () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) dock.classList.remove("drag-over");
    });
    dock.addEventListener("drop", async (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth = 0;
      dock.classList.remove("drag-over");
      const dropped = e.dataTransfer?.files;
      if (dropped && dropped.length) {
        await uploadAttachedDocFiles(medium, dropped);
      }
    });
  }
}

function renderAttachedMediaStrip() {
  const wrap = $("studio-attached-media-list");
  if (!wrap) return;
  if (!state.attachedMedia.length) {
    wrap.classList.add("hidden");
    wrap.innerHTML = "";
    return;
  }
  wrap.classList.remove("hidden");
  wrap.innerHTML = state.attachedMedia
    .map(
      (item, idx) => `
      <span class="attached-pill">
        <span>[${escapeHtml(item.kind.toUpperCase())}] ${escapeHtml(item.filename)}</span>
        <button type="button" data-remove-attach="${idx}" title="Bỏ tệp này">×</button>
      </span>
    `
    )
    .join("");
  wrap.querySelectorAll("[data-remove-attach]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.attachedMedia.splice(Number(btn.dataset.removeAttach), 1);
      renderAttachedMediaStrip();
    });
  });
}

async function uploadStagedMediaFiles(fileList) {
  if (!fileList || !fileList.length) return;
  for (const file of Array.from(fileList)) {
    try {
      toast(`Đang tải "${file.name}" lên ổ D…`);
      const res = await fetch(agentUrl("/api/media/upload-staged"), {
        method: "POST",
        headers: agentHeaders({
          "Content-Type": file.type || "application/octet-stream",
          "x-filename": encodeURIComponent(file.name),
        }),
        body: file,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Tải lên thất bại (${res.status})`);
      state.attachedMedia.push(data.item);
      toast(`Đã đính kèm "${file.name}" (${data.sizeMb} MB).`, "ok");
    } catch (err) {
      toast(err.message, "err");
    }
  }
  renderAttachedMediaStrip();
}

function openMediaSettingsModal() {
  const s = state.mediaSettings;
  if (s) {
    $("media-image-provider").value = s.imageProvider || "auto";
    $("media-stock-provider").value = s.stockProvider || "auto";
    $("media-comfyui-url").value = s.comfyuiUrl || "http://127.0.0.1:8188";
    const keyMap = [
      ["GEMINI_API_KEY", "st-gemini", "key-gemini"],
      ["OPENAI_API_KEY", "st-openai", "key-openai"],
      ["HF_TOKEN", "st-hf", "key-hf"],
      ["PEXELS_API_KEY", "st-pexels", "key-pexels"],
      ["PIXABAY_API_KEY", "st-pixabay", "key-pixabay"],
    ];
    for (const [k, badgeId, inputId] of keyMap) {
      const info = s.keys?.[k];
      const badge = $(badgeId);
      const inp = $(inputId);
      if (badge) {
        badge.textContent = info?.configured ? `Đã lưu (${info.masked})` : "Chưa đặt";
        badge.classList.toggle("ok", Boolean(info?.configured));
      }
      if (inp) inp.value = "";
    }
  }
  $("media-settings-modal").classList.remove("hidden");
}

async function saveMediaSettingsFromModal() {
  const keys = {};
  const map = [
    ["GEMINI_API_KEY", "key-gemini"],
    ["OPENAI_API_KEY", "key-openai"],
    ["HF_TOKEN", "key-hf"],
    ["PEXELS_API_KEY", "key-pexels"],
    ["PIXABAY_API_KEY", "key-pixabay"],
  ];
  for (const [k, id] of map) {
    const val = $(id)?.value.trim();
    if (val) keys[k] = val;
  }
  try {
    const { settings } = await api("/api/media/settings", {
      method: "PUT",
      body: JSON.stringify({
        imageProvider: $("media-image-provider").value,
        stockProvider: $("media-stock-provider").value,
        comfyuiUrl: $("media-comfyui-url").value.trim() || "http://127.0.0.1:8188",
        keys: Object.keys(keys).length ? keys : undefined,
      }),
    });
    state.mediaSettings = settings;
    $("media-settings-modal").classList.add("hidden");
    toast("Đã lưu cài đặt nguồn Ảnh AI / Stock vào ổ D!", "ok");
  } catch (err) {
    toast(err.message, "err");
  }
}

function renderInspectorSceneMedia(slug, sb) {
  const list = $("insp-scene-media-list");
  if (!list) return;
  const scenes = Array.isArray(sb?.scenes) ? sb.scenes : [];
  if (!scenes.length) {
    list.innerHTML = `<div class="empty-state">Chưa đọc được danh sách cảnh từ storyboard.json.</div>`;
    return;
  }

  const lotties = state.options.builtinLotties || [
    "sparkles",
    "pulse-rings",
    "orbit-dots",
    "check-burst",
    "wave-bars",
    "arrow-up",
    "flame-glow",
    "loading-rings",
  ];

  list.innerHTML = scenes
    .map((sc) => {
      const m = sc.media;
      let thumbHtml = `<span>${escapeHtml(sc.type)}</span>`;
      if (m?.src) {
        const cleanSrc = m.src.replace(/^\/+/, "");
        const url = agentMediaUrl(
          `/media/project/${encodeURIComponent(slug)}/${cleanSrc}?v=${Date.now()}`
        );
        if (m.kind === "video") {
          thumbHtml = `<video src="${url}#t=0.5" muted playsinline preload="metadata"></video>`;
        } else if (m.kind === "image") {
          thumbHtml = `<img src="${url}" alt="${escapeHtml(sc.id)}" loading="lazy" />`;
        } else {
          thumbHtml = `<span>LOTTIE</span>`;
        }
      } else if (sc.type === "scene-3d") {
        thumbHtml = `<span>3D<br/>${escapeHtml((sc.scene3d?.preset || "cube").replace("-3d", ""))}</span>`;
      } else if (sc.type === "parallax-25d") {
        thumbHtml = `<span>2.5D<br/>${escapeHtml(sc.motion25d?.variant || "tilt")}</span>`;
      }

      const desc =
        m?.src ||
        m?.prompt ||
        m?.stockQuery ||
        (sc.type === "scene-3d" ? `3D Preset: ${sc.scene3d?.preset || "cube-matrix-3d"}` : "") ||
        (sc.type === "parallax-25d" ? `2.5D: ${sc.motion25d?.variant || "tilt-deck"}` : "") ||
        sc.heading ||
        sc.narration?.slice(0, 64) ||
        "";

      const curLottie = sc.motion25d?.lottie || "";
      const lottieOpts = [
        `<option value="">Lottie: Không</option>`,
        ...lotties.map(
          (lt) =>
            `<option value="${escapeHtml(lt)}" ${
              curLottie === lt ? "selected" : ""
            }>Lottie: ${escapeHtml(lt)}</option>`
        ),
      ].join("");

      return `
        <div class="scene-media-row">
          <div class="scene-media-thumb">${thumbHtml}</div>
          <div class="scene-media-info">
            <div class="scene-media-top">
              <span class="scene-media-id">${escapeHtml(sc.id)}</span>
              <span class="meta-tag">${escapeHtml(sc.type)}</span>
              ${m?.kind ? `<span class="meta-tag">${escapeHtml(m.kind)}</span>` : ""}
            </div>
            <div class="scene-media-desc" title="${escapeHtml(desc)}">${escapeHtml(desc)}</div>
            <div class="scene-media-actions">
              <button type="button" class="btn-ghost btn-xs" data-scene-upload="${escapeHtml(sc.id)}">Tải ảnh / clip</button>
              <button type="button" class="btn-ghost btn-xs" data-scene-gen="${escapeHtml(sc.id)}">Vẽ AI (0đ)</button>
              <button type="button" class="btn-ghost btn-xs" data-scene-stock="${escapeHtml(sc.id)}" data-stock-q="${escapeHtml(m?.stockQuery || sc.heading || "")}">Stock (0đ)</button>
              ${
                m?.prompt
                  ? `<button type="button" class="btn-ghost btn-xs" data-copy-prompt="${escapeHtml(m.prompt)}">Copy Prompt</button>`
                  : ""
              }
              <select class="scene-lottie-sel" data-scene-lottie="${escapeHtml(sc.id)}" aria-label="Chọn hoạt ảnh Lottie">${lottieOpts}</select>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  list.querySelectorAll("[data-scene-upload]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.uploadTargetSceneId = btn.dataset.sceneUpload;
      $("scene-media-upload-input").value = "";
      $("scene-media-upload-input").click();
    });
  });

  list.querySelectorAll("[data-scene-gen]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const sceneId = btn.dataset.sceneGen;
      try {
        const { job } = await api(
          `/api/videos/${encodeURIComponent(slug)}/media/generate`,
          {
            method: "POST",
            body: JSON.stringify({ sceneId, force: true }),
          }
        );
        toast(`Đang sinh ảnh AI cho cảnh ${sceneId}…`, "ok");
        upsertJob(job);
        openJobsDrawer(job.id);
      } catch (err) {
        toast(err.message, "err");
      }
    });
  });

  list.querySelectorAll("[data-scene-stock]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.stockTargetSceneId = btn.dataset.sceneStock;
      $("stock-picker-label").textContent = `Tìm Stock B-Roll cho cảnh ${state.stockTargetSceneId}`;
      $("stock-search-input").value = btn.dataset.stockQ || "";
      $("stock-results-grid").innerHTML = "";
      $("insp-stock-picker").classList.remove("hidden");
      $("stock-search-input").focus();
    });
  });

  list.querySelectorAll("[data-copy-prompt]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copyPrompt || "");
        toast("Đã sao chép Prompt vẽ ảnh vào clipboard!", "ok");
      } catch {
        toast("Không sao chép được clipboard.", "err");
      }
    });
  });

  list.querySelectorAll("[data-scene-lottie]").forEach((sel) => {
    sel.addEventListener("change", async () => {
      const sceneId = sel.dataset.sceneLottie;
      try {
        await api(
          `/api/videos/${encodeURIComponent(slug)}/scenes/${encodeURIComponent(sceneId)}/media`,
          {
            method: "PATCH",
            body: JSON.stringify({ lottie: sel.value }),
          }
        );
        toast(`Đã cập nhật Lottie cho cảnh ${sceneId}.`, "ok");
        await loadVideoInspector(slug);
      } catch (err) {
        toast(err.message, "err");
      }
    });
  });
}

// Wire 5-mode strip & media modal events
document.querySelectorAll("[data-vmode]").forEach((btn) => {
  btn.addEventListener("click", () => setVideoMode(btn.dataset.vmode));
});

$("btn-open-media-settings")?.addEventListener("click", openMediaSettingsModal);
$("btn-top-media-settings")?.addEventListener("click", openMediaSettingsModal);
$("btn-insp-open-api")?.addEventListener("click", openMediaSettingsModal);
$("btn-close-media-settings")?.addEventListener("click", () =>
  $("media-settings-modal").classList.add("hidden")
);
$("btn-save-media-settings")?.addEventListener("click", saveMediaSettingsFromModal);

["btn-attach-media", "btn-mode-attach-story", "btn-attach-lottie"].forEach((id) => {
  $(id)?.addEventListener("click", () => {
    $("studio-attach-file-input").value = "";
    $("studio-attach-file-input").click();
  });
});

$("studio-attach-file-input")?.addEventListener("change", (e) => {
  uploadStagedMediaFiles(e.target.files);
});

$("scene-media-upload-input")?.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  const slug = state.selectedVideoSlug;
  const sceneId = state.uploadTargetSceneId;
  if (!file || !slug || !sceneId) return;
  try {
    toast(`Đang tải "${file.name}" vào cảnh ${sceneId}…`);
    const res = await fetch(
      agentUrl(`/api/videos/${encodeURIComponent(slug)}/scenes/${encodeURIComponent(sceneId)}/media/upload`),
      {
        method: "POST",
        headers: agentHeaders({
          "Content-Type": file.type || "application/octet-stream",
          "x-filename": encodeURIComponent(file.name),
        }),
        body: file,
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Tải lên thất bại (${res.status})`);
    toast(`Đã gán "${file.name}" cho cảnh ${sceneId}! Bấm Render lại MP4 để xuất video.`, "ok");
    await loadVideoInspector(slug);
  } catch (err) {
    toast(err.message, "err");
  }
});

$("btn-gen-all-media")?.addEventListener("click", async () => {
  const slug = state.selectedVideoSlug;
  if (!slug) return;
  try {
    const { job } = await api(`/api/videos/${encodeURIComponent(slug)}/media/generate`, {
      method: "POST",
      body: JSON.stringify({ force: false }),
    });
    toast("Đang tự sinh ảnh AI / tải Stock B-Roll cho dự án…", "ok");
    upsertJob(job);
    openJobsDrawer(job.id);
  } catch (err) {
    toast(err.message, "err");
  }
});

$("btn-close-stock-picker")?.addEventListener("click", () => {
  $("insp-stock-picker").classList.add("hidden");
  state.stockTargetSceneId = null;
});

async function runStockSearchInInspector() {
  const q = $("stock-search-input").value.trim();
  const kind = $("stock-search-kind").value || "video";
  const grid = $("stock-results-grid");
  if (!q) {
    toast("Hãy nhập từ khóa tìm Stock B-Roll.", "err");
    return;
  }
  grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;padding:14px;">Đang tìm trên Wikimedia / Openverse / NASA / Pexels…</div>`;
  try {
    const aspect = state.currentVideoStoryboard?.aspect || "9:16";
    const data = await api(
      `/api/media/stock-search?q=${encodeURIComponent(q)}&kind=${encodeURIComponent(kind)}&aspect=${encodeURIComponent(aspect)}`
    );
    if (!data.hits?.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;padding:14px;">Không tìm thấy ${kind === "video" ? "clip" : "ảnh"} khớp "${escapeHtml(q)}". Thử chuyển sang <b>Ảnh</b> hoặc dùng từ khóa tiếng Anh ngắn hơn (VD: <i>coffee</i>, <i>city night</i>, <i>earth</i>).</div>`;
      return;
    }
    grid.innerHTML = data.hits
      .map(
        (h, i) => `
        <button type="button" class="stock-hit-btn" data-stock-pick="${i}" title="Bấm để gán vào cảnh ${escapeHtml(state.stockTargetSceneId || "")}">
          <img src="${escapeHtml(h.previewUrl)}" alt="${escapeHtml(h.title)}" loading="lazy" />
          <span class="stock-hit-meta">${escapeHtml(h.provider)}${h.durationSec ? ` · ${h.durationSec}s` : ""}</span>
        </button>
      `
      )
      .join("");
    grid.querySelectorAll("[data-stock-pick]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const hit = data.hits[Number(btn.dataset.stockPick)];
        const slug = state.selectedVideoSlug;
        const sceneId = state.stockTargetSceneId;
        if (!hit || !slug || !sceneId) return;
        try {
          toast(`Đang tải clip từ ${hit.provider} về ổ D…`);
          await api(
            `/api/videos/${encodeURIComponent(slug)}/scenes/${encodeURIComponent(sceneId)}/media/stock`,
            {
              method: "POST",
              body: JSON.stringify({ downloadUrl: hit.downloadUrl, kind: hit.kind }),
            }
          );
          toast(`Đã gán Stock ${hit.provider} cho cảnh ${sceneId}!`, "ok");
          $("insp-stock-picker").classList.add("hidden");
          await loadVideoInspector(slug);
        } catch (err) {
          toast(err.message, "err");
        }
      });
    });
  } catch (err) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;padding:14px;">${escapeHtml(err.message)}</div>`;
  }
}

$("btn-run-stock-search")?.addEventListener("click", runStockSearchInInspector);
$("stock-search-input")?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    runStockSearchInInspector();
  }
});

// ============================================================================
// LOCAL AGENT PAIRING MODAL & PING CHECK
// ============================================================================

function updateAgentBridgeBadge(level, label) {
  const dot = $("agent-bridge-dot");
  const txt = $("agent-bridge-label");
  if (dot) {
    dot.className = `agent-bridge-dot ${level === "err" ? "err" : level === "warn" ? "warn" : ""}`;
  }
  if (txt && label) txt.textContent = label;
}

let agentAutoPollTimer = null;
let activeAgentInstallOs = /mac|linux/i.test(navigator.platform || navigator.userAgent) && !/win/i.test(navigator.platform || navigator.userAgent)
  ? "unix"
  : "win";

function getPublicStudioOrigin() {
  if (!IS_LOCAL_HOST && /^https?:\/\//i.test(window.location.origin)) {
    return window.location.origin.replace(/\/+$/, "");
  }
  const saved = (localStorage.getItem("lcc-vercel-url") || state.agentInfo?.webUiUrl || "").trim().replace(/\/+$/, "");
  return /^https?:\/\//i.test(saved) ? saved : "https://studio.locchomchia.io.vn";
}

function renderInstallCommandForOs(os) {
  activeAgentInstallOs = os === "unix" ? "unix" : "win";
  document.querySelectorAll("[data-install-os]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.installOs === activeAgentInstallOs);
  });
  const origin = getPublicStudioOrigin();
  const cmdEl = $("agent-install-cmd");
  const stepsEl = $("agent-install-steps");
  if (activeAgentInstallOs === "unix") {
    if (cmdEl) cmdEl.textContent = `curl -fsSL ${origin}/install.sh | bash`;
    if (stepsEl) {
      stepsEl.innerHTML = `
        <li>Mở ứng dụng <strong>Terminal</strong> trên macOS / Linux → dán lệnh trên và nhấn <strong>Enter</strong>.</li>
        <li>Bộ cài tự kiểm tra &amp; cài <strong>Git, Node.js (v20+), Antigravity CLI (<code>agy</code>)</strong>, tải mã nguồn vào <code>~/LocChomChia-Studio</code> và cài đặt thư viện cần thiết.</li>
        <li>Cài xong, Local Agent tự chạy và <strong>tự mở trình duyệt ghép nối sẵn — không cần copy Token thủ công!</strong></li>
      `;
    }
  } else {
    if (cmdEl) cmdEl.textContent = `irm ${origin}/install.ps1 | iex`;
    if (stepsEl) {
      stepsEl.innerHTML = `
        <li>Nhấn <strong>Win + X</strong> → mở <strong>Terminal / PowerShell</strong> → dán lệnh trên và nhấn <strong>Enter</strong>.</li>
        <li>Bộ cài tự kiểm tra &amp; cài <strong>Git, Node.js (v20+), Antigravity CLI (<code>agy</code>)</strong>, tải mã nguồn vào ổ ngoài ổ <code>C:</code> (nếu có), cài thư viện và tạo biểu tượng <strong>Lộc Chôm Chỉa Studio</strong> ngoài Desktop.</li>
        <li>Cài xong, Local Agent tự chạy và <strong>tự mở trình duyệt ghép nối sẵn — không cần copy Token thủ công!</strong></li>
      `;
    }
  }
}

function setAgentModalTab(tab) {
  const clean = tab === "install" ? "install" : "connect";
  document.querySelectorAll("[data-agent-tab]").forEach((btn) => {
    const active = btn.dataset.agentTab === clean;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  $("agent-pane-install")?.classList.toggle("hidden", clean !== "install");
  $("agent-pane-connect")?.classList.toggle("hidden", clean !== "connect");
  if (clean === "install") {
    renderInstallCommandForOs(activeAgentInstallOs);
  }
}

function stopAgentAutoPoll() {
  if (agentAutoPollTimer) {
    clearInterval(agentAutoPollTimer);
    agentAutoPollTimer = null;
  }
  $("agent-poll-hint")?.classList.add("hidden");
}

function startAgentAutoPoll() {
  stopAgentAutoPoll();
  $("agent-poll-hint")?.classList.remove("hidden");
  agentAutoPollTimer = setInterval(async () => {
    const modal = $("agent-connect-modal");
    if (!modal || modal.classList.contains("hidden")) {
      stopAgentAutoPoll();
      return;
    }
    try {
      const pingRes = await fetch(agentUrl("/api/agent/ping"), { headers: agentHeaders() });
      const ping = await pingRes.json();
      if (ping.ok && ping.authorized) {
        stopAgentAutoPoll();
        modal.classList.add("hidden");
        toast("Đã tự động kết nối với Local Agent trên máy bạn!", "ok");
        await bootstrap(true);
      } else if (ping.ok && !ping.authorized) {
        stopAgentAutoPoll();
        $("agent-modal-dot").className = "status-dot warn";
        $("agent-modal-status-text").textContent =
          "Đã phát hiện Local Agent trên máy bạn! Hãy dán Mã ghép nối (Agent Token) bên dưới để hoàn tất.";
        setAgentModalTab("connect");
        $("agent-token-input")?.focus();
      }
    } catch {
      // still waiting for user to launch Local Agent
    }
  }, 3000);
}

async function openAgentConnectModal(customNotice) {
  const modal = $("agent-connect-modal");
  if (!modal) return;
  modal.classList.remove("hidden");
  $("agent-url-input").value = state.agentUrl || window.location.origin;
  $("agent-token-input").value = state.agentToken || "";
  const savedVercel =
    localStorage.getItem("lcc-vercel-url") ||
    state.agentInfo?.webUiUrl ||
    (!IS_LOCAL_HOST ? window.location.origin : "");
  if ($("agent-vercel-url-input")) $("agent-vercel-url-input").value = savedVercel;
  renderInstallCommandForOs(activeAgentInstallOs);

  const dot = $("agent-modal-dot");
  const msg = $("agent-modal-status-text");
  const toolsBox = $("agent-connected-tools");

  if (customNotice) {
    dot.className = "status-dot err";
    msg.textContent = customNotice;
  } else {
    dot.className = "status-dot";
    msg.textContent = "Đang kiểm tra kết nối tới Local Agent…";
  }

  try {
    const pingRes = await fetch(agentUrl("/api/agent/ping"), { headers: agentHeaders() });
    const ping = await pingRes.json();
    if (ping.ok && ping.authorized) {
      stopAgentAutoPoll();
      setAgentModalTab("connect");
      dot.className = "status-dot ok";
      msg.textContent = `Đã kết nối an toàn với Local Agent (${state.agentUrl || window.location.origin}) — mọi tác vụ render chạy bằng tài nguyên máy bạn!`;
      try {
        const info = await api("/api/agent/info");
        state.agentInfo = info;
        $("agent-current-token").value = info.token || "";
        if ($("agent-vercel-url-input") && !$("agent-vercel-url-input").value && info.webUiUrl) {
          $("agent-vercel-url-input").value = info.webUiUrl;
        }
        toolsBox?.classList.remove("hidden");
        checkAgentUpdate(true);
      } catch {
        toolsBox?.classList.add("hidden");
      }
    } else if (ping.ok && !ping.authorized) {
      stopAgentAutoPoll();
      setAgentModalTab("connect");
      dot.className = "status-dot err";
      msg.textContent = "Đã phát hiện Local Agent trên máy bạn — hãy dán Mã ghép nối (Agent Token) để xác thực.";
      toolsBox?.classList.add("hidden");
      $("agent-token-input")?.focus();
    }
  } catch {
    dot.className = "status-dot err";
    msg.textContent =
      customNotice ||
      `Chưa tìm thấy Local Agent tại ${state.agentUrl || "http://127.0.0.1:4400"}. Nếu mới dùng lần đầu, hãy làm theo hướng dẫn Cài 1 lệnh bên dưới!`;
    toolsBox?.classList.add("hidden");
    // New visitor on Vercel with no token yet -> default straight to 1-command install guide
    if (!IS_LOCAL_HOST && !state.agentToken) {
      setAgentModalTab("install");
    } else {
      setAgentModalTab("connect");
    }
    startAgentAutoPoll();
  }
}

async function connectToLocalAgentFromModal() {
  const rawUrl = ($("agent-url-input").value || "").trim().replace(/\/+$/, "");
  const rawToken = ($("agent-token-input").value || "").trim();
  const nextUrl =
    IS_LOCAL_HOST && (!rawUrl || rawUrl === window.location.origin)
      ? ""
      : rawUrl || "http://127.0.0.1:4400";

  state.agentUrl = nextUrl;
  state.agentToken = rawToken;
  if (nextUrl) localStorage.setItem("lcc-agent-url", nextUrl);
  else localStorage.removeItem("lcc-agent-url");
  if (rawToken) localStorage.setItem("lcc-agent-token", rawToken);
  else localStorage.removeItem("lcc-agent-token");

  const btn = $("btn-connect-agent");
  btn.disabled = true;
  btn.textContent = "Đang kiểm tra…";
  try {
    const pingRes = await fetch(agentUrl("/api/agent/ping"), { headers: agentHeaders() });
    const ping = await pingRes.json();
    if (!ping.ok) throw new Error("Local Agent không phản hồi hợp lệ.");
    if (!ping.authorized) {
      setAgentModalTab("connect");
      throw new Error("Mã ghép nối (Agent Token) chưa đúng hoặc bị trống.");
    }
    stopAgentAutoPoll();
    toast("Đã kết nối thành công với Local Agent trên máy bạn!", "ok");
    $("agent-connect-modal").classList.add("hidden");
    await bootstrap(true);
  } catch (err) {
    $("agent-modal-dot").className = "status-dot err";
    $("agent-modal-status-text").textContent = err.message || "Không thể kết nối tới Local Agent.";
    toast(err.message || "Không kết nối được tới Local Agent.", "err");
  } finally {
    btn.disabled = false;
    btn.textContent = "Kiểm tra & Kết nối";
  }
}

document.querySelectorAll("[data-agent-tab]").forEach((btn) => {
  btn.addEventListener("click", () => setAgentModalTab(btn.dataset.agentTab));
});

document.querySelectorAll("[data-install-os]").forEach((btn) => {
  btn.addEventListener("click", () => renderInstallCommandForOs(btn.dataset.installOs));
});

$("btn-copy-install-cmd")?.addEventListener("click", async () => {
  const txt = $("agent-install-cmd")?.textContent?.trim();
  if (!txt) return;
  await navigator.clipboard.writeText(txt);
  toast("Đã copy lệnh cài 1 chạm! Mở PowerShell / Terminal, dán vào và bấm Enter.", "ok");
});

$("agent-token-input")?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    connectToLocalAgentFromModal();
  }
});

$("btn-open-agent-modal")?.addEventListener("click", () => openAgentConnectModal());
$("btn-agent-pill")?.addEventListener("click", () => openAgentConnectModal());
$("btn-close-agent-modal")?.addEventListener("click", () => {
  stopAgentAutoPoll();
  $("agent-connect-modal").classList.add("hidden");
});
$("btn-connect-agent")?.addEventListener("click", connectToLocalAgentFromModal);
$("btn-reset-agent")?.addEventListener("click", () => {
  localStorage.removeItem("lcc-agent-url");
  localStorage.removeItem("lcc-agent-token");
  state.agentUrl = IS_LOCAL_HOST ? "" : "http://127.0.0.1:4400";
  state.agentToken = "";
  $("agent-url-input").value = state.agentUrl || window.location.origin;
  $("agent-token-input").value = "";
  toast("Đã đặt lại địa chỉ Local Agent mặc định.", "ok");
});

$("btn-copy-agent-token")?.addEventListener("click", async () => {
  const val = $("agent-current-token")?.value;
  if (!val) return;
  await navigator.clipboard.writeText(val);
  toast("Đã sao chép Mã ghép nối (Agent Token)!", "ok");
});

$("btn-rotate-agent-token")?.addEventListener("click", async () => {
  if (!confirm("Đổi Mã ghép nối mới? Các trình duyệt Vercel cũ sẽ cần nhập lại mã mới.")) return;
  try {
    const { token } = await api("/api/agent/rotate-token", { method: "POST" });
    $("agent-current-token").value = token;
    if (isUsingRemoteAgent()) {
      state.agentToken = token;
      localStorage.setItem("lcc-agent-token", token);
    }
    toast("Đã tạo Mã ghép nối mới!", "ok");
  } catch (err) {
    toast(err.message, "err");
  }
});

$("btn-copy-magic-link")?.addEventListener("click", async () => {
  const base = ($("agent-vercel-url-input")?.value || "").trim().replace(/\/+$/, "");
  const token = $("agent-current-token")?.value?.trim();
  if (!base || !/^https?:\/\//i.test(base)) {
    toast("Hãy nhập link Web Studio của bạn (VD: https://studio.locchomchia.io.vn).", "err");
    $("agent-vercel-url-input")?.focus();
    return;
  }
  localStorage.setItem("lcc-vercel-url", base);
  const localAddr = state.agentInfo?.agentUrl || "http://127.0.0.1:4400";
  const link = `${base}/?agent=${encodeURIComponent(localAddr)}&token=${encodeURIComponent(token || "")}`;
  await navigator.clipboard.writeText(link);
  toast("Đã copy Link 1-Chạm! Dán vào trình duyệt là tự ghép nối ngay.", "ok");
});

function renderAgentUpdateUi() {
  const pill = $("btn-agent-update-pill");
  const pillLabel = $("agent-update-pill-label");
  const badge = $("agent-version-badge");
  const note = $("agent-update-note");
  const runBtn = $("btn-run-agent-update");
  const checkBtn = $("btn-check-agent-update");
  const info = state.agentUpdate;

  if (!info) {
    pill?.classList.add("hidden");
    return;
  }

  if (state.agentUpdating) {
    if (pill) {
      pill.classList.remove("hidden");
      pill.disabled = true;
    }
    if (pillLabel) pillLabel.textContent = "Đang cập nhật Local Agent…";
    if (runBtn) {
      runBtn.disabled = true;
      runBtn.textContent = "Đang cập nhật…";
    }
    if (checkBtn) checkBtn.disabled = true;
    return;
  }

  if (pill) pill.disabled = false;
  if (checkBtn) checkBtn.disabled = false;

  if (info.legacy) {
    pill?.classList.remove("hidden");
    if (pillLabel) pillLabel.textContent = "Nâng cấp Local Agent mới";
    if (badge) {
      badge.textContent = "Bản cũ";
      badge.className = "agent-version-badge has-update";
    }
    if (note) {
      note.textContent =
        "Local Agent đang ở phiên bản cũ (chưa hỗ trợ nút cập nhật 1 chạm). Hãy chạy lại 1 dòng lệnh cài ở tab 'Cài lần đầu' đúng 1 lần để nâng cấp & bật tự động cập nhật.";
    }
    if (runBtn) {
      runBtn.classList.remove("hidden");
      runBtn.disabled = false;
      runBtn.textContent = "Mở lệnh nâng cấp";
    }
    return;
  }

  if (!info.supported) {
    pill?.classList.add("hidden");
    if (badge) {
      badge.textContent = "Bản ZIP";
      badge.className = "agent-version-badge";
    }
    if (note) {
      note.textContent = info.reason || "Cài bằng lệnh 1 dòng để hỗ trợ cập nhật tự động.";
    }
    runBtn?.classList.add("hidden");
    return;
  }

  if (info.hasUpdate) {
    const count = info.behindCount || 1;
    pill?.classList.remove("hidden");
    if (pillLabel) pillLabel.textContent = `Cập nhật bản mới (↑${count})`;
    if (badge) {
      badge.textContent = `${info.localCommit || "?"} → ${info.remoteCommit || "mới"}`;
      badge.className = "agent-version-badge has-update";
    }
    if (note) {
      const latestMsg = info.recentChanges?.[0] ? ` Mới nhất: "${info.recentChanges[0]}"` : "";
      note.textContent = `Có ${count} bản cập nhật mới trên GitHub.${latestMsg}`;
    }
    if (runBtn) {
      runBtn.classList.remove("hidden");
      runBtn.disabled = false;
      runBtn.textContent = "Cập nhật ngay (1 chạm)";
    }
  } else {
    pill?.classList.add("hidden");
    if (badge) {
      badge.textContent = info.offline
        ? `${info.localCommit || "local"} · offline`
        : `${info.localCommit || "latest"} · mới nhất`;
      badge.className = "agent-version-badge";
    }
    if (note) {
      note.textContent = info.offline
        ? "Không kiểm tra được GitHub (mất mạng hoặc tạm thời không kết nối được)."
        : "Local Agent đang ở phiên bản mới nhất. Mỗi lần mở từ Desktop cũng tự động cập nhật.";
    }
    runBtn?.classList.add("hidden");
  }
}

async function checkAgentUpdate(forceRefresh = false) {
  if (!state.agentConnected) return;
  try {
    const res = await fetch(
      agentUrl(`/api/agent/update-status${forceRefresh ? "?refresh=1" : ""}`),
      { headers: agentHeaders() }
    );
    if (res.status === 404) {
      state.agentUpdate = { legacy: true, hasUpdate: true };
      renderAgentUpdateUi();
      return;
    }
    if (!res.ok) return;
    state.agentUpdate = await res.json();
    renderAgentUpdateUi();
  } catch {
    // Ignore transient network errors during background update checks
  }
}

async function waitForAgentRestartAndReconnect(timeoutMs = 20000) {
  const started = Date.now();
  await new Promise((r) => setTimeout(r, 1100));
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(agentUrl("/api/agent/ping"), { headers: agentHeaders() });
      if (res.ok) {
        const ping = await res.json();
        if (ping?.ok && ping?.authorized) return true;
      }
    } catch {
      // Server still restarting
    }
    await new Promise((r) => setTimeout(r, 700));
  }
  return false;
}

async function runOneTapAgentUpdate() {
  if (state.agentUpdating) return;
  if (state.agentUpdate?.legacy) {
    await openAgentConnectModal();
    setAgentModalTab("install");
    toast("Chạy lại lệnh cài 1 dòng đúng 1 lần để bật tự động cập nhật mãi về sau!", "info");
    return;
  }

  state.agentUpdating = true;
  renderAgentUpdateUi();
  try {
    const res = await api("/api/agent/update", { method: "POST" });
    if (!res.updated) {
      state.agentUpdating = false;
      toast(res.message || "Local Agent đã ở phiên bản mới nhất.", "ok");
      await checkAgentUpdate(true);
      return;
    }

    if (res.autoRestarting) {
      toast(res.message || "Đang tự khởi động lại Local Agent phiên bản mới…", "info");
      const back = await waitForAgentRestartAndReconnect(22000);
      state.agentUpdating = false;
      if (back) {
        toast(`Đã cập nhật thành công lên bản ${res.currentCommit || "mới nhất"}!`, "ok");
        await bootstrap(true);
        await checkAgentUpdate(true);
      } else {
        toast(
          "Đã tải xong bản mới! Hãy đợi thêm vài giây rồi tải lại trang (F5) nếu chưa tự kết nối.",
          "info"
        );
        renderAgentUpdateUi();
      }
    } else {
      state.agentUpdating = false;
      toast(res.message || "Đã tải bản mới — hãy khởi động lại cửa sổ Local Agent!", "ok");
      await checkAgentUpdate(true);
    }
  } catch (err) {
    state.agentUpdating = false;
    renderAgentUpdateUi();
    toast(err.message || "Không thể cập nhật Local Agent.", "err");
  }
}

$("btn-agent-update-pill")?.addEventListener("click", runOneTapAgentUpdate);
$("btn-run-agent-update")?.addEventListener("click", runOneTapAgentUpdate);
$("btn-check-agent-update")?.addEventListener("click", async () => {
  const btn = $("btn-check-agent-update");
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Đang kiểm tra…";
  }
  try {
    await checkAgentUpdate(true);
    if (state.agentUpdate?.hasUpdate && !state.agentUpdate?.legacy) {
      toast(`Phát hiện ${state.agentUpdate.behindCount} bản cập nhật mới!`, "info");
    } else if (state.agentUpdate?.supported && !state.agentUpdate?.offline) {
      toast("Local Agent đã ở phiên bản mới nhất!", "ok");
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "Kiểm tra bản mới";
    }
  }
});

// ============================================================================
// XƯỞNG ẢNH & THIẾT KẾ POSTER (IMAGE + ANTIGRAVITY POSTER STUDIO)
// ============================================================================

const IMG_STYLE_LABELS = {
  cinematic: "Điện ảnh",
  anime: "Anime Ghibli",
  photorealistic: "Ảnh chân thực",
  "pixar-3d": "3D Pixar",
  watercolor: "Màu nước",
  "oil-painting": "Sơn dầu",
  noir: "Film Noir",
  cyberpunk: "Cyberpunk",
  auto: "Tự chọn hợp chủ đề",
  institutional: "Học thuật / Cơ quan",
  "modern-event": "Sự kiện Hiện đại",
  "editorial-magazine": "Tạp chí Editorial",
  "minimal-luxury": "Tối giản Sang trọng",
  "tech-dark": "Công nghệ Dark",
  "promo-bold": "Quảng cáo Nổi bật",
};

function detectPosterIntentClient(prompt) {
  if (state.imageCreationMode === "poster") return true;
  if (state.imageCreationMode === "ai-art") return false;
  if (state.posterAttachedAssets.length > 0 || state.attachedDocs.image.length > 0) return true;
  const text = (prompt || "").trim();
  if (!text) return true; // default preview highlights Poster & AI Art readiness
  const kw =
    /\b(poster|banner|infographic|flyer|brochure|thiệp|tờ rơi|ảnh bìa|thông báo|kính gửi|khai giảng|học phí|đăng ký|đăng kí|logo|bài post|bài đăng|sự kiện|hội thảo|tuyển sinh|lịch học|trân trọng|qr\s*code|mã\s*qr)\b/i;
  if (kw.test(text)) return true;
  if (/https?:\/\/\S+/i.test(text)) return true;
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const hasVi = /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i.test(text);
  return hasVi && (text.length >= 220 || lines.length >= 4);
}

function renderPosterAttachedAssets() {
  const strip = $("poster-attached-assets-list");
  if (!strip) return;
  if (!state.posterAttachedAssets.length) {
    strip.classList.add("hidden");
    strip.innerHTML = "";
    return;
  }
  strip.classList.remove("hidden");
  strip.innerHTML = state.posterAttachedAssets
    .map(
      (a, idx) => `
      <span class="attached-pill">
        <span>${escapeHtml(a.originalName || a.filename)}</span>
        <button type="button" data-rm-poster-asset="${idx}" title="Gỡ logo/ảnh">×</button>
      </span>
    `
    )
    .join("");
  strip.querySelectorAll("[data-rm-poster-asset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.posterAttachedAssets.splice(Number(btn.dataset.rmPosterAsset), 1);
      renderPosterAttachedAssets();
      renderImageStudio();
    });
  });
}

function renderImageStudio() {
  const aspect = $("img-aspect")?.value || "4:5";
  const count = $("img-count")?.value || "1";
  const promptText = ($("img-prompt")?.value || "").trim();
  const isPosterFlow = detectPosterIntentClient(promptText);
  const styleLabel = isPosterFlow
    ? IMG_STYLE_LABELS[state.selectedPosterStyle] || "Tự chọn hợp chủ đề"
    : IMG_STYLE_LABELS[state.selectedImageStyle] || state.selectedImageStyle;
  const providerSel = $("img-provider");
  const providerLabel =
    providerSel?.options?.[providerSel.selectedIndex]?.textContent?.split("(")[0]?.trim() ||
    "Tự động 0đ";

  // Toggle contextual sections based on active / auto-detected mode
  const showPosterSec = state.imageCreationMode !== "ai-art";
  const showAiArtSec = state.imageCreationMode !== "poster";
  $("img-poster-style-sec")?.classList.toggle("hidden", !showPosterSec);
  $("img-art-style-sec")?.classList.toggle("hidden", !showAiArtSec);
  $("img-count-wrap")?.classList.toggle("hidden", isPosterFlow);

  const badge = $("img-mode-detected-badge");
  if (badge) {
    badge.textContent =
      state.imageCreationMode === "poster"
        ? "Poster 2× PNG"
        : state.imageCreationMode === "ai-art"
          ? "Tranh AI"
          : promptText
            ? isPosterFlow
              ? "Auto → Poster"
              : "Auto → Tranh AI"
            : "Tự động";
  }

  const runBtn = $("btn-run-create-image");
  if (runBtn && !runBtn.disabled) {
    runBtn.innerHTML = isPosterFlow
      ? "<span>Thiết kế Poster</span>"
      : "<span>Sinh Ảnh AI</span>";
  }

  const dockMeta = $("img-dock-style-meta");
  if (dockMeta) {
    dockMeta.textContent = isPosterFlow
      ? `Poster Antigravity · ${styleLabel} · PNG 2× Retina`
      : `Tranh AI · ${styleLabel} · ${providerLabel}`;
  }

  if (state.activeMedium === "image") {
    const posterDimMap = {
      "4:5": "2160×2700",
      "1:1": "2160×2160",
      "16:9": "3200×1800",
      "9:16": "2160×3840",
      A4: "2480×3508",
    };
    const artDimMap = {
      "16:9": "1280×768",
      "9:16": "768×1280",
      "4:5": "768×1280",
      A4: "768×1280",
      "1:1": "1024×1024",
    };
    const dims = isPosterFlow ? posterDimMap[aspect] || "2160×2700" : artDimMap[aspect] || "1024×1024";
    $("stage-mode-label").textContent = isPosterFlow
      ? `${dims} · Poster ${aspect} · Antigravity`
      : `${dims} · ${styleLabel} · ${count} ảnh`;
  }

  const viewer = $("image-stage-viewer");
  const actionsBar = $("image-stage-actions");
  const specsBox = $("img-active-specs-box");
  const reviseSec = $("img-poster-revise-sec");
  const openHtmlBtn = $("btn-open-stage-poster-html");
  const activeImg = state.images.find((im) => im.id === state.selectedImageId) || null;

  if (viewer) {
    if (activeImg) {
      const url = agentMediaUrl(activeImg.imageUrl);
      const cacheBustUrl = `${url}${url.includes("?") ? "&" : "?"}v=${encodeURIComponent(activeImg.createdAt || "")}`;
      viewer.innerHTML = `<img src="${cacheBustUrl}" alt="${escapeHtml(activeImg.title)}" />`;
      actionsBar?.classList.remove("hidden");
      $("image-stage-caption").textContent = activeImg.title || activeImg.prompt;
      const dl = $("btn-download-stage-img");
      if (dl) {
        const dlPath = `${activeImg.imageUrl}${activeImg.imageUrl.includes("?") ? "&" : "?"}download=1`;
        dl.href = agentMediaUrl(dlPath);
        dl.download = activeImg.filename;
      }
      const isPosterItem = activeImg.kind === "poster" && Boolean(activeImg.htmlUrl);
      if (openHtmlBtn) {
        openHtmlBtn.classList.toggle("hidden", !isPosterItem);
        if (isPosterItem) openHtmlBtn.href = agentMediaUrl(activeImg.htmlUrl);
      }
      reviseSec?.classList.toggle("hidden", !isPosterItem);

      specsBox?.classList.remove("hidden");
      $("img-active-specs").innerHTML = `
        <div class="kv-line"><span>Loại</span><span>${isPosterItem ? "Poster Đồ họa (HTML→PNG)" : "Tranh AI"}</span></div>
        <div class="kv-line"><span>Phong cách</span><span>${escapeHtml(IMG_STYLE_LABELS[activeImg.artStyle] || activeImg.artStyle)}</span></div>
        <div class="kv-line"><span>Tỷ lệ</span><span>${escapeHtml(activeImg.aspect)}${activeImg.width && activeImg.height ? ` (${activeImg.width}×${activeImg.height})` : ""}</span></div>
        <div class="kv-line"><span>Nguồn sinh</span><span>${escapeHtml(activeImg.provider)}</span></div>
        <div class="kv-line"><span>Dung lượng</span><span>${activeImg.fileSizeKb} KB</span></div>
        <div class="kv-line"><span>Tạo lúc</span><span>${escapeHtml(fmtTime(activeImg.createdAt))}</span></div>
      `;
    } else {
      const firstImgDoc = state.attachedDocs.image[0]?.filename || "";
      viewer.innerHTML = `
        <div class="artboard-placeholder aspect-${aspect.replace(":", "-")}">
          <div class="placeholder-tag">${escapeHtml(aspect)} · ${isPosterFlow ? "Poster Antigravity 2×" : escapeHtml(styleLabel)}</div>
          <div class="placeholder-title">${escapeHtml(
            (promptText || (firstImgDoc ? `Tài liệu: ${firstImgDoc}` : "")).slice(0, 96) ||
              "Dán nội dung thông báo + link logo/Zalo, hoặc đính kèm file DOCX/PDF để thiết kế Poster"
          )}</div>
          <div class="placeholder-sub">${
            isPosterFlow
              ? "Tự tải logo thật (hỗ trợ cả link Wikipedia), tự tạo mã QR quét được, dàn chữ tiếng Việt chuẩn 100% và xuất PNG 2× Retina không watermark."
              : "Tự chạy miễn phí qua HF Space FLUX / Z-Image / SD3.5, Pollinations hoặc ComfyUI cục bộ."
          }</div>
        </div>
      `;
      actionsBar?.classList.add("hidden");
      specsBox?.classList.add("hidden");
      reviseSec?.classList.add("hidden");
    }
  }

  const strip = $("image-stage-filmstrip");
  if (strip) {
    strip.innerHTML = state.images
      .slice(0, 14)
      .map(
        (im) => `
        <button type="button" class="film-thumb ${
          im.id === state.selectedImageId ? "active" : ""
        }" data-pick-stage-img="${escapeHtml(im.id)}" title="${escapeHtml(im.title)}">
          <img src="${agentMediaUrl(im.imageUrl)}" alt="${escapeHtml(im.title)}" loading="lazy" />
        </button>
      `
      )
      .join("");
    strip.querySelectorAll("[data-pick-stage-img]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedImageId = btn.dataset.pickStageImg;
        renderImageStudio();
        if (state.activeTab === "studio" && state.activeMedium === "image") {
          syncRouteUrl({ replace: true });
        }
      });
    });
  }
}

async function runGenerateImage() {
  const prompt = ($("img-prompt")?.value || "").trim();
  const attachedDocs = state.attachedDocs.image.map((d) => ({ id: d.id, filename: d.filename }));
  if (!prompt && !attachedDocs.length) {
    toast("Hãy nhập nội dung poster, mô tả ảnh hoặc đính kèm tệp tài liệu.", "err");
    $("img-prompt")?.focus();
    return;
  }
  const willUsePoster = detectPosterIntentClient(prompt);
  const btn = $("btn-run-create-image");
  btn.disabled = true;
  btn.textContent = willUsePoster ? "Đang gửi Antigravity…" : "Đang vẽ ảnh…";

  if (!willUsePoster) {
    const viewer = $("image-stage-viewer");
    if (viewer) {
      viewer.innerHTML = `
        <div class="artboard-placeholder aspect-${($("img-aspect")?.value || "1:1").replace(":", "-")}">
          <div class="placeholder-tag">Đang sinh Tranh AI trên ổ D…</div>
          <div class="placeholder-title">${escapeHtml(prompt.slice(0, 88))}</div>
          <div class="placeholder-sub">Tự động gọi HF Space FLUX / Z-Image / SD3.5 hoặc Pollinations (thường mất 5–20 giây).</div>
        </div>
      `;
    }
  }

  try {
    const data = await api("/api/images/generate", {
      method: "POST",
      body: JSON.stringify({
        prompt,
        creationMode: state.imageCreationMode,
        posterStyle: state.selectedPosterStyle,
        artStyle: state.selectedImageStyle,
        aspect: $("img-aspect")?.value || "4:5",
        count: Number($("img-count")?.value) || 1,
        provider: $("img-provider")?.value || "auto",
        negativeNotes: ($("img-negative")?.value || "").trim() || undefined,
        attachedAssets: state.posterAttachedAssets.map((a) => a.filename),
        attachedDocs: attachedDocs.length ? attachedDocs : undefined,
        engine: $("studio-engine")?.value || "agy-cli",
        model: $("studio-model")?.value || "default",
      }),
    });

    if (data.mode === "poster" && data.job) {
      toast("Antigravity đang tải logo/QR thật & thiết kế Poster 2× Retina…", "ok");
      upsertJob(data.job);
      attachLiveJob(data.job);
      switchStagePane("activity");
      return;
    }

    const created = data.images || [];
    if (created.length) {
      state.images = [...created.reverse(), ...state.images];
      state.selectedImageId = created[created.length - 1].id;
      toast(`Đã sinh xong ${created.length} ảnh AI và lưu trên ổ D!`, "ok");
      renderRecentVideosStrip();
      renderVideosGrid();
      renderJobsSummary();
      if (state.activeTab === "studio" && state.activeMedium === "image") {
        syncRouteUrl({ replace: true });
      }
    }
  } catch (err) {
    toast(err.message, "err");
  } finally {
    btn.disabled = false;
    renderImageStudio();
  }
}

document.querySelectorAll("[data-img-mode]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.imageCreationMode = btn.dataset.imgMode || "auto";
    document.querySelectorAll("[data-img-mode]").forEach((b) =>
      b.classList.toggle("active", b.dataset.imgMode === state.imageCreationMode)
    );
    renderImageStudio();
  });
});

document.querySelectorAll("[data-poster-style]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.selectedPosterStyle = btn.dataset.posterStyle || "auto";
    document.querySelectorAll("[data-poster-style]").forEach((b) =>
      b.classList.toggle("active", b.dataset.posterStyle === state.selectedPosterStyle)
    );
    renderImageStudio();
  });
});

$("btn-upload-poster-asset")?.addEventListener("click", () => {
  $("poster-asset-upload-input")?.click();
});

$("poster-asset-upload-input")?.addEventListener("change", async (e) => {
  const files = Array.from(e.target.files || []);
  e.target.value = "";
  for (const file of files) {
    try {
      const res = await fetch(agentUrl("/api/images/upload-asset"), {
        method: "POST",
        headers: agentHeaders({
          "Content-Type": file.type || "application/octet-stream",
          "X-Filename": encodeURIComponent(file.name),
        }),
        body: file,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Tải logo thất bại.");
      if (json.asset?.filename) {
        state.posterAttachedAssets.push({
          filename: json.asset.filename,
          originalName: file.name,
        });
      }
    } catch (err) {
      toast(err.message, "err");
    }
  }
  renderPosterAttachedAssets();
  renderImageStudio();
});

async function runRevisePoster() {
  const active = state.images.find((im) => im.id === state.selectedImageId);
  const input = $("img-poster-revise-input");
  const instruction = (input?.value || "").trim();
  if (!active || active.kind !== "poster") return;
  if (!instruction) {
    toast("Hãy nhập yêu cầu chỉnh sửa poster.", "err");
    input?.focus();
    return;
  }
  const btn = $("btn-revise-poster");
  btn.disabled = true;
  try {
    const data = await api(`/api/images/${encodeURIComponent(active.id)}/revise`, {
      method: "POST",
      body: JSON.stringify({
        instruction,
        attachedAssets: state.posterAttachedAssets.map((a) => a.filename),
        engine: $("studio-engine")?.value || "agy-cli",
        model: $("studio-model")?.value || "default",
      }),
    });
    if (input) input.value = "";
    toast("Antigravity đang sửa Poster & render lại PNG 2× Retina…", "ok");
    if (data.job) {
      upsertJob(data.job);
      attachLiveJob(data.job);
      switchStagePane("activity");
    }
  } catch (err) {
    toast(err.message, "err");
  } finally {
    btn.disabled = false;
  }
}

$("btn-revise-poster")?.addEventListener("click", runRevisePoster);
$("img-poster-revise-input")?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    runRevisePoster();
  }
});

document.querySelectorAll("[data-img-style]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.selectedImageStyle = btn.dataset.imgStyle || "cinematic";
    document.querySelectorAll("[data-img-style]").forEach((b) =>
      b.classList.toggle("active", b.dataset.imgStyle === state.selectedImageStyle)
    );
    renderImageStudio();
  });
});

["img-aspect", "img-count", "img-provider", "img-prompt"].forEach((id) => {
  $(id)?.addEventListener("input", renderImageStudio);
  $(id)?.addEventListener("change", renderImageStudio);
});

$("img-prompt")?.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    runGenerateImage();
  }
});

$("btn-run-create-image")?.addEventListener("click", runGenerateImage);

$("btn-copy-stage-img-prompt")?.addEventListener("click", async () => {
  const active = state.images.find((im) => im.id === state.selectedImageId);
  if (!active) return;
  await navigator.clipboard.writeText(active.prompt);
  toast("Đã sao chép Prompt ảnh vào clipboard.", "ok");
});

$("btn-reuse-stage-img")?.addEventListener("click", () => {
  const active = state.images.find((im) => im.id === state.selectedImageId);
  if (!active) return;
  $("img-prompt").value = active.prompt;
  state.selectedImageStyle = active.artStyle || "cinematic";
  $("img-aspect").value = active.aspect || "1:1";
  document.querySelectorAll("[data-img-style]").forEach((b) =>
    b.classList.toggle("active", b.dataset.imgStyle === state.selectedImageStyle)
  );
  $("img-prompt").focus();
  toast("Đã nạp lại Prompt & cấu hình — bấm Sinh Ảnh AI để tạo biến thể mới.");
});

$("btn-delete-stage-img")?.addEventListener("click", async () => {
  const active = state.images.find((im) => im.id === state.selectedImageId);
  if (!active) return;
  if (!confirm(`Xoá vĩnh viễn ảnh "${active.filename}"?`)) return;
  try {
    await api(`/api/images/${encodeURIComponent(active.id)}`, { method: "DELETE" });
    state.images = state.images.filter((im) => im.id !== active.id);
    state.selectedImageId = state.images[0]?.id || null;
    toast("Đã xoá ảnh.", "ok");
    renderImageStudio();
    renderRecentVideosStrip();
    renderVideosGrid();
    renderJobsSummary();
    if (state.activeTab === "studio" && state.activeMedium === "image") {
      syncRouteUrl({ replace: true });
    }
  } catch (err) {
    toast(err.message, "err");
  }
});

// ============================================================================
// XƯỞNG SLIDE THUYẾT TRÌNH (SLIDE DECK STUDIO)
// ============================================================================

function renderSlideStudio() {
  const count = Number($("slide-count")?.value) || 8;
  const aspect = $("slide-aspect")?.value || "16:9";
  const deckType = $("slide-deck-type")?.value || "Bài giảng trực quan";
  const styleId = $("slide-style-select")?.value || state.selectedStyleId;
  const style = state.styles.find((s) => s.id === styleId) || state.styles[0];
  const vis = getVisual(style?.defaultTheme || "paper-editorial");

  const dockMeta = $("slide-dock-meta");
  if (dockMeta) dockMeta.textContent = `${deckType} · Xuất HTML & PDF`;

  const draft = $("slide-draft-preview");
  const iframe = $("slide-stage-iframe");
  const toolbar = $("slide-stage-toolbar");
  const activeTools = $("slide-active-tools");
  const inspStatus = $("slide-insp-status");
  const sorter = $("slide-stage-sorter");

  if (state.activeSlideSlug && state.activeSlideDeck) {
    const deck = state.activeSlideDeck;
    draft?.classList.add("hidden");
    iframe?.classList.remove("hidden");
    toolbar?.classList.remove("hidden");
    activeTools?.classList.remove("hidden");
    if (inspStatus) inspStatus.textContent = `${deck.slides.length} trang`;

    if (state.activeMedium === "slide") {
      $("stage-mode-label").textContent = `${deck.aspect} · ${deck.slides.length} slide · ${deck.theme}`;
    }

    const total = deck.slides.length || 1;
    const cur = Math.max(0, Math.min(total - 1, state.activeSlideIndex));
    $("slide-stage-counter").textContent = `${String(cur + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    const note = deck.slides[cur]?.speakerNotes || "Chưa có ghi chú thuyết trình cho trang này.";
    $("slide-speaker-note").textContent = note;

    if (sorter) {
      sorter.innerHTML = deck.slides
        .map(
          (sl, idx) => `
          <button type="button" class="sorter-chip ${
            idx === cur ? "active" : ""
          }" data-goto-slide="${idx}" title="${escapeHtml(sl.title || sl.layout)}">
            ${String(idx + 1).padStart(2, "0")} · ${escapeHtml(sl.title || sl.layout)}
          </button>
        `
        )
        .join("");
      sorter.querySelectorAll("[data-goto-slide]").forEach((btn) => {
        btn.addEventListener("click", () => gotoStageSlide(Number(btn.dataset.gotoSlide)));
      });
    }
  } else {
    draft?.classList.remove("hidden");
    iframe?.classList.add("hidden");
    toolbar?.classList.add("hidden");
    activeTools?.classList.add("hidden");
    if (inspStatus) inspStatus.textContent = "Bản nháp mới";

    if (state.activeMedium === "slide") {
      $("stage-mode-label").textContent = `${aspect} · ${count} slide · HTML/PDF`;
    }

    if (draft) {
      draft.className = `slide-draft-preview ${aspect === "4:3" ? "aspect-4-3" : ""}`;
      draft.style.backgroundColor = vis.bg;
      draft.style.color = vis.ink;
      const kicker = $("slide-draft-style-name");
      if (kicker) {
        kicker.textContent = style ? style.name : "Tạp chí Giấy Biên tập";
        kicker.style.color = vis.accent;
      }
      $("slide-draft-type").textContent = deckType;
      $("slide-draft-meta").textContent = `${count} slide · ${aspect}`;
      const topicVal = ($("slide-topic")?.value || "").trim();
      const firstSlideDoc = state.attachedDocs.slide[0]?.filename || "";
      $("slide-draft-title").textContent =
        (topicVal || (firstSlideDoc ? `Tài liệu: ${firstSlideDoc}` : "")).slice(0, 76) ||
        "Nhập chủ đề bài thuyết trình ở thanh lệnh bên dưới";
    }

    if (sorter) {
      if (state.slides.length) {
        sorter.innerHTML = state.slides
          .slice(0, 8)
          .map(
            (sl) => `
            <button type="button" class="sorter-chip" data-open-deck-chip="${escapeHtml(sl.slug)}">
              ${escapeHtml(sl.title)} (${sl.slideCount} trang)
            </button>
          `
          )
          .join("");
        sorter.querySelectorAll("[data-open-deck-chip]").forEach((btn) => {
          btn.addEventListener("click", () => loadSlideDeckOnStage(btn.dataset.openDeckChip));
        });
      } else {
        sorter.innerHTML = "";
      }
    }
  }
}

async function loadSlideDeckOnStage(slug, { syncUrl = true, replace = false } = {}) {
  try {
    const detail = await api(`/api/slides/${encodeURIComponent(slug)}`);
    state.activeSlideSlug = slug;
    state.activeSlideDeck = detail.deck;
    state.activeSlideIndex = 0;

    const fullUrl = agentMediaUrl(detail.summary.deckUrl);
    const embedUrl = `${fullUrl}${fullUrl.includes("?") ? "&" : "?"}embed=1&v=${Date.now()}`;
    const iframe = $("slide-stage-iframe");
    if (iframe) iframe.src = embedUrl;
    const presentLink = $("btn-slide-present");
    if (presentLink) presentLink.href = fullUrl;
    const jsonEditor = $("slide-json-editor");
    if (jsonEditor) jsonEditor.value = detail.rawJson || JSON.stringify(detail.deck, null, 2);

    renderSlideStudio();
    if (syncUrl && state.activeTab === "studio" && state.activeMedium === "slide") {
      syncRouteUrl({ replace });
    } else {
      updateDocumentTitle();
    }
  } catch (err) {
    toast(err.message, "err");
  }
}

function gotoStageSlide(index) {
  const total = state.activeSlideDeck?.slides?.length || 1;
  const clamped = Math.max(0, Math.min(total - 1, index));
  state.activeSlideIndex = clamped;
  const iframe = $("slide-stage-iframe");
  try {
    iframe?.contentWindow?.postMessage({ type: "lcc-slide-goto", index: clamped }, "*");
  } catch {
    // ignore cross-origin postMessage issues
  }
  renderSlideStudio();
}

window.addEventListener("message", (e) => {
  if (e.data?.type === "lcc-slide-change" && typeof e.data.index === "number") {
    state.activeSlideIndex = e.data.index;
    renderSlideStudio();
  }
});

async function runCreateSlideDeck() {
  const topic = ($("slide-topic")?.value || "").trim();
  const attachedDocs = state.attachedDocs.slide.map((d) => ({ id: d.id, filename: d.filename }));
  if (!topic && !attachedDocs.length) {
    toast("Hãy nhập chủ đề hoặc đính kèm tệp tài liệu trước.", "err");
    $("slide-topic")?.focus();
    return;
  }
  const btn = $("btn-run-create-slide");
  btn.disabled = true;
  try {
    const res = await api("/api/slides/generate", {
      method: "POST",
      body: JSON.stringify({
        topic,
        slideCount: Number($("slide-count")?.value) || 8,
        aspect: $("slide-aspect")?.value || "16:9",
        deckType: $("slide-deck-type")?.value || "Bài giảng trực quan",
        styleId: $("slide-style-select")?.value || state.selectedStyleId,
        audience: ($("slide-audience")?.value || "").trim() || undefined,
        notes: ($("slide-notes")?.value || "").trim() || undefined,
        attachedDocs: attachedDocs.length ? attachedDocs : undefined,
        engine: $("studio-engine").value,
        model: $("studio-model").value,
      }),
    });
    toast(`Antigravity đang soạn bộ slide "${res.slug}"…`, "ok");
    upsertJob(res.job);
    switchStagePane("activity");
    attachLiveJob(res.job);
    await refreshJobsList();
  } catch (err) {
    toast(err.message, "err");
  } finally {
    btn.disabled = false;
  }
}

["slide-topic", "slide-count", "slide-aspect", "slide-deck-type", "slide-style-select"].forEach(
  (id) => {
    $(id)?.addEventListener("input", renderSlideStudio);
    $(id)?.addEventListener("change", renderSlideStudio);
  }
);

$("slide-topic")?.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    runCreateSlideDeck();
  }
});

$("btn-run-create-slide")?.addEventListener("click", runCreateSlideDeck);
$("btn-slide-prev")?.addEventListener("click", () => gotoStageSlide(state.activeSlideIndex - 1));
$("btn-slide-next")?.addEventListener("click", () => gotoStageSlide(state.activeSlideIndex + 1));
$("btn-slide-new-draft")?.addEventListener("click", () => {
  state.activeSlideSlug = null;
  state.activeSlideDeck = null;
  state.activeSlideIndex = 0;
  renderSlideStudio();
  $("slide-topic")?.focus();
});

$("btn-slide-print")?.addEventListener("click", () => {
  const iframe = $("slide-stage-iframe");
  try {
    iframe?.contentWindow?.focus();
    iframe?.contentWindow?.print();
  } catch {
    const href = $("btn-slide-present")?.href;
    if (href) window.open(href, "_blank", "noopener");
  }
});

$("btn-revise-slide")?.addEventListener("click", async () => {
  if (!state.activeSlideSlug) return;
  const instruction = ($("slide-revise-input")?.value || "").trim();
  if (!instruction) {
    toast("Hãy nhập yêu cầu chỉnh sửa bộ slide.", "err");
    return;
  }
  try {
    const { job } = await api(
      `/api/slides/${encodeURIComponent(state.activeSlideSlug)}/revise`,
      {
        method: "POST",
        body: JSON.stringify({
          instruction,
          engine: $("studio-engine").value,
          model: $("studio-model").value,
        }),
      }
    );
    $("slide-revise-input").value = "";
    toast("Đã gửi yêu cầu sửa bộ slide tới Antigravity!", "ok");
    upsertJob(job);
    switchStagePane("activity");
    attachLiveJob(job);
  } catch (err) {
    toast(err.message, "err");
  }
});

$("btn-save-slide-json")?.addEventListener("click", async () => {
  if (!state.activeSlideSlug) return;
  try {
    await api(`/api/slides/${encodeURIComponent(state.activeSlideSlug)}`, {
      method: "PUT",
      body: JSON.stringify({ rawJson: $("slide-json-editor").value }),
    });
    toast("Đã lưu và biên dịch lại bộ slide!", "ok");
    await bootstrap(false);
    await loadSlideDeckOnStage(state.activeSlideSlug);
  } catch (err) {
    toast(err.message, "err");
  }
});

$("btn-delete-slide")?.addEventListener("click", async () => {
  if (!state.activeSlideSlug) return;
  if (!confirm(`Xoá vĩnh viễn bộ slide "${state.activeSlideSlug}"?`)) return;
  try {
    await api(`/api/slides/${encodeURIComponent(state.activeSlideSlug)}`, {
      method: "DELETE",
    });
    toast(`Đã xoá bộ slide "${state.activeSlideSlug}".`, "ok");
    state.activeSlideSlug = null;
    state.activeSlideDeck = null;
    await bootstrap(false);
    renderSlideStudio();
    if (state.activeTab === "studio" && state.activeMedium === "slide") {
      syncRouteUrl({ replace: true });
    }
  } catch (err) {
    toast(err.message, "err");
  }
});

bindDocComposerUpload("video", "dock-video", "btn-attach-video-doc", "video-doc-upload-input");
bindDocComposerUpload("image", "dock-image", "btn-attach-image-doc", "image-doc-upload-input");
bindDocComposerUpload("slide", "dock-slide", "btn-attach-slide-doc", "slide-doc-upload-input");

applyRouteFromLocation({ loadRemote: false, canonicalize: true });
bootstrap();
