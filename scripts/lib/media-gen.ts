import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { AspectRatio, SceneSpec, Storyboard } from "../../src/types/storyboard";
import { runFfmpeg } from "./ffmpeg-bin";
import type { ImageProviderMode, ResolvedStudioConfig, StockProviderMode } from "./studio-config";

export interface GeneratedMediaResult {
  provider: string;
  filePath: string;
  ext: string;
  cached: boolean;
}

export interface StockMediaHit {
  id: string;
  provider: "pexels" | "pixabay" | "wikimedia" | "openverse" | "nasa";
  kind: "video" | "image";
  title: string;
  previewUrl: string;
  downloadUrl: string;
  width: number;
  height: number;
  durationSec?: number;
}

export const ART_STYLE_PROMPTS: Record<string, string> = {
  cinematic:
    "cinematic film still, dramatic golden hour lighting, volumetric atmosphere, shallow depth of field, rich color grading, ultra detailed, no text, no watermark",
  anime:
    "Studio Ghibli and Makoto Shinkai anime background illustration, luminous painterly sky, crisp lineart, vibrant warm light, high detail, no text, no watermark",
  "pixar-3d":
    "3D Pixar Disney animated movie still, soft global illumination, charming stylized characters and props, expressive cinematic lighting, octane render, no text",
  watercolor:
    "warm hand-painted watercolor storybook illustration on textured cream paper, gentle ink linework, nostalgic Vietnamese palette, soft washes, no text",
  noir:
    "moody film noir illustration, dramatic chiaroscuro rim lighting, deep slate shadows, amber highlights, atmospheric mist, cinematic composition, no text",
  cyberpunk:
    "futuristic cyberpunk concept art, neon cyan and amber rim light, volumetric rain reflections, sleek sci-fi architecture, ultra crisp, no text",
  photorealistic:
    "editorial National Geographic photography, natural light, sharp focus, authentic textures, cinematic framing, no text, no watermark",
  "oil-painting":
    "museum-quality classical oil painting, expressive brushwork, warm chiaroscuro lighting, rich pigments, storybook epic mood, no text",
};

const USER_AGENT = "VietMultiModeVideoStudio/2.0 (https://localhost; local creative studio)";

let comfyPingCache: { url: string; ok: boolean; at: number } | null = null;
let lastPollinationsCallAt = 0;

function aspectToDims(aspect: AspectRatio): {
  width: number;
  height: number;
  sd35W: number;
  sd35H: number;
  zImgRes: string;
  aspectStr: string;
  openaiSize: string;
} {
  if (aspect === "16:9") {
    return {
      width: 1280,
      height: 768,
      sd35W: 1024,
      sd35H: 576,
      zImgRes: "1280x720 ( 16:9 )",
      aspectStr: "16:9",
      openaiSize: "1536x1024",
    };
  }
  if (aspect === "1:1") {
    return {
      width: 1024,
      height: 1024,
      sd35W: 1024,
      sd35H: 1024,
      zImgRes: "1024x1024 ( 1:1 )",
      aspectStr: "1:1",
      openaiSize: "1024x1024",
    };
  }
  return {
    width: 768,
    height: 1280,
    sd35W: 576,
    sd35H: 1024,
    zImgRes: "720x1280 ( 9:16 )",
    aspectStr: "9:16",
    openaiSize: "1024x1536",
  };
}

function buildEnhancedPrompt(prompt: string, artStyle?: string): string {
  const styleKey = (artStyle || "cinematic").trim().toLowerCase();
  const suffix =
    ART_STYLE_PROMPTS[styleKey] ||
    `${styleKey} style illustration, cinematic lighting, no text, no watermark`;
  return `${prompt.trim()}, ${suffix}`;
}

function shaKey(parts: string[]): string {
  return crypto.createHash("sha256").update(parts.join("|")).digest("hex").slice(0, 20);
}

