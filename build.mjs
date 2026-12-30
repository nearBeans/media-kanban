import { copyFileSync, cpSync, mkdirSync, rmSync } from "node:fs";
import { build } from "esbuild";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist/src/css", { recursive: true });
mkdirSync("dist/src/js", { recursive: true });
copyFileSync("index.html", "dist/index.html");
copyFileSync("src/css/sanitize.css", "dist/src/css/sanitize.css");
copyFileSync("src/css/style.css", "dist/src/css/style.css");
cpSync("public", "dist", { recursive: true });
await build({
    entryPoints: ["src/ts/main.ts"],
    bundle: true,
    format: "esm",
    platform: "browser",
    target: "es2022",
    minify: true,
    sourcemap: true,
    outfile: "dist/src/js/main.js",
});
