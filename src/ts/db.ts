import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

type SqlValue = null | number | bigint | string | Uint8Array;

interface RawStatement {
    get(...values: SqlValue[]): Record<string, unknown> | undefined;
    all(...values: SqlValue[]): Record<string, unknown>[];
    run(...values: SqlValue[]): { changes: number | bigint; lastInsertRowid: number | bigint };
}

interface AppQueryResult<T> {
    results: T[];
    success: true;
    meta: { changes: number };
}

interface AppRunResult {
    success: true;
    meta: { changes: number; last_row_id: number };
}

interface AppStatement {
    bind(...values: unknown[]): AppStatement;
    first<T>(): T | null;
    all<T>(): AppQueryResult<T>;
    run(): AppRunResult;
}

export interface AppDatabase {
    raw: DatabaseSync;
    prepare(sql: string): AppStatement;
    batch(statements: AppStatement[]): AppRunResult[];
}

function normalizeSqlValue(value: unknown): SqlValue {
    if (value === undefined || value === null) {
        return null;
    }
    if (typeof value === "boolean") {
        return value ? 1 : 0;
    }
    if (typeof value === "string" || typeof value === "number" || typeof value === "bigint") {
        return value;
    }
    if (value instanceof Uint8Array) {
        return value;
    }
    throw new Error("SQLパラメータに文字列以外を設定できませんでした。");
}

function convertInteger(value: number | bigint): number {
    return typeof value === "number" ? value : Number(value);
}

class SqliteStatement implements AppStatement {
    constructor(
        private readonly statement: RawStatement,
        private readonly values: SqlValue[] = [],
    ) {}

    bind(...values: unknown[]): AppStatement {
        return new SqliteStatement(this.statement, values.map(normalizeSqlValue));
    }

    first<T>(): T | null {
        const row = this.statement.get(...this.values);
        return row === undefined ? null : (row as T);
    }

    all<T>(): AppQueryResult<T> {
        const results = this.statement.all(...this.values) as unknown as T[];
        return { results, success: true, meta: { changes: 0 } };
    }

    run(): AppRunResult {
        const result = this.statement.run(...this.values);
        return {
            success: true,
            meta: {
                changes: convertInteger(result.changes),
                last_row_id: convertInteger(result.lastInsertRowid),
            },
        };
    }
}

export class SqliteDatabase implements AppDatabase {
    constructor(readonly raw: DatabaseSync) {}

    prepare(sql: string): AppStatement {
        return new SqliteStatement(this.raw.prepare(sql) as RawStatement);
    }

    batch(statements: AppStatement[]): AppRunResult[] {
        // better-auth の SQLite ドライバーが既にトランザクションを開始している場合、
        // 二重に BEGIN すると失敗する。呼び出し元のトランザクションの一部として実行する。
        const startsTransaction = !this.raw.isTransaction;
        if (startsTransaction) {
            this.raw.exec("BEGIN IMMEDIATE");
        }
        try {
            const results = statements.map((statement) => statement.run());
            if (startsTransaction) {
                this.raw.exec("COMMIT");
            }
            return results;
        } catch (error) {
            if (startsTransaction) {
                this.raw.exec("ROLLBACK");
            }
            throw error;
        }
    }
}

export function openDatabase(path: string): SqliteDatabase {
    mkdirSync(dirname(path), { recursive: true });
    const raw = new DatabaseSync(path);
    raw.exec("PRAGMA foreign_keys = ON");
    raw.exec("PRAGMA busy_timeout = 5000");
    raw.exec("PRAGMA journal_mode = WAL");
    return new SqliteDatabase(raw);
}

function migrationFiles(migrationsDir: string): string[] {
    return readdirSync(migrationsDir, { encoding: "utf8" })
        .filter((name) => name.endsWith(".sql"))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

export function applyMigrations(database: AppDatabase | DatabaseSync, migrationsDir: string): string[] {
    const db = database instanceof DatabaseSync ? database : database.raw;
    if (db.isTransaction) {
        throw new Error("マイグレーションはトランザクション外で実行してください。");
    }
    db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
        name TEXT NOT NULL PRIMARY KEY,
        applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    )`);

    const rows = db.prepare("SELECT name FROM schema_migrations ORDER BY name").all() as unknown as { name: string }[];
    const applied = new Set(rows.map((row) => row.name));
    const newlyApplied: string[] = [];

    for (const name of migrationFiles(migrationsDir)) {
        if (applied.has(name)) {
            continue;
        }
        const sql = readFileSync(join(migrationsDir, name), "utf8");
        db.exec("BEGIN IMMEDIATE");
        try {
            db.exec(sql);
            db.prepare("INSERT INTO schema_migrations (name) VALUES (?)").run(name);
            db.exec("COMMIT");
            newlyApplied.push(name);
        } catch (error) {
            db.exec("ROLLBACK");
            throw new Error(`マイグレーション ${name} の適用に失敗しました。`, { cause: error });
        }
    }

    return newlyApplied;
}