function detectImageExt(contentType: string, fallbackUrl = ""): string {
  const ct = contentType.toLowerCase();
  if (ct.includes("webp") || /\.webp(\?|$)/i.test(fallbackUrl)) return ".webp";
  if (ct.includes("jpeg") || ct.includes("jpg") || /\.jpe?g(\?|$)/i.test(fallbackUrl)) return ".jpg";
  return ".png";
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 45000
): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const headers = new Headers(init.headers || {});
    if (!headers.has("User-Agent")) {
      headers.set("User-Agent", USER_AGENT);
    }
    return await fetch(url, { ...init, headers, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * Calls a public Gradio 5 Hugging Face Space via `/gradio_api/call/<endpoint>`
 * (zero API key required; uses optional HF_TOKEN if present for higher ZeroGPU quota).
 */
async function callGradioImageSpace(options: {
  spaceUrl: string;
  endpoint: string;
  data: unknown[];
  hfToken?: string | null;
  timeoutMs?: number;
}): Promise<{ buffer: Buffer; ext: string } | null> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (options.hfToken) {
    headers.Authorization = `Bearer ${options.hfToken}`;
  }

  const base = options.spaceUrl.replace(/\/+$/, "");
  const ep = options.endpoint.replace(/^\/+/, "");
  const postRes = await fetchWithTimeout(
    `${base}/gradio_api/call/${ep}`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({ data: options.data }),
    },
    18000
  );
  if (!postRes.ok) return null;
  const { event_id } = (await postRes.json()) as { event_id?: string };
  if (!event_id) return null;

  const sseRes = await fetchWithTimeout(
    `${base}/gradio_api/call/${ep}/${encodeURIComponent(event_id)}`,
    { headers: options.hfToken ? { Authorization: `Bearer ${options.hfToken}` } : {} },
    options.timeoutMs ?? 55000
  );
  if (!sseRes.ok) return null;
  const body = await sseRes.text();
  if (!body.includes("event: complete")) return null;

  // Extract first returned Gradio image file URL
  const urlMatch = body.match(/https?:\/\/[^"'\s\\]+\.(?:webp|png|jpe?g)/i);
  let imageUrl = urlMatch?.[0];
  if (!imageUrl) {
    const pathMatch = body.match(/"path"\s*:\s*"([^"]+\.(?:webp|png|jpe?g))"/i);
    if (pathMatch?.[1]) {
      imageUrl = `${base}/gradio_api/file=${pathMatch[1]}`;
    }
  }
  if (!imageUrl) return null;

  const dl = await fetchWithTimeout(
    imageUrl,
    { headers: options.hfToken ? { Authorization: `Bearer ${options.hfToken}` } : {} },
    25000
  );
  if (!dl.ok) return null;
  const buf = Buffer.from(await dl.arrayBuffer());
  if (buf.length < 6000) return null;
  return {
    buffer: buf,
    ext: detectImageExt(dl.headers.get("content-type") || "", imageUrl),
  };
}

/**
 * Zero-key Hugging Face Space AI Image Waterfall:
 * 1) black-forest-labs/FLUX.1-schnell (~5s)
 * 2) Tongyi-MAI/Z-Image-Turbo (~9s)
 * 3) stabilityai/stable-diffusion-3.5-large-turbo (~7s)
 */
async function generateViaHfSpaces(
  config: ResolvedStudioConfig,
  prompt: string,
  aspect: AspectRatio,
  cacheDir: string,
  cacheKey: string
): Promise<{ filePath: string; ext: string; spaceName: string } | null> {
  const dims = aspectToDims(aspect);
  const seed = parseInt(shaKey([prompt]).slice(0, 7), 16) % 2_000_000_000;

  const spaces: Array<{ name: string; spaceUrl: string; endpoint: string; data: unknown[] }> = [
    {
      name: "hf-space:FLUX.1-schnell",
      spaceUrl: "https://black-forest-labs-flux-1-schnell.hf.space",
      endpoint: "infer",
      data: [prompt, seed, false, dims.width, dims.height, 4],
    },
    {
      name: "hf-space:Z-Image-Turbo",
      spaceUrl: "https://tongyi-mai-z-image-turbo.hf.space",
      endpoint: "generate",
      data: [prompt, dims.zImgRes, seed, 8, 3.0, false, []],
    },
    {
      name: "hf-space:SD3.5-Turbo",
      spaceUrl: "https://stabilityai-stable-diffusion-3-5-large-turbo.hf.space",
      endpoint: "infer",
      data: [
        prompt,
        "blurry, text, watermark, signature, low quality, distorted",
        seed,
        false,
        dims.sd35W,
        dims.sd35H,
        0.0,
        4,
      ],
    },
  ];

  for (const sp of spaces) {
    try {
      const res = await callGradioImageSpace({
        spaceUrl: sp.spaceUrl,
        endpoint: sp.endpoint,
        data: sp.data,
        hfToken: config.media.hfToken,
      });
      if (res) {
        const outFile = path.join(cacheDir, `${cacheKey}${res.ext}`);
        fs.writeFileSync(outFile, res.buffer);
        return { filePath: outFile, ext: res.ext, spaceName: sp.name };
      }
    } catch {
      // Try next public Space automatically
    }
  }
  return null;
}

async function generateViaGemini(
  config: ResolvedStudioConfig,
  prompt: string,
  aspect: AspectRatio,
  outFile: string
): Promise<boolean> {
  const apiKey = config.media.geminiApiKey;
  if (!apiKey) return false;
  const { aspectStr } = aspectToDims(aspect);
  const model = config.media.geminiModel || "imagen-3.0-generate-002";

  const predictUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:predict?key=${encodeURIComponent(apiKey)}`;
  const res = await fetchWithTimeout(predictUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      instances: [{ prompt }],
      parameters: { sampleCount: 1, aspectRatio: aspectStr },
    }),
  });

  if (res.ok) {
    const data = (await res.json()) as {
      predictions?: Array<{ bytesBase64Encoded?: string }>;
    };
    const b64 = data.predictions?.[0]?.bytesBase64Encoded;
    if (b64) {
      fs.writeFileSync(outFile, Buffer.from(b64, "base64"));
      return true;
    }
  }

  const genUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-preview-image-generation:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res2 = await fetchWithTimeout(genUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `Generate a ${aspectStr} high-resolution artwork: ${prompt}` }] }],
      generationConfig: { responseModalities: ["IMAGE", "TEXT"] },
    }),
  });
  if (res2.ok) {
    const data2 = (await res2.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ inlineData?: { data?: string } }> };
      }>;
    };
    const parts = data2.candidates?.[0]?.content?.parts || [];
    const imgPart = parts.find((p) => p.inlineData?.data);
    if (imgPart?.inlineData?.data) {
      fs.writeFileSync(outFile, Buffer.from(imgPart.inlineData.data, "base64"));
      return true;
    }
  }

  return false;
}

async function generateViaOpenAI(
  config: ResolvedStudioConfig,
  prompt: string,
  aspect: AspectRatio,
  outFile: string
): Promise<boolean> {
  const apiKey = config.media.openaiApiKey;
  if (!apiKey) return false;
  const { openaiSize } = aspectToDims(aspect);
  const model = config.media.openaiModel || "gpt-image-1";

  const body: Record<string, unknown> = {
    model,
    prompt,
    size:
      model === "dall-e-3"
        ? aspect === "16:9"
          ? "1792x1024"
          : aspect === "9:16"
            ? "1024x1792"
            : "1024x1024"
        : openaiSize,
    n: 1,
  };
  if (model === "dall-e-3") body.response_format = "b64_json";

  const res = await fetchWithTimeout("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) return false;
  const json = (await res.json()) as { data?: Array<{ b64_json?: string; url?: string }> };
  const first = json.data?.[0];
  if (first?.b64_json) {
    fs.writeFileSync(outFile, Buffer.from(first.b64_json, "base64"));
    return true;
  }
  if (first?.url) {
    const dl = await fetchWithTimeout(first.url);
    if (dl.ok) {
      fs.writeFileSync(outFile, Buffer.from(await dl.arrayBuffer()));
      return true;
    }
  }
  return false;
}

async function generateViaHuggingFace(
  config: ResolvedStudioConfig,
  prompt: string,
  aspect: AspectRatio,
  outFile: string
): Promise<boolean> {
  const token = config.media.hfToken;
  if (!token) return false;
  const { width, height } = aspectToDims(aspect);
  const model = config.media.hfModel || "black-forest-labs/FLUX.1-schnell";

  const res = await fetchWithTimeout(
    `https://router.huggingface.co/hf-inference/models/${model}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: { width, height },
      }),
    },
    60000
  );
  if (!res.ok) return false;
  const ct = res.headers.get("content-type") || "";
  if (!ct.startsWith("image/")) return false;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 6000) return false;
  fs.writeFileSync(outFile, buf);
  return true;
}

