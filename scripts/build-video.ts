import { runGenerateTts } from "./generate-tts";
import { runRenderStills } from "./render-stills";
import { runRenderVideo } from "./render-video";

function parseArgs(argv: string[]) {
  const args = argv.slice(2);
  let slug = "";
  let skipStills = false;
  let forceTts = false;
  let voiceOverride: string | undefined;
  let providerOverride: string | undefined;
  let outOverride: string | undefined;

  for (const a of args) {
    if (a === "--skip-stills") skipStills = true;
    else if (a === "--force-tts") forceTts = true;
    else if (a === "--offline" || a === "--local") providerOverride = "vieneu-local";
    else if (a === "--online" || a === "--space") providerOverride = "vieneu-hf-space";
    else if (a.startsWith("--provider=")) providerOverride = a.slice(11);
    else if (a.startsWith("--voice=")) voiceOverride = a.slice(8);
    else if (a.startsWith("--out=")) outOverride = a.slice(6);
    else if (!a.startsWith("--") && !slug) slug = a;
  }
  return { slug, skipStills, forceTts, voiceOverride, providerOverride, outOverride };
}

async function main() {
  const { slug, skipStills, forceTts, voiceOverride, providerOverride, outOverride } =
    parseArgs(process.argv);
  if (!slug) {
    console.error(
      'Usage: npm run video:build -- <slug> [--offline|--online|--provider=auto] [--skip-stills] [--force-tts] [--voice="Hải Đăng"] [--out=...]'
    );
    process.exit(1);
  }

  const t0 = Date.now();
  await runGenerateTts(slug, { force: forceTts, voiceOverride, providerOverride });
  if (!skipStills) {
    await runRenderStills(slug);
  }
  const outPath = await runRenderVideo(slug, { outOverride });
  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`=== BUILD COMPLETE in ${elapsed}s ===`);
  console.log(`Video: ${outPath}`);
}

main().catch((err) => {
  console.error("[Build] Failed:", err);
  process.exit(1);
});
