import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { applyMigrations, openDatabase } from "./db";
import {
    applyReadOnlyEmbedHeaders,
    handleRequest,
    withHeaders,
    type Env,
} from "./api";

function parsePort(raw: string | undefined): number {
    const value = raw ?? "8787";
    if (!/^\d+$/.test(value)) {
        throw new Error("PORT は数値で設定してください。");
    }
    const port = Number(value);
    if (port < 0 || port > 65535) {
        throw new Error("PORT は 0 から 65535 の範囲で設定してください。");
    }
    return port;
}

function appOrigin(raw: string | undefined, port: number): string {
    let url: URL;
    try {
        url = new URL((raw ?? `http://localhost:${port}`).replace(/\/+$/, ""));
    } catch {
        throw new Error("APP_ORIGIN は有効なURLで設定してください。");
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new Error("APP_ORIGIN は http または https のURLにしてください。");
    }
    if (url.pathname !== "/" || url.search || url.hash) {
        throw new Error("APP_ORIGIN にパスやクエリを含めることはできません。");
    }
    return url.origin;
}

const port = parsePort(process.env.PORT);
const origin = appOrigin(process.env.APP_ORIGIN, port);
const serviceDisplayName = "Medikan";
const publicAssetPaths = new Set(["/favicon.svg", "/og.png"]);

if (!process.env.BETTER_AUTH_SECRET || process.env.BETTER_AUTH_SECRET.length < 32) {
    throw new Error("BETTER_AUTH_SECRET は32文字以上で設定してください。");
}

if (process.env.NODE_ENV === "production" && !process.env.APP_ORIGIN) {
    throw new Error("本番では APP_ORIGIN を https://medikan.mofh.dev のように明示的に設定してください。");
}

const databasePath = resolve(process.env.DATABASE_PATH ?? "data/media-kanban.sqlite");
const migrationsDir = resolve(process.env.MIGRATIONS_DIR ?? "migrations");
const staticDir = resolve(process.env.STATIC_DIR ?? "dist");

if (!existsSync(join(staticDir, "index.html"))) {
    throw new Error("dist/index.html が見つかりません。先に npm run build を実行してください。");
}
if (!existsSync(join(staticDir, "embed.html"))) {
    throw new Error("dist/embed.html が見つかりません。先に npm run build を実行してください。");
}
if (!existsSync(migrationsDir)) {
    throw new Error(`マイグレーションディレクトリが見つかりません: ${migrationsDir}`);
}

const db = openDatabase(databasePath);
applyMigrations(db, migrationsDir);

const runtimeEnv: Env = {
    DB: db,
    APP_ORIGIN: origin,
    ...(process.env.BETTER_AUTH_SECRET ? { BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET } : {}),
    ...(process.env.RESEND_API_KEY ? { RESEND_API_KEY: process.env.RESEND_API_KEY } : {}),
    ...(process.env.GEMINI_API_KEY ? { GEMINI_API_KEY: process.env.GEMINI_API_KEY } : {}),
    RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL ?? `${serviceDisplayName} <recovery@medikan.mofh.dev>`,
};

const readOnlyEmbedPagePattern = /^\/embed(?:\/[^/]+)?$/;

function serveReadOnlyEmbed(rootDirectory: string): Response {
    let html: string;
    try {
        html = readFileSync(join(rootDirectory, "embed.html"), "utf8");
    } catch (error) {
        console.error(`${serviceDisplayName} could not load the read-only share page.`, error);
        return new Response(
            "<!DOCTYPE html><html lang=\"ja\"><meta charset=\"UTF-8\">" +
            "<title>読み込み中表示エラー</title><p>画面を準備できませんでした。時間をおいて、もう一度開き直してください。</p></html>",
            {
                status: 503,
                headers: {
                    "Content-Type": "text/html; charset=utf-8",
                    "Cache-Control": "no-store",
                },
            },
        );
    }

    return new Response(html, {
        status: 200,
        statusText: "OK",
        headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
        },
    });
}

export function createApp(env: Env, rootDirectory: string) {
    const app = new Hono();

    app.use("*", async (c, next) => {
        if (readOnlyEmbedPagePattern.test(c.req.path)) {
            c.res = applyReadOnlyEmbedHeaders(serveReadOnlyEmbed(rootDirectory));
            return;
        }

        await next();
        const isApi = c.req.path.startsWith("/api");
        if (isApi || c.req.path === "/healthz") {
            c.res = withHeaders(c.res, { noStore: true });
        } else {
            c.res = withHeaders(c.res, {
                cacheControl: publicAssetPaths.has(c.req.path) ? "public, max-age=86400" : "no-cache",
            });
        }
    });

    app.get("/healthz", () => withHeaders(Response.json({ ok: true }), { noStore: true }));
    app.all("/api/*", (c) => handleRequest(c.req.raw, env));
    app.use("*", serveStatic({ root: rootDirectory }));

    return app;
}

const app = createApp(runtimeEnv, staticDir);
const http = serve({ fetch: app.fetch, port, hostname: process.env.HOST ?? "0.0.0.0" }, () => {
    console.log(`${serviceDisplayName} server ready (${origin})`);
});

let shuttingDown = false;
function shutdown(signal: NodeJS.Signals) {
    if (shuttingDown) {
        return;
    }
    shuttingDown = true;
    console.log(`Shutting down (${signal})`);

    const forceCloseTimer = setTimeout(() => {
        try {
            (http as unknown as { closeAllConnections?: () => void }).closeAllConnections?.();
        } catch {
            // The server may already be closed.
        }
    }, 3_000);
    forceCloseTimer.unref();

    http.close((error) => {
        clearTimeout(forceCloseTimer);
        if (error) {
            console.error("HTTPサーバーの停止に失敗しました。", error);
        }
        db.raw.close();
        process.exit(error ? 1 : 0);
    });
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