async function isComfyReachable(baseUrl: string): Promise<boolean> {
  const now = Date.now();
  if (comfyPingCache && comfyPingCache.url === baseUrl && now - comfyPingCache.at < 60_000) {
    return comfyPingCache.ok;
  }
  try {
    const ping = await fetchWithTimeout(`${baseUrl}/system_stats`, {}, 1200);
    comfyPingCache = { url: baseUrl, ok: ping.ok, at: now };
    return ping.ok;
  } catch {
    comfyPingCache = { url: baseUrl, ok: false, at: now };
    return false;
  }
}

async function generateViaComfyUI(
  config: ResolvedStudioConfig,
  prompt: string,
  aspect: AspectRatio,
  outFile: string
): Promise<boolean> {
  const baseUrl = config.media.comfyuiUrl;
  if (!baseUrl) return false;
  if (!(await isComfyReachable(baseUrl))) return false;

  let ckptName = "v1-5-pruned-emaonly.safetensors";
  try {
    const infoRes = await fetchWithTimeout(`${baseUrl}/object_info/CheckpointLoaderSimple`, {}, 4000);
    if (infoRes.ok) {
      const info = (await infoRes.json()) as {
        CheckpointLoaderSimple?: { input?: { required?: { ckpt_name?: [string[]] } } };
      };
      const list = info.CheckpointLoaderSimple?.input?.required?.ckpt_name?.[0];
      if (Array.isArray(list) && list.length > 0) ckptName = list[0];
    }
  } catch {
    // use fallback
  }

  const { width, height } = aspectToDims(aspect);
  const w = Math.round(width / 64) * 64;
  const h = Math.round(height / 64) * 64;
  const seed = Math.floor(Math.random() * 1_000_000_000);

  const workflow = {
    "3": {
      class_type: "KSampler",
      inputs: {
        seed,
        steps: 20,
        cfg: 7,
        sampler_name: "euler",
        scheduler: "normal",
        denoise: 1,
        model: ["4", 0],
        positive: ["6", 0],
        negative: ["7", 0],
        latent_image: ["5", 0],
      },
    },
    "4": { class_type: "CheckpointLoaderSimple", inputs: { ckpt_name: ckptName } },
    "5": { class_type: "EmptyLatentImage", inputs: { width: w, height: h, batch_size: 1 } },
    "6": { class_type: "CLIPTextEncode", inputs: { text: prompt, clip: ["4", 1] } },
    "7": {
      class_type: "CLIPTextEncode",
      inputs: { text: "blurry, low quality, text, watermark, signature, distorted", clip: ["4", 1] },
    },
    "8": { class_type: "VAEDecode", inputs: { samples: ["3", 0], vae: ["4", 2] } },
    "9": { class_type: "SaveImage", inputs: { filename_prefix: "studio_scene", images: ["8", 0] } },
  };

  const queueRes = await fetchWithTimeout(`${baseUrl}/prompt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: workflow }),
  });
  if (!queueRes.ok) return false;
  const { prompt_id } = (await queueRes.json()) as { prompt_id?: string };
  if (!prompt_id) return false;

  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    await sleep(1500);
    const histRes = await fetchWithTimeout(`${baseUrl}/history/${prompt_id}`, {}, 5000);
    if (!histRes.ok) continue;
    const hist = (await histRes.json()) as Record<
      string,
      { outputs?: Record<string, { images?: Array<{ filename: string; subfolder: string; type: string }> }> }
    >;
    const imgs = hist[prompt_id]?.outputs?.["9"]?.images;
    if (imgs && imgs.length > 0) {
      const img = imgs[0];
      const viewUrl = `${baseUrl}/view?filename=${encodeURIComponent(img.filename)}&subfolder=${encodeURIComponent(img.subfolder || "")}&type=${encodeURIComponent(img.type || "output")}`;
      const dl = await fetchWithTimeout(viewUrl, {}, 15000);
      if (dl.ok) {
        fs.writeFileSync(outFile, Buffer.from(await dl.arrayBuffer()));
        return true;
      }
      return false;
    }
  }
  return false;
}

async function generateViaPollinations(
  prompt: string,
  aspect: AspectRatio,
  cacheDir: string,
  cacheKey: string
): Promise<{ filePath: string; ext: string } | null> {
  const { width, height } = aspectToDims(aspect);
  const seed = parseInt(shaKey([prompt]).slice(0, 6), 16);
  const models = ["flux", "turbo"];

  for (let i = 0; i < models.length; i++) {
    const gap = Date.now() - lastPollinationsCallAt;
    if (gap < 1800) await sleep(1800 - gap);
    lastPollinationsCallAt = Date.now();

    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${width}&height=${height}&model=${models[i]}&nologo=true&seed=${seed + i}`;
    try {
      const res = await fetchWithTimeout(url, { headers: { Accept: "image/*" } }, 38000);
      if (!res.ok) continue;
      const ct = res.headers.get("content-type") || "";
      if (!ct.startsWith("image/")) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 8000) continue;
      const ext = detectImageExt(ct, url);
      const outFile = path.join(cacheDir, `${cacheKey}${ext}`);
      fs.writeFileSync(outFile, buf);
      return { filePath: outFile, ext };
    } catch {
      // retry with next model
    }
  }
  return null;
}

