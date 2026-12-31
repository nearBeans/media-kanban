import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, before, test } from "node:test";

const port = 8799;
const origin = `http://127.0.0.1:${port}`;
const projectRoot = resolve(import.meta.dirname, "..");
const serverScript = join(projectRoot, "build", "server.mjs");
const tempDir = mkdtempSync(join(tmpdir(), "media-kanban-smoke-"));
const databasePath = join(tempDir, "media-kanban.sqlite");
let server;
let serverExitCode = null;
let serverStderr = "";

function stopServer() {
    if (!server) {
        return;
    }
    if (process.platform === "win32") {
        spawnSync("taskkill", ["/pid", String(server.pid), "/t", "/f"], { stdio: "ignore" });
    } else {
        server.kill("SIGTERM");
    }
    server = undefined;
}

async function waitForServer() {
    const deadline = Date.now() + 30_000;
    let lastError;
    while (Date.now() < deadline && serverExitCode === null) {
        try {
            const response = await fetch(`${origin}/healthz`);
            if (response.ok) {
                return;
            }
            lastError = new Error(`Server responded with ${response.status}.`);
        } catch (error) {
            lastError = error;
        }
        await new Promise((resolvePromise) => setTimeout(resolvePromise, 150));
    }
    if (serverExitCode !== null) {
        throw new Error(`The local server exited with code ${serverExitCode}.\n${serverStderr}`);
    }
    throw lastError ?? new Error("The local server did not start in time.");
}

before(async () => {
    server = spawn(process.execPath, [serverScript], {
        cwd: projectRoot,
        env: {
            ...process.env,
            NODE_ENV: "test",
            PORT: String(port),
            HOST: "127.0.0.1",
            APP_ORIGIN: origin,
            DATABASE_PATH: databasePath,
            BETTER_AUTH_SECRET: "smoke-test-secret-that-is-longer-than-32-characters",
            RESEND_FROM_EMAIL: "Medikan <recovery@example.invalid>",
            GEMINI_API_KEY: "",
        },
        stdio: ["ignore", "pipe", "pipe"],
    });
    server.stderr?.setEncoding("utf8");
    server.stderr?.on("data", (chunk) => {
        serverStderr += chunk;
    });
    server.stdout?.setEncoding("utf8");
    server.on("exit", (code) => {
        serverExitCode = code;
    });
    await waitForServer();
});

