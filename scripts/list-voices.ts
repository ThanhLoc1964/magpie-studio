import { loadStudioConfig } from "./lib/studio-config";
import { inspectLocalVieNeu, inspectVieNeuSpace } from "./lib/vieneu-tts";

async function main() {
  const config = loadStudioConfig();
  const showLocalOnly = process.argv.includes("--offline") || process.argv.includes("--local");

  if (!showLocalOnly) {
    console.log(`=== Online Hugging Face Space (${config.tts.spaceUrl}) ===`);
    const info = await inspectVieNeuSpace(config);
    if (info.ok) {
      console.log(`Connected! (${info.voices.length} voices):`);
      for (const v of info.voices) {
        const mark = v === config.tts.defaultVoice ? " (default)" : "";
        console.log(`  - ${v}${mark}`);
      }
    } else {
      console.log(`Unavailable: ${info.error}`);
    }
    console.log("");
  }

  console.log(`=== Offline Local VieNeu-TTS (${config.paths.venvDir}) ===`);
  if (!config.tts.local.isInstalled) {
    console.log('Not installed yet. Run "npm run tts:setup-offline" to install on Drive D.');
  } else {
    const local = await inspectLocalVieNeu(config);
    if (local.ok) {
      console.log(
        `Ready (${config.tts.local.precision} / ${config.tts.local.backend}, ${local.voices.length} voices):`
      );
      for (const v of local.voices) {
        const label = v.label === v.id ? v.label : `${v.label} [${v.id}]`;
        console.log(`  - ${label}`);
      }
    } else {
      console.log(`Error: ${local.error}`);
    }
  }

  console.log(
    `\nTip: Active provider mode is "${config.tts.provider}" (configured in studio.config.json).`
  );
  console.log(
    `You can also clone any voice by setting "refAudioPath" to a 3-5s WAV/MP3 clip.`
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
