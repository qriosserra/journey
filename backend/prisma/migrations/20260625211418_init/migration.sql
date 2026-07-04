-- CreateTable
CREATE TABLE "saved_location" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "label" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "latitude" REAL NOT NULL,
    "longitude" REAL NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "custom_time_pair" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "label" TEXT NOT NULL,
    "start_time" TEXT NOT NULL,
    "end_time" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "form_preset" (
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
    "selected_traffic_model_duration" TEXT NOT NULL DEFAULT 'longest',
    "alternative_routes_enabled" BOOLEAN NOT NULL DEFAULT true,
    "selected_alternative_route_duration" TEXT NOT NULL DEFAULT 'shortest',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "form_preset_departure_location_id_fkey" FOREIGN KEY ("departure_location_id") REFERENCES "saved_location" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "form_preset_destination_location_id_fkey" FOREIGN KEY ("destination_location_id") REFERENCES "saved_location" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "form_preset_custom_time_pair_id_fkey" FOREIGN KEY ("custom_time_pair_id") REFERENCES "custom_time_pair" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "form_preset_ix_departure_location_id" ON "form_preset"("departure_location_id");

-- CreateIndex
CREATE INDEX "form_preset_ix_destination_location_id" ON "form_preset"("destination_location_id");

-- CreateIndex
CREATE INDEX "form_preset_ix_custom_time_pair_id" ON "form_preset"("custom_time_pair_id");
