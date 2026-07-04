-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_custom_time_pair" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "label" TEXT NOT NULL,
    "start_time" TEXT NOT NULL,
    "end_time" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);
INSERT INTO "new_custom_time_pair" ("created_at", "end_time", "id", "label", "start_time", "updated_at") SELECT "created_at", "end_time", "id", "label", "start_time", "updated_at" FROM "custom_time_pair";
DROP TABLE "custom_time_pair";
ALTER TABLE "new_custom_time_pair" RENAME TO "custom_time_pair";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
