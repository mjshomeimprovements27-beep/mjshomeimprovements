/* copies the site's existing photos, SEO files, landing pages, and headers
   from the repo root into dist/ so the deployed site keeps everything */
import { cpSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { statSync } from "node:fs";

mkdirSync("dist", { recursive: true });

/* the approved logo and shared brand assets live in assets/ */
if (existsSync("assets")) cpSync("assets", "dist/assets", { recursive: true });

for (const entry of readdirSync(".")) {
  if (entry === "dist" || entry === "src" || entry === "node_modules") continue;
  const st = statSync(entry);
  const isKeptFile =
    /\.(jpg|jpeg|png|webp|avif|svg|ico)$/i.test(entry) ||
    ["_headers", "robots.txt", "sitemap.xml", "logo.png"].includes(entry);
  const isLandingDir = statSync(entry).isDirectory() && existsSync(entry + "/index.html");
  if (st.isFile() && isKeptFile) cpSync(entry, "dist/" + entry);
  if (st.isDirectory() && isLandingDir) cpSync(entry, "dist/" + entry, { recursive: true });
}
console.log("assets copied to dist/");
