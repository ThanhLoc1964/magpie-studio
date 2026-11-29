import fs from "node:fs";
import path from "node:path";
import {
  downloadMediaToCache,
  generateSceneImage,
  searchStockMedia,
} from "./lib/media-gen";
import { getProjectPaths, loadStoryboard } from "./lib/project-io";
import {
  loadStudioConfig,
  type ImageProviderMode,
  type ResolvedStudioConfig,
} from "./lib/studio-config";

export interface EnsureMediaOptions {
  force?: boolean;
  sceneId?: string;
  provider?: ImageProviderMode;
}

const KEN_BURNS_CYCLE = ["zoom-in", "pan-right", "zoom-out", "drift", "pan-left", "pan-up"] as const;

export async function ensureProjectMedia(
  config: ResolvedStudioConfig,
  slug: string,
  options: EnsureMediaOptions = {}
): Promise<{ generated: number; skipped: number; failed: number }> {
  const p = getProjectPaths(config, slug);
  const storyboard = loadStoryboard(config, slug);
  const rawStoryboard = JSON.parse(fs.readFileSync(p.storyboardPath, "utf8"));
  const mediaDir = path.join(p.publicDir, "media");
  fs.mkdirSync(mediaDir, { recursive: true });

  let generated = 0;
  let skipped = 0;
  let failed = 0;
  let changed = false;

  for (let i = 0; i < storyboard.scenes.length; i++) {
    const scene = storyboard.scenes[i];
    if (options.sceneId && scene.id !== options.sceneId) continue;
    if (!scene.media || scene.media.kind === "lottie") continue;

    const existingRel = scene.media.src;
    if (!options.force && existingRel) {
      const existingAbs = path.join(p.publicDir, existingRel);
      if (fs.existsSync(existingAbs) && fs.statSync(existingAbs).size > 2000) {
        skipped++;
        continue;
      }
    }

    const artStyle = scene.media.artStyle || storyboard.artStyle || "cinematic";

    try {
      // 1) Stock Video / Photo (Pexels / Pixabay + Zero-key Wikimedia Videos, NASA Videos, Openverse Photos)
      if (scene.media.stockQuery) {
        let picked = (
          await searchStockMedia(config, {
            query: scene.media.stockQuery,
            kind: scene.media.kind === "video" ? "video" : "image",
            aspect: storyboard.aspect,
            perPage: 5,
          })
        )[0];

        // If looking for video & none matched, seamlessly fall back to real HD stock photography + Ken Burns motion!
        if (!picked && scene.media.kind === "video") {
          picked = (
            await searchStockMedia(config, {
              query: scene.media.stockQuery,
              kind: "image",
              aspect: storyboard.aspect,
              perPage: 5,
            })
          )[0];
        }

        if (picked) {
          const dl = await downloadMediaToCache(config, picked.downloadUrl, picked.kind);
          const rel = `media/${scene.id}${dl.ext}`;
          fs.copyFileSync(dl.filePath, path.join(p.publicDir, rel));
          rawStoryboard.scenes[i].media = {
            ...rawStoryboard.scenes[i].media,
            kind: picked.kind,
            src: rel,
            motion:
              picked.kind === "image" &&
              (!rawStoryboard.scenes[i].media.motion || rawStoryboard.scenes[i].media.motion === "static")
                ? KEN_BURNS_CYCLE[i % KEN_BURNS_CYCLE.length]
                : rawStoryboard.scenes[i].media.motion,
          };
          changed = true;
          generated++;
          console.log(`  [${scene.id}] Stock ${picked.provider} (${picked.kind}) -> ${rel}`);
          continue;
        }
        console.warn(
          `  [${scene.id}] Không tìm thấy stock khớp "${scene.media.stockQuery}", tự động chuyển sang sinh ảnh AI miễn phí...`
        );
      }

      // 2) AI Image Generation (HF Spaces FLUX.1-schnell / Z-Image-Turbo / SD3.5-Turbo + Pollinations + optional APIs)
      const prompt = scene.media.prompt || scene.media.stockQuery || scene.heading || scene.narration;
      const result = await generateSceneImage(config, {
        prompt,
        artStyle,
        aspect: storyboard.aspect,
        providerOverride: options.provider,
        force: options.force,
      });

      const rel = `media/${scene.id}${result.ext}`;
      fs.copyFileSync(result.filePath, path.join(p.publicDir, rel));
      rawStoryboard.scenes[i].media = {
        ...rawStoryboard.scenes[i].media,
        kind: "image",
        src: rel,
        motion:
          !rawStoryboard.scenes[i].media.motion || rawStoryboard.scenes[i].media.motion === "static"
            ? KEN_BURNS_CYCLE[i % KEN_BURNS_CYCLE.length]
            : rawStoryboard.scenes[i].media.motion,
      };
      changed = true;
      generated++;
      console.log(
        `  [${scene.id}] Image (${result.provider}${result.cached ? ", cache" : ""}) -> ${rel}`
      );
    } catch (err) {
      failed++;
      console.error(`  [${scene.id}] Lỗi tạo media: ${(err as Error).message}`);
    }
  }

  if (changed) {
    fs.writeFileSync(p.storyboardPath, JSON.stringify(rawStoryboard, null, 2) + "\n", "utf8");
  }

  console.log(
    `\n[Media] Hoàn tất cho "${slug}": ${generated} mới, ${skipped} dùng lại, ${failed} lỗi.\n`
  );
  return { generated, skipped, failed };
}

function parseCli(argv: string[]) {
  const args = argv.slice(2);
  let slug = "";
  let force = false;
  let sceneId: string | undefined;
  let provider: ImageProviderMode | undefined;
  for (const a of args) {
    if (a === "--force") force = true;
    else if (a.startsWith("--scene=")) sceneId = a.slice(8);
    else if (a.startsWith("--provider=")) provider = a.slice(11) as ImageProviderMode;
    else if (!a.startsWith("--") && !slug) slug = a;
  }
  return { slug, force, sceneId, provider };
}

if (process.argv[1]?.endsWith("generate-media.ts")) {
  const { slug, force, sceneId, provider } = parseCli(process.argv);
  if (!slug) {
    console.error(
      "Usage: npm run video:media -- <slug> [--force] [--scene=<id>] [--provider=auto|hf-space|gemini|comfyui|openai|hf|pollinations|procedural]"
    );
    process.exit(1);
  }
  const config = loadStudioConfig();
  ensureProjectMedia(config, slug, { force, sceneId, provider }).catch((err) => {
    console.error("[Media] Failed:", err);
    process.exit(1);
  });
}