function generateProceduralFallback(
  config: ResolvedStudioConfig,
  prompt: string,
  artStyle: string,
  aspect: AspectRatio,
  outFile: string
): boolean {
  const { width, height } = aspectToDims(aspect);
  const py = config.tts.local.pythonExecutable;
  const script = path.join(config.workspaceRoot, "scripts", "python", "make_procedural_art.py");
  if (!fs.existsSync(py) || !fs.existsSync(script)) return false;
  execFileSync(py, [script, outFile, prompt, artStyle || "cinematic", String(width), String(height)], {
    stdio: "pipe",
    env: { ...process.env, TEMP: config.paths.tempDir, TMP: config.paths.tempDir },
  });
  return fs.existsSync(outFile);
}

/**
 * Generates an AI image for a scene with Drive-D SHA256 cache & zero-key multi-provider waterfall:
 * Gemini (if key) → ComfyUI (if running) → OpenAI (if key) → HF Inference (if token)
 * → HF Space FLUX.1-schnell / Z-Image-Turbo / SD3.5-Turbo (100% FREE, NO KEY)
 * → Pollinations flux/turbo (100% FREE, NO KEY) → Offline Procedural Pillow Art.
 */
export async function generateSceneImage(
  config: ResolvedStudioConfig,
  options: {
    prompt: string;
    artStyle?: string;
    aspect: AspectRatio;
    providerOverride?: ImageProviderMode;
    force?: boolean;
  }
): Promise<GeneratedMediaResult> {
  const provider = options.providerOverride || config.media.imageProvider || "auto";
  const style = options.artStyle || "cinematic";
  const enhancedPrompt = buildEnhancedPrompt(options.prompt, style);
  const cacheDir = path.join(config.paths.cacheDir, "media", "images");
  fs.mkdirSync(cacheDir, { recursive: true });

  const cacheKey = shaKey([provider, style, options.aspect, enhancedPrompt]);
  if (!options.force) {
    for (const ext of [".webp", ".png", ".jpg"]) {
      const candidate = path.join(cacheDir, `${cacheKey}${ext}`);
      if (fs.existsSync(candidate) && fs.statSync(candidate).size > 4000) {
        return { provider: "cache", filePath: candidate, ext, cached: true };
      }
    }
  }

  const order: ImageProviderMode[] =
    provider === "auto"
      ? ["gemini", "comfyui", "openai", "hf", "hf-space", "pollinations", "procedural"]
      : [provider, "hf-space", "pollinations", "procedural"];

  const defaultPng = path.join(cacheDir, `${cacheKey}.png`);

  for (const p of order) {
    try {
      if (p === "hf-space") {
        const res = await generateViaHfSpaces(config, enhancedPrompt, options.aspect, cacheDir, cacheKey);
        if (res) {
          return { provider: res.spaceName, filePath: res.filePath, ext: res.ext, cached: false };
        }
        continue;
      }
      if (p === "pollinations") {
        const res = await generateViaPollinations(enhancedPrompt, options.aspect, cacheDir, cacheKey);
        if (res) {
          return { provider: "pollinations", filePath: res.filePath, ext: res.ext, cached: false };
        }
        continue;
      }

      let ok = false;
      if (p === "gemini") ok = await generateViaGemini(config, enhancedPrompt, options.aspect, defaultPng);
      else if (p === "comfyui") ok = await generateViaComfyUI(config, enhancedPrompt, options.aspect, defaultPng);
      else if (p === "openai") ok = await generateViaOpenAI(config, enhancedPrompt, options.aspect, defaultPng);
      else if (p === "hf") ok = await generateViaHuggingFace(config, enhancedPrompt, options.aspect, defaultPng);
      else if (p === "procedural") ok = generateProceduralFallback(config, options.prompt, style, options.aspect, defaultPng);

      if (ok && fs.existsSync(defaultPng)) {
        return { provider: p, filePath: defaultPng, ext: ".png", cached: false };
      }
    } catch (err) {
      console.warn(`  [Media:${p}] Thất bại (${(err as Error).message}), chuyển nguồn kế tiếp...`);
    }
  }

  throw new Error("Không thể tạo ảnh minh họa từ các nguồn hiện có.");
}

