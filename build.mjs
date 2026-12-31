import { createHash } from "node:crypto";
import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

rmSync("dist", { recursive: true, force: true });
rmSync("build", { recursive: true, force: true });
mkdirSync("dist/src/css", { recursive: true });
mkdirSync("dist/src/js", { recursive: true });
mkdirSync("build", { recursive: true });

copyFileSync("src/css/sanitize.css", "dist/src/css/sanitize.css");
copyFileSync("src/css/style.css", "dist/src/css/style.css");
cpSync("public", "dist", { recursive: true });

await Promise.all([
    build({
        entryPoints: ["src/ts/main.ts"],
        bundle: true,
        format: "esm",
        platform: "browser",
        target: "es2022",
        minify: true,
        sourcemap: true,
        outfile: "dist/src/js/main.js",
    }),
    build({
        entryPoints: ["src/ts/server.ts"],
        bundle: true,
        format: "esm",
        platform: "node",
        target: "node24",
        packages: "external",
        sourcemap: true,
        outfile: "build/server.mjs",
    }),
    build({
        entryPoints: ["src/ts/share.ts"],
        bundle: true,
        format: "esm",
        platform: "browser",
        target: "es2022",
        minify: true,
        sourcemap: true,
        outfile: "dist/src/js/share.js",
    }),
    build({
        entryPoints: ["src/ts/migrate-cli.ts"],
        bundle: true,
        format: "esm",
        platform: "node",
        target: "node24",
        packages: "external",
        outfile: "build/migrate.mjs",
    }),
]);

function assetVersion(path) {
    return createHash("sha256").update(readFileSync(path)).digest("hex").slice(0, 10);
}

const styleVersion = assetVersion("dist/src/css/style.css");
const mainScriptVersion = assetVersion("dist/src/js/main.js");
const shareScriptVersion = assetVersion("dist/src/js/share.js");
const faviconVersion = assetVersion("dist/favicon.svg");
const ogImageVersion = assetVersion("dist/og.png");

function withStaticAssetVersions(html) {
    return html
        .replace('href="/favicon.svg"', `href="/favicon.svg?v=${faviconVersion}"`)
        .replace(/\/og\.png(?!\?v=[0-9a-f]{10})/g, `/og.png?v=${ogImageVersion}`)
        .replace(/href="(\/?)src\/css\/style\.css"/g, (_match, prefix) => `href="${prefix}src/css/style.css?v=${styleVersion}"`);
}

const indexHtml = withStaticAssetVersions(readFileSync("index.html", "utf8"))
    .replace('src="src/js/main.js"', `src="src/js/main.js?v=${mainScriptVersion}"`);
const embedHtml = withStaticAssetVersions(readFileSync("embed.html", "utf8"))
    .replace('src="/src/js/share.js"', `src="/src/js/share.js?v=${shareScriptVersion}"`);

writeFileSync("dist/index.html", indexHtml);
writeFileSync("dist/embed.html", embedHtml);