after(() => {
    stopServer();
    try {
        rmSync(tempDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {
        // Temporary directory cleanup is best-effort on Windows.
    }
});

test("serves the app with security headers", async () => {
    const response = await fetch(`${origin}/`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /text\/html/);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.equal(response.headers.get("x-frame-options"), "DENY");
    assert.match(response.headers.get("content-security-policy") ?? "", /default-src 'self'/);
    assert.match(response.headers.get("strict-transport-security") ?? "", /max-age=31536000/);
    assert.equal(response.headers.get("cache-control"), "no-cache");
    const html = await response.text();
    assert.match(html, /<title>Medikan<\/title>/);
    assert.match(html, /name="application-name" content="Medikan"/);
    assert.match(html, /property="og:title" content="Medikan"/);
    assert.match(html, /property="og:url" content="https:\/\/medikan\.mofh\.dev\/"/);
    assert.match(html, /property="og:image" content="https:\/\/medikan\.mofh\.dev\/og\.png\?v=[0-9a-f]{10}"/);
    assert.match(html, /property="og:image:width" content="1200"/);
    assert.match(html, /property="og:image:height" content="630"/);
    assert.match(html, /name="twitter:card" content="summary_large_image"/);
    assert.match(html, /name="twitter:image" content="https:\/\/medikan\.mofh\.dev\/og\.png\?v=[0-9a-f]{10}"/);
    assert.match(html, /id="card-editor-dialog"/);
    assert.match(html, /id="csv-import-dialog"/);
    assert.match(html, /id="open-import-csv"/);
    assert.match(html, /id="initial-registration"/);
    assert.match(html, /id="app-toast"/);
    assert.match(html, /id="account-menu-dialog"/);
    assert.match(html, /id="account-menu-button"/);
    assert.match(html, /id="view-kanban"/);
    assert.match(html, /id="view-table"/);
    assert.match(html, /id="icon-view-board"/);
    assert.match(html, /id="icon-view-table"/);
    assert.match(html, /id="table-filter-panel"/);
    assert.match(html, /id="toggle-table-filters"/);
    assert.match(html, /id="column-nav"/);
    assert.match(html, /Medikan<\/span>/);
    assert.equal((html.match(/<h1 class="auth-brand">/g) ?? []).length, 4);
    assert.doesNotMatch(html, /<h1>(?:アカウント(?:復旧|の新規作成)|Media Kanban)<\/h1>/);
    assert.match(html, /id="account-icon-dialog"/);
    assert.match(html, /id="manage-account-icon"/);
    assert.match(html, /id="delete-account"/);
    assert.match(html, /id="sign-out-dialog"/);
    assert.match(html, /id="delete-account-dialog"/);
    assert.doesNotMatch(html, /id="toggle-view"/);
    assert.doesNotMatch(html, /id="account-name"/);
    assert.doesNotMatch(html, /class="account-actions"/);
    assert.doesNotMatch(html, /class="mobile-board-hint"/);
    assert.match(html, /href="\/favicon\.svg\?v=[0-9a-f]{10}"/);
    assert.match(html, /src="src\/js\/main\.js\?v=[0-9a-f]{10}"/);
    assert.doesNotMatch(html, /id="app-message"/);
    assert.doesNotMatch(html, /id="analyze-csv-columns"/);
    assert.doesNotMatch(html, /name="inviteCode"/);
    assert.doesNotMatch(html, /Gemini|Decision 2|\bAPI\b/);
});

test("serves static assets and JS bundle", async () => {
    for (const path of ["/favicon.svg", "/og.png", "/robots.txt", "/src/css/style.css", "/src/js/main.js"]) {
        const response = await fetch(`${origin}${path}`);
        assert.equal(response.status, 200, path);
    }
    const favicon = await fetch(`${origin}/favicon.svg`);
    assert.match(favicon.headers.get("cache-control") ?? "", /max-age=86400/);
    const faviconBody = await favicon.text();
    assert.match(faviconBody, /aria-label="Medikan"/);
    assert.match(faviconBody, /<rect[^>]*rx="\d+"[^>]*fill="#171711"/i);
    assert.match(faviconBody, /M4\.25 6\.1V17\.9/);

    const og = await fetch(`${origin}/og.png`);
    assert.match(og.headers.get("content-type") ?? "", /^image\/png(?:;.*)?$/i);
    assert.match(og.headers.get("cache-control") ?? "", /max-age=86400/);
    const servedOg = Buffer.from(await og.arrayBuffer());
    assert.equal(servedOg.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(servedOg.readUInt32BE(16), 1200);
    assert.equal(servedOg.readUInt32BE(20), 630);
    assert.equal(createHash("sha256").update(servedOg).digest("hex"), createHash("sha256").update(readFileSync(join(projectRoot, "public", "og.png"))).digest("hex"));

    const robotsResponse = await fetch(`${origin}/robots.txt`);
    const robotsText = await robotsResponse.text();
    assert.match(robotsText, /user-agent:\s*\*/i);
    assert.match(robotsText, /^allow:\s*\//im);
    assert.doesNotMatch(robotsText, /^disallow:/im);
});

test("reports health without exposing secrets", async () => {
    const response = await fetch(`${origin}/healthz`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.deepEqual(await response.json(), { ok: true });
});

test("protects card endpoints", async () => {
    const unauthorized = await fetch(`${origin}/api/cards`);
    assert.equal(unauthorized.status, 401);
    assert.match(unauthorized.headers.get("content-security-policy") ?? "", /default-src 'self'/);

    const crossOrigin = await fetch(`${origin}/api/cards`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: "https://attacker.invalid" },
        body: JSON.stringify({ title: "x", status: "yet", tags: ["マンガ"] }),
    });
    assert.equal(crossOrigin.status, 403);

    const missingOrigin = await fetch(`${origin}/api/cards`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "x", status: "yet", tags: ["マンガ"] }),
    });
    assert.equal(missingOrigin.status, 403);

    const sameOrigin = await fetch(`${origin}/api/cards`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: origin },
        body: JSON.stringify({ title: "x", status: "yet", tags: ["マンガ"] }),
    });
    assert.equal(sameOrigin.status, 401);
});