// ============================================================================
// FREE ZERO-KEY REAL STOCK VIDEO & PHOTO PROVIDERS (Wikimedia, Openverse, NASA)
// ============================================================================

async function searchWikimediaVideos(query: string, limit = 6): Promise<StockMediaHit[]> {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(`${query} filetype:video`)}&gsrlimit=${Math.min(12, limit * 2)}&prop=imageinfo&iiprop=url|size|mime|duration&iiurlwidth=640&format=json`;
  const res = await fetchWithTimeout(url, {}, 15000);
  if (!res.ok) return [];
  const data = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          pageid: number;
          title: string;
          imageinfo?: Array<{
            url?: string;
            thumburl?: string;
            width?: number;
            height?: number;
            size?: number;
            mime?: string;
            duration?: number;
          }>;
        }
      >;
    };
  };
  const pages = Object.values(data.query?.pages || {});
  const hits: StockMediaHit[] = [];
  for (const pg of pages) {
    const ii = pg.imageinfo?.[0];
    if (!ii?.url || !ii.mime?.startsWith("video/")) continue;
    // Skip gigantic raw files (> 45 MB) so downloads stay snappy
    if (ii.size && ii.size > 45 * 1024 * 1024) continue;
    hits.push({
      id: `wm-v-${pg.pageid}`,
      provider: "wikimedia",
      kind: "video",
      title: pg.title.replace(/^File:/i, "").replace(/\.[a-z0-9]+$/i, ""),
      previewUrl: ii.thumburl || "",
      downloadUrl: ii.url,
      width: ii.width || 1280,
      height: ii.height || 720,
      durationSec: ii.duration ? Math.round(ii.duration) : undefined,
    });
    if (hits.length >= limit) break;
  }
  return hits;
}

async function searchNasaVideos(query: string, limit = 4): Promise<StockMediaHit[]> {
  const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=video&page_size=${limit}`;
  const res = await fetchWithTimeout(url, {}, 12000);
  if (!res.ok) return [];
  const data = (await res.json()) as {
    collection?: {
      items?: Array<{
        href?: string;
        data?: Array<{ nasa_id?: string; title?: string }>;
        links?: Array<{ href?: string; rel?: string }>;
      }>;
    };
  };
  const items = data.collection?.items || [];
  const hits: StockMediaHit[] = [];
  for (const it of items.slice(0, limit)) {
    const meta = it.data?.[0];
    const thumb = it.links?.find((l) => l.rel === "preview")?.href || "";
    if (!it.href) continue;
    try {
      const colRes = await fetchWithTimeout(it.href, {}, 8000);
      if (!colRes.ok) continue;
      const assets = (await colRes.json()) as string[];
      const mp4 =
        assets.find((a) => /~medium\.mp4$/i.test(a)) ||
        assets.find((a) => /~mobile\.mp4$/i.test(a)) ||
        assets.find((a) => /\.mp4$/i.test(a));
      if (!mp4) continue;
      hits.push({
        id: `nasa-v-${meta?.nasa_id || hits.length}`,
        provider: "nasa",
        kind: "video",
        title: meta?.title || query,
        previewUrl: thumb,
        downloadUrl: mp4.replace(/^http:\/\//i, "https://"),
        width: 1280,
        height: 720,
      });
    } catch {
      // skip item
    }
  }
  return hits;
}

