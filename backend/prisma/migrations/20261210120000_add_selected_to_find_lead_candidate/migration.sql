ALTER TABLE "find_lead_candidates"
ADD COLUMN "selected" BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX "find_lead_candidates_orgId_selected_idx"
ON "find_lead_candidates"("orgId", "selected");
