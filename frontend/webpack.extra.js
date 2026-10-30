// The icon sets the feature serves, from the npm packages frontend/package.json
// pins, into assets/dist/icons. splent_framework.icons draws them as inline SVG
// (icon()), and the feature registers them at init.
//
// - lucide.json: every icon of lucide-static, its aliases included (the names
//   Feather gave them, which the features write), as name -> the markup inside
//   its <svg>. The <svg> attributes are the set's (LUCIDE_ATTRS).
// - brands.json: the logos of simple-icons named in BRANDS, as name -> its
//   <path>, without the <title>: the page says whose logo it is in words.
//   A brand added to BRANDS must be one of simple-icons' slugs.
const fs = require("node:fs");
const path = require("node:path");

const LUCIDE = "node_modules/lucide-static/icons";
const SIMPLE = "node_modules/simple-icons/icons";

const BRANDS = [
  "arxiv", "bluesky", "creativecommons", "discord", "docker", "doi",
  "facebook", "figshare", "github", "gitlab", "googlescholar", "instagram",
  "mastodon", "matrix", "mattermost", "openaccess", "orcid", "python",
  "researchgate", "telegram", "x", "youtube", "zenodo",
];

// The markup inside an <svg>, on one line, without its <title> or comments.
function inner(svg) {
  const start = svg.indexOf(">", svg.indexOf("<svg")) + 1;
  const end = svg.lastIndexOf("</svg>");
  return svg
    .slice(start, end)
    .replace(/<title>[\s\S]*?<\/title>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\s*\n\s*/g, "")
    .trim();
}

class IconSets {
  apply(compiler) {
    const { Compilation, sources } = compiler.webpack;
    const dir = (relative) => path.join(compiler.context, relative);
    compiler.hooks.thisCompilation.tap("IconSets", (compilation) => {
      compilation.hooks.processAssets.tap(
        { name: "IconSets", stage: Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL },
        () => {
          const lucide = {};
          for (const file of fs.readdirSync(dir(LUCIDE)).sort()) {
            if (!file.endsWith(".svg")) continue;
            const absolute = path.join(dir(LUCIDE), file);
            compilation.fileDependencies.add(absolute);
            lucide[file.slice(0, -4)] = inner(fs.readFileSync(absolute, "utf8"));
          }
          const brands = {};
          for (const slug of BRANDS) {
            const absolute = path.join(dir(SIMPLE), `${slug}.svg`);
            compilation.fileDependencies.add(absolute);
            brands[slug] = inner(fs.readFileSync(absolute, "utf8"));
          }
          compilation.emitAsset(
            "icons/lucide.json",
            new sources.RawSource(JSON.stringify(lucide)),
            { sourceFilename: `${LUCIDE}/activity.svg`, minimized: true }
          );
          compilation.emitAsset(
            "icons/brands.json",
            new sources.RawSource(JSON.stringify(brands)),
            { sourceFilename: `${SIMPLE}/github.svg`, minimized: true }
          );
        }
      );
    });
  }
}

module.exports = { plugins: [new IconSets()] };
