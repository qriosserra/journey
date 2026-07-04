-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_form_preset" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "departure_location_id" INTEGER,
    "destination_location_id" INTEGER,
    "departure_text" TEXT,
    "destination_text" TEXT,
    "custom_time_pair_id" INTEGER,
    "start_time" TEXT,
    "end_time" TEXT,
    "interval" INTEGER NOT NULL DEFAULT 15,
    "trip_mode" TEXT NOT NULL DEFAULT 'depart_at',
    "target_traffic_model" TEXT NOT NULL DEFAULT 'pessimistic',
    "include_optimistic" BOOLEAN NOT NULL DEFAULT true,
    "include_best_guess" BOOLEAN NOT NULL DEFAULT true,
    "include_pessimistic" BOOLEAN NOT NULL DEFAULT true,
    "selected_traffic_model_duration" TEXT NOT NULL DEFAULT 'longest',
    "alternative_routes_enabled" BOOLEAN NOT NULL DEFAULT true,
    "selected_alternative_route_duration" TEXT NOT NULL DEFAULT 'shortest',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "form_preset_departure_location_id_fkey" FOREIGN KEY ("departure_location_id") REFERENCES "saved_location" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "form_preset_destination_location_id_fkey" FOREIGN KEY ("destination_location_id") REFERENCES "saved_location" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "form_preset_custom_time_pair_id_fkey" FOREIGN KEY ("custom_time_pair_id") REFERENCES "custom_time_pair" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_form_preset" ("alternative_routes_enabled", "created_at", "custom_time_pair_id", "departure_location_id", "departure_text", "destination_location_id", "destination_text", "end_time", "id", "interval", "name", "selected_alternative_route_duration", "selected_traffic_model_duration", "start_time", "target_traffic_model", "trip_mode", "updated_at") SELECT "alternative_routes_enabled", "created_at", "custom_time_pair_id", "departure_location_id", "departure_text", "destination_location_id", "destination_text", "end_time", "id", "interval", "name", "selected_alternative_route_duration", "selected_traffic_model_duration", "start_time", "target_traffic_model", "trip_mode", "updated_at" FROM "form_preset";
DROP TABLE "form_preset";
ALTER TABLE "new_form_preset" RENAME TO "form_preset";
CREATE INDEX "form_preset_ix_departure_location_id" ON "form_preset"("departure_location_id");
CREATE INDEX "form_preset_ix_destination_location_id" ON "form_preset"("destination_location_id");
CREATE INDEX "form_preset_ix_custom_time_pair_id" ON "form_preset"("custom_time_pair_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
