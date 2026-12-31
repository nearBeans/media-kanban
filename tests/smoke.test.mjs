import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import net from "node:net";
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

function stopChildProcess(child) {
    if (!child) {
        return;
    }
    try {
        child.kill("SIGKILL");
    } catch {
        // The process may already be stopped.
    }
    if (process.platform === "win32" && child.pid) {
        spawnSync("taskkill", ["/pid", String(child.pid), "/t", "/f"], { stdio: "ignore" });
    }
    child.stdout?.destroy();
    child.stderr?.destroy();
    child.unref();
}

function stopServer() {
    if (!server) {
        return;
    }
    const current = server;
    server = undefined;
    stopChildProcess(current);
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

async function allocateLoopbackPort() {
    return new Promise((resolvePort, rejectPort) => {
        let allocatedPort = null;
        let settled = false;

        const settle = (error, value) => {
            if (settled) {
                return;
            }
            settled = true;
            if (error) {
                rejectPort(error);
            } else {
                resolvePort(value);
            }
        };

        const socket = net.createServer();
        socket.once("error", (error) => {
            if (!allocatedPort) {
                settle(error, null);
            }
        });
        socket.listen(0, "127.0.0.1", () => {
            const address = socket.address();
            if (typeof address === "object" && address !== null && typeof address.port === "number") {
                allocatedPort = address.port;
            } else {
                settle(new Error("Could not allocate a loopback port."), null);
                socket.close();
                return;
            }
            socket.close(() => settle(null, allocatedPort));
        });
    });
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
    assert.match(html, /id="manage-share-link"/);
    assert.match(html, /id="share-link-dialog"/);
    assert.match(html, /id="share-link-url"/);
    assert.match(html, /id="copy-share-iframe-code"/);
    assert.match(html, /id="delete-share-link"/);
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
    for (const path of ["/favicon.svg", "/og.png", "/robots.txt", "/src/css/style.css", "/src/js/main.js", "/src/js/share.js"]) {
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

test("protects read-only share link endpoints", async () => {
    const unauthorizedGet = await fetch(`${origin}/api/share/link`);
    assert.equal(unauthorizedGet.status, 401);

    for (const method of ["POST", "DELETE"]) {
        const crossOrigin = await fetch(`${origin}/api/share/link`, {
            method,
            headers: { Origin: "https://attacker.invalid" },
        });
        assert.equal(crossOrigin.status, 403, `${method} cross-origin`);

        const missingOrigin = await fetch(`${origin}/api/share/link`, { method });
        assert.equal(missingOrigin.status, 403, `${method} missing origin`);

        const unauthenticated = await fetch(`${origin}/api/share/link`, {
            method,
            headers: { Origin: origin },
        });
        assert.equal(unauthenticated.status, 401, `${method} unauthenticated`);
        assert.match(unauthenticated.headers.get("content-security-policy") ?? "", /default-src 'self'/);
    }
});

test("read-only share pages allow any parent frame", async () => {
    const paths = ["/embed", `/embed/${randomBytes(16).toString("hex")}`];

    for (const path of paths) {
        const response = await fetch(`${origin}${path}`);
        const html = await response.text();

        assert.equal(response.status, 200, path);
        assert.match(response.headers.get("content-type") ?? "", /text\/html/);
        assert.match(response.headers.get("content-security-policy") ?? "", /frame-ancestors \*/);
        assert.doesNotMatch(response.headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
        assert.equal(response.headers.get("x-frame-options"), null, path);
        assert.equal(response.headers.get("cache-control"), "no-store");
        assert.match(html, /class="embed-page"/);
        assert.match(html, /id="embedded-kanban"/);
        assert.match(html, /id="read-only-badge"/);
        assert.match(html, /href="\/favicon\.svg\?v=[0-9a-f]{10}"/);
        assert.match(html, /href="\/src\/css\/style\.css\?v=[0-9a-f]{10}"/);
        assert.match(html, /src="\/src\/js\/share\.js\?v=[0-9a-f]{10}"/);
        assert.match(html, /name="robots" content="noindex, nofollow"/);
        assert.doesNotMatch(html, /id="account-menu-button"/);
        assert.doesNotMatch(html, /id="passkey-login"/);
    }

    const outsidePath = await fetch(`${origin}/embed/one/two`);
    assert.equal(outsidePath.status, 404);
    assert.equal(outsidePath.headers.get("x-frame-options"), "DENY");
});

test("unknown read-only share cards return a clear error", async () => {
    const token = "f".repeat(32);

    for (const path of [
        `/api/share/${token}/cards`,
        `/api/share/${token.toUpperCase()}/cards`,
    ]) {
        const response = await fetch(`${origin}${path}`, { headers: { Origin: "https://attacker.invalid" } });
        assert.equal(response.status, 404, path);
        assert.equal(response.headers.get("cache-control"), "no-store");
        assert.deepEqual(await response.json(), { error: "この共有リンクは見つかりませんでした。作り直してください。" });
    }
});

test("read-only tokens return cards without account data", async () => {
    const isolatedPort = await allocateLoopbackPort();
    const isolatedOrigin = `http://127.0.0.1:${isolatedPort}`;
    const isolatedTempDir = mkdtempSync(join(tmpdir(), "media-kanban-token-"));
    const isolatedDatabasePath = join(isolatedTempDir, "shared.sqlite");
    const token = randomBytes(16).toString("hex");
    const userId = randomUUID();
    const boardId = randomUUID();
    const firstCardId = randomUUID();
    const secondCardId = randomUUID();

    let isolatedServer;
    let isolatedExitCode = null;
    let isolatedStderr = "";

    const stopIsolatedServer = () => {
        if (!isolatedServer) {
            return;
        }
        const current = isolatedServer;
        isolatedServer = undefined;
        stopChildProcess(current);
    };

    const waitForIsolatedServer = async () => {
        const deadline = Date.now() + 30_000;
        while (Date.now() < deadline && isolatedExitCode === null) {
            try {
                const response = await fetch(`${isolatedOrigin}/healthz`);
                if (response.ok) {
                    return;
                }
            } catch {}
            await new Promise((resolveWait) => setTimeout(resolveWait, 150));
        }
        throw new Error(`The isolated token test server did not start.\n${isolatedStderr}`);
    };

    try {
        const migration = spawnSync(process.execPath, [join(projectRoot, "build", "migrate.mjs")], {
            cwd: projectRoot,
            encoding: "utf8",
            env: {
                ...process.env,
                DATABASE_PATH: isolatedDatabasePath,
                MIGRATIONS_DIR: join(projectRoot, "migrations"),
            },
        });
        assert.equal(migration.status, 0, `token test migration failed:\n${migration.stderr ?? ""}`);

        const { DatabaseSync } = await import("node:sqlite");
        const database = new DatabaseSync(isolatedDatabasePath);
        database.exec("PRAGMA foreign_keys = ON");
        try {
            const quoteSql = (value) => `'${String(value).replaceAll("'", "''")}'`;
            const createdAt = new Date().toISOString();
            const email = `${randomUUID()}@shared.invalid`;

            database.exec([
                `INSERT INTO "user" (id, name, email, emailVerified, createdAt, updatedAt)`,
                `VALUES (${quoteSql(userId)}, ${quoteSql("Shared Tester")}, ${quoteSql(email)}, 0, ${quoteSql(createdAt)}, ${quoteSql(createdAt)});`,
            ].join("\n"));
            database.exec([
                "INSERT INTO boards (id, owner_user_id, name)",
                `VALUES (${quoteSql(boardId)}, ${quoteSql(userId)}, ${quoteSql("Medikan")});`,
            ].join("\n"));
            database.exec([
                "INSERT INTO cards (id, board_id, title, status, position)",
                `VALUES (${quoteSql(firstCardId)}, ${quoteSql(boardId)}, ${quoteSql("テスト共有A")}, ${quoteSql("yet")}, 2);`,
            ].join("\n"));
            database.exec([
                "INSERT INTO cards (id, board_id, title, status, position)",
                `VALUES (${quoteSql(secondCardId)}, ${quoteSql(boardId)}, ${quoteSql("テスト共有B")}, ${quoteSql("now")}, 1);`,
            ].join("\n"));
            database.exec(`INSERT INTO card_tags (card_id, tag) VALUES (${quoteSql(firstCardId)}, ${quoteSql("マンガ")});`);
            database.exec(`INSERT INTO card_tags (card_id, tag) VALUES (${quoteSql(secondCardId)}, ${quoteSql("ゲーム")});`);
            database.exec(`INSERT INTO share_tokens (token, board_id) VALUES (${quoteSql(token)}, ${quoteSql(boardId)});`);

            assert.equal(database.prepare("SELECT token FROM share_tokens WHERE token = ?").all(token).length, 1);
            assert.equal(database.prepare("SELECT id FROM cards WHERE board_id = ?").all(boardId).length, 2);
            assert.equal(database.prepare("SELECT tag FROM card_tags WHERE card_id = ?").all(firstCardId).length, 1);
        } finally {
            database.close();
        }

        isolatedServer = spawn(process.execPath, [serverScript], {
            cwd: projectRoot,
            env: {
                ...process.env,
                NODE_ENV: "test",
                PORT: String(isolatedPort),
                APP_ORIGIN: isolatedOrigin,
                DATABASE_PATH: isolatedDatabasePath,
                BETTER_AUTH_SECRET: "isolated-token-test-secret-longer-than-32-characters",
                RESEND_FROM_EMAIL: "Medikan <recovery@example.invalid>",
                GEMINI_API_KEY: "",
            },
            stdio: ["ignore", "pipe", "pipe"],
        });
        isolatedServer.stderr?.setEncoding("utf8");
        isolatedServer.stderr?.on("data", (chunk) => {
            isolatedStderr += chunk;
        });
        isolatedServer.stdout?.setEncoding("utf8");
        isolatedServer.on("exit", (code) => {
            isolatedExitCode = code;
        });

        await waitForIsolatedServer();

        const normalizeCards = (cards) => {
            const unique = new Map();

            for (const row of Array.isArray(cards) ? cards : []) {
                if (typeof row !== "object" || row === null) {
                    continue;
                }

                const item = row;
                const id = String(item.id ?? "");
                if (!id) {
                    continue;
                }

                unique.set(id, {
                    id,
                    title: String(item.title ?? ""),
                    status: String(item.status ?? ""),
                    position: Number(item.position ?? -1),
                    tags: Array.isArray(item.tags) ? item.tags.map(String).sort() : [],
                });
            }

            return Array.from(unique.values()).sort((left, right) => left.id.localeCompare(right.id));
        };

        const expected = normalizeCards([
            {
                id: firstCardId,
                title: "テスト共有A",
                status: "yet",
                position: 2,
                tags: ["マンガ"],
            },
            {
                id: secondCardId,
                title: "テスト共有B",
                status: "now",
                position: 1,
                tags: ["ゲーム"],
            },
        ]);

        for (const path of [
            `/api/share/${token}/cards`,
            `/api/share/${token.toUpperCase()}/cards`,
        ]) {
            const response = await fetch(`${isolatedOrigin}${path}`, { headers: { Origin: "https://attacker.invalid" } });
            const responseText = await response.text();
            assert.equal(response.status, 200, `${path}: ${responseText}`);
            assert.equal(response.headers.get("cache-control"), "no-store");
            assert.match(response.headers.get("x-frame-options") ?? "", /DENY/);

            const body = JSON.parse(responseText);
            assert.ok(Array.isArray(body.cards), `${path} should expose a card array`);
            assert.equal(body.user, undefined, `${path} should not expose account data`);
            assert.deepEqual(normalizeCards(body.cards), expected);
        }

        stopIsolatedServer();
    } finally {
        stopIsolatedServer();
        try {
            rmSync(isolatedTempDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
        } catch {
            // Temporary directory cleanup is best-effort on Windows.
        }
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