async function searchOpenversePhotos(
  query: string,
  aspect: AspectRatio,
  limit = 6
): Promise<StockMediaHit[]> {
  const ratio = aspect === "16:9" ? "wide" : aspect === "1:1" ? "square" : "tall";
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=${limit}&aspect_ratio=${ratio}`;
  const res = await fetchWithTimeout(url, {}, 12000);
  if (!res.ok) return [];
  const data = (await res.json()) as {
    results?: Array<{
      id: string;
      title?: string;
      url?: string;
      thumbnail?: string;
      width?: number;
      height?: number;
    }>;
  };
  const hits: StockMediaHit[] = [];
  for (const r of data.results || []) {
    if (!r.url) continue;
    hits.push({
      id: `ov-p-${r.id.slice(0, 10)}`,
      provider: "openverse",
      kind: "image",
      title: r.title || query,
      previewUrl: r.thumbnail || r.url,
      downloadUrl: r.url,
      width: r.width || 1080,
      height: r.height || 1080,
    });
  }
  return hits;
}

async function searchWikimediaPhotos(query: string, limit = 6): Promise<StockMediaHit[]> {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(`${query} filetype:bitmap`)}&gsrlimit=${limit}&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=1280&format=json`;
  const res = await fetchWithTimeout(url, {}, 12000);
  if (!res.ok) return [];
  const data = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          pageid: number;
          title: string;
          imageinfo?: Array<{
            url?: string;
            thumburl?: string;
            width?: number;
            height?: number;
            mime?: string;
          }>;
        }
      >;
    };
  };
  const hits: StockMediaHit[] = [];
  for (const pg of Object.values(data.query?.pages || {})) {
    const ii = pg.imageinfo?.[0];
    if (!ii || !ii.mime?.startsWith("image/") || ii.mime.includes("svg")) continue;
    const dlUrl = ii.thumburl || ii.url;
    if (!dlUrl) continue;
    hits.push({
      id: `wm-p-${pg.pageid}`,
      provider: "wikimedia",
      kind: "image",
      title: pg.title.replace(/^File:/i, "").replace(/\.[a-z0-9]+$/i, ""),
      previewUrl: dlUrl,
      downloadUrl: dlUrl,
      width: ii.width || 1280,
      height: ii.height || 960,
    });
  }
  return hits;
}

/**
 * Searches BOTH optional keyed providers (Pexels / Pixabay) AND zero-key free public APIs
 * (Wikimedia Commons Videos & Photos, Openverse Real Photos, NASA HD Videos).
 */
