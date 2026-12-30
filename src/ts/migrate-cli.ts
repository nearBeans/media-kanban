import { resolve } from "node:path";
import { applyMigrations, openDatabase } from "./db";

const databasePath = process.env.DATABASE_PATH ?? "data/media-kanban.sqlite";
const migrationsDir = resolve(process.env.MIGRATIONS_DIR ?? "migrations");

const database = openDatabase(databasePath);
const applied = applyMigrations(database, migrationsDir);
if (applied.length === 0) {
    console.log("適用済みのマイグレーションはありません。");
} else {
    console.log(`マイグレーションを適用しました: ${applied.join(", ")}`);
}
