import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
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
            const response = await fetch(`${origin}/api/setup-status`);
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
            INITIAL_SETUP_CODE: "smoke-test-setup-code",
            RESEND_FROM_EMAIL: "Media Kanban <recovery@example.invalid>",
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
    assert.match(html, /<title>Media Kanban<\/title>/);
    assert.match(html, /id="card-editor-dialog"/);
    assert.match(html, /id="csv-import-dialog"/);
    assert.match(html, /id="open-import-csv"/);
});

test("serves static assets and JS bundle", async () => {
    for (const path of ["/favicon.svg", "/robots.txt", "/src/css/style.css", "/src/js/main.js"]) {
        const response = await fetch(`${origin}${path}`);
        assert.equal(response.status, 200, path);
    }
    const favicon = await fetch(`${origin}/favicon.svg`);
    assert.match(favicon.headers.get("cache-control") ?? "", /max-age=86400/);
});

test("reports health without exposing secrets", async () => {
    const response = await fetch(`${origin}/healthz`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.deepEqual(await response.json(), { ok: true });
});

test("reports whether registration is available", async () => {
    const response = await fetch(`${origin}/api/setup-status`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.deepEqual(await response.json(), { registrationAvailable: true });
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

test("registration accepts repeated use of the setup code", async () => {
    const wrongCode = await fetch(`${origin}/api/registration/context`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: origin },
        body: JSON.stringify({ code: "wrong-code", name: "Tester" }),
    });
    assert.equal(wrongCode.status, 403);

    const invalidBody = await fetch(`${origin}/api/registration/context`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: origin },
        body: JSON.stringify({ code: "smoke-test-setup-code" }),
    });
    assert.equal(invalidBody.status, 400);

    const first = await fetch(`${origin}/api/registration/context`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: origin },
        body: JSON.stringify({ code: "smoke-test-setup-code", name: "First Tester" }),
    });
    assert.equal(first.status, 200);
    const firstBody = await first.json();
    assert.match(firstBody.context, /^[0-9a-f]{64}$/);

    const second = await fetch(`${origin}/api/registration/context`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: origin },
        body: JSON.stringify({ code: "smoke-test-setup-code", name: "Second Tester" }),
    });
    assert.equal(second.status, 200);
    const secondBody = await second.json();
    assert.match(secondBody.context, /^[0-9a-f]{64}$/);
    assert.notEqual(firstBody.context, secondBody.context);
});

test("unknown API routes return JSON 404", async () => {
    const response = await fetch(`${origin}/api/does-not-exist`);
    assert.equal(response.status, 404);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.deepEqual(await response.json(), { error: "Not found." });
});

test("disables registration when no code is configured", async () => {
    const disabledPort = 8798;
    const disabledOrigin = `http://127.0.0.1:${disabledPort}`;
    const tempDir = mkdtempSync(join(tmpdir(), "media-kanban-no-registration-"));
    let disabledServer;
    let disabledExitCode = null;
    let disabledStderr = "";

    try {
        disabledServer = spawn(process.execPath, [serverScript], {
            cwd: projectRoot,
            env: {
                ...process.env,
                NODE_ENV: "test",
                PORT: String(disabledPort),
                HOST: "127.0.0.1",
                APP_ORIGIN: disabledOrigin,
                DATABASE_PATH: join(tempDir, "media-kanban.sqlite"),
                BETTER_AUTH_SECRET: "disabled-registration-secret-that-is-longer-than-32-characters",
                RESEND_FROM_EMAIL: "Media Kanban <recovery@example.invalid>",
                GEMINI_API_KEY: "",
            },
            stdio: ["ignore", "pipe", "pipe"],
        });

        disabledServer.stderr?.setEncoding("utf8");
        disabledServer.stderr?.on("data", (chunk) => {
            disabledStderr += chunk;
        });
        disabledServer.stdout?.setEncoding("utf8");
        disabledServer.on("exit", (code) => {
            disabledExitCode = code;
        });

        const deadline = Date.now() + 30_000;
        let lastError;
        while (Date.now() < deadline && disabledExitCode === null) {
            try {
                const health = await fetch(`${disabledOrigin}/healthz`);
                if (health.ok) {
                    break;
                }
                lastError = new Error(`Server responded with ${health.status}.`);
            } catch (error) {
                lastError = error;
            }
            await new Promise((resolvePromise) => setTimeout(resolvePromise, 150));
        }

        if (disabledExitCode !== null) {
            throw new Error(`The local server exited with code ${disabledExitCode}.\n${disabledStderr}`);
        }
        const status = await fetch(`${disabledOrigin}/api/setup-status`);
        assert.equal(status.status, 200);
        assert.deepEqual(await status.json(), { registrationAvailable: false });

        const context = await fetch(`${disabledOrigin}/api/registration/context`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Origin: disabledOrigin },
            body: JSON.stringify({ code: "anything", name: "Tester" }),
        });
        assert.equal(context.status, 403);
        const body = await context.json();
        assert.match(String(body.error ?? ""), /disabled/i);
    } finally {
        if (disabledServer) {
            if (process.platform === "win32") {
                spawnSync("taskkill", ["/pid", String(disabledServer.pid), "/t", "/f"], { stdio: "ignore" });
            } else {
                disabledServer.kill("SIGTERM");
            }
        }

        try {
            rmSync(tempDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
        } catch {
            // Temporary directory cleanup is best-effort on Windows.
        }
    }
});