test("protects CSV import endpoints", async () => {
    for (const path of ["/api/cards/import", "/api/cards/import/analyze"]) {
        const crossOrigin = await fetch(`${origin}${path}`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Origin: "https://attacker.invalid" },
            body: "{}",
        });
        assert.equal(crossOrigin.status, 403, `${path} cross-origin`);

        const sameOrigin = await fetch(`${origin}${path}`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Origin: origin },
            body: "{}",
        });
        assert.equal(sameOrigin.status, 401, `${path} unauthenticated`);
        assert.match(sameOrigin.headers.get("content-security-policy") ?? "", /default-src 'self'/);
    }
});

test("protects account deletion endpoint", async () => {
    const crossOrigin = await fetch(`${origin}/api/account`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json", Origin: "https://attacker.invalid" },
        body: JSON.stringify({ confirmation: "delete" }),
    });
    assert.equal(crossOrigin.status, 403);

    const missingOrigin = await fetch(`${origin}/api/account`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: "delete" }),
    });
    assert.equal(missingOrigin.status, 403);

    const unauthenticated = await fetch(`${origin}/api/account`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json", Origin: origin },
        body: JSON.stringify({ confirmation: "delete" }),
    });
    assert.equal(unauthenticated.status, 401);
    assert.match(unauthenticated.headers.get("content-security-policy") ?? "", /default-src 'self'/);
});

test("protects account icon endpoints", async () => {
    const pngBytes = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

    const request = async (method, headers, body) => await fetch(`${origin}/api/account/icon`, {
        method,
        headers,
        body,
    });

    for (const method of ["PUT", "DELETE"]) {
        const crossHeaders = { Origin: "https://attacker.invalid" };
        let crossBody;
        if (method === "PUT") {
            crossHeaders["Content-Type"] = "image/png";
            crossBody = pngBytes;
        }
        const crossOrigin = await request(method, crossHeaders, crossBody);
        assert.equal(crossOrigin.status, 403, `${method} cross-origin`);

        const missingHeaders = {};
        let missingBody;
        if (method === "PUT") {
            missingHeaders["Content-Type"] = "image/png";
            missingBody = pngBytes;
        }
        const missingOrigin = await request(method, missingHeaders, missingBody);
        assert.equal(missingOrigin.status, 403, `${method} missing origin`);

        const sameHeaders = { Origin: origin };
        let sameBody;
        if (method === "PUT") {
            sameHeaders["Content-Type"] = "image/png";
            sameBody = pngBytes;
        }
        const unauthenticated = await request(method, sameHeaders, sameBody);
        assert.equal(unauthenticated.status, 401, `${method} unauthenticated`);
        assert.match(unauthenticated.headers.get("content-security-policy") ?? "", /default-src 'self'/);
    }
});

test("registration is open without a code", async () => {
    const missingName = await fetch(`${origin}/api/registration/context`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: origin },
        body: JSON.stringify({}),
    });
    assert.equal(missingName.status, 400);

    const missingOrigin = await fetch(`${origin}/api/registration/context`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "No origin tester" }),
    });
    assert.equal(missingOrigin.status, 403);

    const first = await fetch(`${origin}/api/registration/context`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: origin },
        body: JSON.stringify({ name: "First Tester" }),
    });
    assert.equal(first.status, 200);
    const firstBody = await first.json();
    assert.match(firstBody.context, /^[0-9a-f]{64}$/);

    const second = await fetch(`${origin}/api/registration/context`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: origin },
        body: JSON.stringify({ name: "Second Tester" }),
    });
    assert.equal(second.status, 200);
    const secondBody = await second.json();
    assert.match(secondBody.context, /^[0-9a-f]{64}$/);
    assert.notEqual(firstBody.context, secondBody.context);
});

test("unknown API routes return JSON 404", async () => {
    for (const path of ["/api/does-not-exist", "/api/setup-status"]) {
        const response = await fetch(`${origin}${path}`);
        assert.equal(response.status, 404, path);
        assert.equal(response.headers.get("cache-control"), "no-store");
        assert.deepEqual(await response.json(), { error: "ページが見つかりませんでした。" });
    }
});
