-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Vehicle" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "make" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "priceRwf" INTEGER NOT NULL,
    "listPriceRwf" INTEGER,
    "condition" TEXT NOT NULL,
    "fuel" TEXT NOT NULL,
    "transmission" TEXT NOT NULL,
    "bodyType" TEXT NOT NULL,
    "mileageKm" INTEGER,
    "city" TEXT NOT NULL DEFAULT 'Kigali',
    "engine" TEXT,
    "colour" TEXT,
    "seats" INTEGER,
    "drive" TEXT,
    "description" TEXT,
    "photos" JSONB NOT NULL,
    "badge" TEXT,
    "youtubeId" TEXT,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "exportable" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'AVAILABLE',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Vehicle" ("badge", "bodyType", "city", "colour", "condition", "createdAt", "description", "drive", "engine", "exportable", "featured", "fuel", "id", "listPriceRwf", "make", "mileageKm", "model", "photos", "priceRwf", "seats", "slug", "status", "transmission", "updatedAt", "year") SELECT "badge", "bodyType", "city", "colour", "condition", "createdAt", "description", "drive", "engine", "exportable", "featured", "fuel", "id", "listPriceRwf", "make", "mileageKm", "model", "photos", "priceRwf", "seats", "slug", "status", "transmission", "updatedAt", "year" FROM "Vehicle";
DROP TABLE "Vehicle";
ALTER TABLE "new_Vehicle" RENAME TO "Vehicle";
CREATE UNIQUE INDEX "Vehicle_slug_key" ON "Vehicle"("slug");
CREATE INDEX "Vehicle_bodyType_fuel_condition_priceRwf_idx" ON "Vehicle"("bodyType", "fuel", "condition", "priceRwf");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
