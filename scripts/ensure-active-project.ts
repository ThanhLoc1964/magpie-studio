import { loadStudioConfig } from "./lib/studio-config";
import { ensureActiveProjectFiles } from "./lib/project-io";

const config = loadStudioConfig();
const slug = process.argv[2]?.trim() || undefined;
ensureActiveProjectFiles(config, slug);
