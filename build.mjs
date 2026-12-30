import { copyFileSync, cpSync, mkdirSync, rmSync } from "node:fs";
import { build } from "esbuild";

rmSync("dist", { recursive: true, force: true });
rmSync("build", { recursive: true, force: true });
mkdirSync("dist/src/css", { recursive: true });
mkdirSync("dist/src/js", { recursive: true });
mkdirSync("build", { recursive: true });

copyFileSync("index.html", "dist/index.html");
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
        entryPoints: ["src/ts/migrate-cli.ts"],
        bundle: true,
        format: "esm",
        platform: "node",
        target: "node24",
        packages: "external",
        outfile: "build/migrate.mjs",
    }),
]);