export async function searchStockMedia(
  config: ResolvedStudioConfig,
  options: {
    query: string;
    kind: "video" | "image";
    aspect?: AspectRatio;
    providerOverride?: StockProviderMode;
    perPage?: number;
  }
): Promise<StockMediaHit[]> {
  const query = options.query.trim();
  if (!query) return [];
  const perPage = Math.max(1, Math.min(12, options.perPage ?? 8));
  const aspect = options.aspect ?? "9:16";
  const orientation =
    aspect === "16:9" ? "landscape" : aspect === "1:1" ? "square" : "portrait";
  const provider = options.providerOverride || config.media.stockProvider || "auto";
  if (provider === "none") return [];

  const hits: StockMediaHit[] = [];

  // 1. Pexels (if key configured)
  if ((provider === "auto" || provider === "pexels") && config.media.pexelsApiKey) {
    try {
      if (options.kind === "video") {
        const url = `https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&orientation=${orientation}&per_page=${perPage}`;
        const res = await fetchWithTimeout(url, {
          headers: { Authorization: config.media.pexelsApiKey },
        });
        if (res.ok) {
          const data = (await res.json()) as {
            videos?: Array<{
              id: number;
              duration: number;
              image: string;
              video_files: Array<{ link: string; width: number; height: number; quality: string; file_type: string }>;
            }>;
          };
          for (const v of data.videos || []) {
            const mp4s = (v.video_files || []).filter((f) => f.file_type === "video/mp4");
            const picked =
              mp4s.find((f) => f.quality === "hd" && Math.max(f.width, f.height) <= 1920) ||
              mp4s[0];
            if (!picked) continue;
            hits.push({
              id: `pexels-v-${v.id}`,
              provider: "pexels",
              kind: "video",
              title: query,
              previewUrl: v.image,
              downloadUrl: picked.link,
              width: picked.width,
              height: picked.height,
              durationSec: v.duration,
            });
          }
        }
      } else {
        const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&orientation=${orientation}&per_page=${perPage}`;
        const res = await fetchWithTimeout(url, {
          headers: { Authorization: config.media.pexelsApiKey },
        });
        if (res.ok) {
          const data = (await res.json()) as {
            photos?: Array<{
              id: number;
              alt: string;
              width: number;
              height: number;
              src: { medium: string; large2x: string; original: string };
            }>;
          };
          for (const ph of data.photos || []) {
            hits.push({
              id: `pexels-p-${ph.id}`,
              provider: "pexels",
              kind: "image",
              title: ph.alt || query,
              previewUrl: ph.src.medium,
              downloadUrl: ph.src.large2x || ph.src.original,
              width: ph.width,
              height: ph.height,
            });
          }
        }
      }
    } catch {
      // fall through
    }
  }

  // 2. Pixabay (if key configured)
  if (
    (provider === "auto" || provider === "pixabay") &&
    config.media.pixabayApiKey &&
    hits.length < perPage
  ) {
    try {
      if (options.kind === "video") {
        const url = `https://pixabay.com/api/videos/?key=${encodeURIComponent(config.media.pixabayApiKey)}&q=${encodeURIComponent(query)}&per_page=${perPage}`;
        const res = await fetchWithTimeout(url);
        if (res.ok) {
          const data = (await res.json()) as {
            hits?: Array<{
              id: number;
              tags: string;
              duration: number;
              videos: {
                medium?: { url: string; width: number; height: number; thumbnail: string };
                large?: { url: string; width: number; height: number; thumbnail: string };
              };
            }>;
          };
          for (const v of data.hits || []) {
            const vid = v.videos.medium || v.videos.large;
            if (!vid?.url) continue;
            hits.push({
              id: `pixabay-v-${v.id}`,
              provider: "pixabay",
              kind: "video",
              title: v.tags || query,
              previewUrl: vid.thumbnail || "",
              downloadUrl: vid.url,
              width: vid.width,
              height: vid.height,
              durationSec: v.duration,
            });
          }
        }
      } else {
        const pbOrient = orientation === "landscape" ? "horizontal" : "vertical";
        const url = `https://pixabay.com/api/?key=${encodeURIComponent(config.media.pixabayApiKey)}&q=${encodeURIComponent(query)}&orientation=${pbOrient}&image_type=photo&per_page=${perPage}`;
        const res = await fetchWithTimeout(url);
        if (res.ok) {
          const data = (await res.json()) as {
            hits?: Array<{
              id: number;
              tags: string;
              webformatURL: string;
              largeImageURL: string;
              imageWidth: number;
              imageHeight: number;
            }>;
          };
          for (const ph of data.hits || []) {
            hits.push({
              id: `pixabay-p-${ph.id}`,
              provider: "pixabay",
              kind: "image",
              title: ph.tags || query,
              previewUrl: ph.webformatURL,
              downloadUrl: ph.largeImageURL || ph.webformatURL,
              width: ph.imageWidth,
              height: ph.imageHeight,
            });
          }
        }
      }
    } catch {
      // fall through
    }
  }

  // 3. Zero-key FREE Public Stock (Wikimedia Commons Videos / NASA Videos / Openverse Photos / Wikimedia Photos)
  if (hits.length < perPage) {
    const remaining = perPage - hits.length;
    if (options.kind === "video") {
      if (provider === "auto" || provider === "wikimedia") {
        try {
          const wmVids = await searchWikimediaVideos(query, remaining);
          hits.push(...wmVids);
        } catch {
          // ignore
        }
      }
      if (provider === "auto" && hits.length < perPage) {
        try {
          const nasaVids = await searchNasaVideos(query, Math.min(3, perPage - hits.length));
          hits.push(...nasaVids);
        } catch {
          // ignore
        }
      }
    } else {
      if (provider === "auto" || provider === "openverse") {
        try {
          const ov = await searchOpenversePhotos(query, aspect, remaining);
          hits.push(...ov);
        } catch {
          // ignore
        }
      }
      if ((provider === "auto" || provider === "wikimedia") && hits.length < perPage) {
        try {
          const wmPh = await searchWikimediaPhotos(query, perPage - hits.length);
          hits.push(...wmPh);
        } catch {
          // ignore
        }
      }
    }
  }

  return hits.slice(0, perPage);
}

