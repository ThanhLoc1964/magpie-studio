import { formatLintReport, lintProject } from "./lib/storyboard-lint";
import { loadStudioConfig } from "./lib/studio-config";

function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes("--json");
  const slug = args.find((a) => !a.startsWith("--"));

  if (!slug) {
    console.error("Usage: npm run video:check -- <slug> [--json]");
    process.exit(1);
  }

  const config = loadStudioConfig();
  const report = lintProject(config, slug);

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log("\n" + formatLintReport(report) + "\n");
  }

  if (report.errors > 0) {
    process.exit(1);
  }
}

main();
