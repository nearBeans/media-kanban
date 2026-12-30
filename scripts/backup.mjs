import { backup, DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const source = resolve(process.env.DATABASE_PATH ?? "data/media-kanban.sqlite");
const backupDir = resolve(process.env.BACKUP_DIR ?? "backups");
mkdirSync(backupDir, { recursive: true });

const timestamp = new Date().toISOString().replace(/[:]/g, "-").replace(/\.\d+Z$/, "");
const target = resolve(backupDir, `media-kanban-${timestamp}.sqlite`);
const database = new DatabaseSync(source, { readOnly: true });

try {
    await backup(database, target);
    console.log(`バックアップを作成しました: ${target}`);
} finally {
    database.close();
}