/**
 * Downloads a stock clip/image to Drive-D cache. For videos (`.webm`, `.ogv`, or large files),
 * normalizes via Remotion's bundled `ffmpeg.exe` into a fast, crisp, silent H.264 `.mp4` (max 16s)
 * so Remotion `<OffthreadVideo>` renders reliably without stalling.
 */
export async function downloadMediaToCache(
  config: ResolvedStudioConfig,
  url: string,
  kind: "video" | "image" | string
): Promise<{ filePath: string; ext: string }> {
  const dir = path.join(config.paths.cacheDir, "media", "stock");
  fs.mkdirSync(dir, { recursive: true });
  const key = shaKey([url]);

  if (kind === "video" || kind === "mp4") {
    const finalMp4 = path.join(dir, `${key}.mp4`);
    if (fs.existsSync(finalMp4) && fs.statSync(finalMp4).size > 8000) {
      return { filePath: finalMp4, ext: ".mp4" };
    }

    const res = await fetchWithTimeout(url, {}, 75000);
    if (!res.ok) throw new Error(`Tải clip thất bại (HTTP ${res.status})`);
    const rawExt = path.extname(new URL(url).pathname).toLowerCase() || ".mp4";
    const rawFile = path.join(dir, `${key}.raw${rawExt}`);
    fs.writeFileSync(rawFile, Buffer.from(await res.arrayBuffer()));

    // Normalize non-mp4 or >12MB clips to clean H.264 MP4 (capped at 16s, <= 1280px)
    const rawSize = fs.statSync(rawFile).size;
    if (rawExt !== ".mp4" || rawSize > 12 * 1024 * 1024) {
      try {
        runFfmpeg(
          [
            "-y",
            "-i",
            rawFile,
            "-t",
            "16",
            "-an",
            "-vf",
            "scale='min(1280,iw)':'min(1280,ih)':force_original_aspect_ratio=decrease,scale=trunc(iw/2)*2:trunc(ih/2)*2",
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-crf",
            "23",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            finalMp4,
          ],
          { workspaceRoot: config.workspaceRoot, timeoutMs: 90_000 }
        );
        try { fs.rmSync(rawFile, { force: true }); } catch {}
        if (fs.existsSync(finalMp4) && fs.statSync(finalMp4).size > 4000) {
          return { filePath: finalMp4, ext: ".mp4" };
        }
      } catch {
        // If transcode fails on already-mp4, keep raw
      }
    }

    fs.renameSync(rawFile, finalMp4);
    return { filePath: finalMp4, ext: ".mp4" };
  }

  // Image download
  for (const existingExt of [".jpg", ".png", ".webp"]) {
    const c = path.join(dir, `${key}${existingExt}`);
    if (fs.existsSync(c) && fs.statSync(c).size > 4000) {
      return { filePath: c, ext: existingExt };
    }
  }
  const res = await fetchWithTimeout(url, {}, 35000);
  if (!res.ok) throw new Error(`Tải ảnh thất bại (HTTP ${res.status})`);
  const ext = detectImageExt(res.headers.get("content-type") || "", url);
  const out = path.join(dir, `${key}${ext}`);
  fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  return { filePath: out, ext };
}

export function sceneNeedsMediaGeneration(scene: SceneSpec, publicDir: string): boolean {
  if (!scene.media) return false;
  if (scene.media.kind === "lottie") return false;
  if (scene.media.src) {
    const abs = path.join(publicDir, scene.media.src);
    if (fs.existsSync(abs) && fs.statSync(abs).size > 2000) return false;
  }
  return Boolean(scene.media.prompt || scene.media.stockQuery);
}

export function storyboardHasPendingMedia(storyboard: Storyboard, publicDir: string): boolean {
  return storyboard.scenes.some((s) => sceneNeedsMediaGeneration(s, publicDir));
}
