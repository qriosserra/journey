-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_saved_location" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "label" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "latitude" REAL NOT NULL,
    "longitude" REAL NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);
INSERT INTO "new_saved_location" ("address", "created_at", "id", "label", "latitude", "longitude", "updated_at") SELECT "address", "created_at", "id", "label", "latitude", "longitude", "updated_at" FROM "saved_location";
DROP TABLE "saved_location";
ALTER TABLE "new_saved_location" RENAME TO "saved_location";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
