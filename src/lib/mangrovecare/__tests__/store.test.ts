import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { runMangroveCarePipeline } from "../pipeline.ts";
import {
  computeRegistrySummary,
  deleteAssessmentRecord,
  exportRegistryToCsv,
  getAssessmentById,
  readAllAssessments,
  saveAssessmentRecord,
  updateAssessmentVerification,
} from "../store.ts";

describe("BakauRadar Persistent Registry Store", () => {
  it("saves, verifies, summarizes, exports sanitized CSV, and deletes assessment records", async () => {
    const tmpDir = await mkdtemp(path.join(os.tmpdir(), "bakauradar-store-"));
    const storeFile = path.join(tmpDir, "assessments.json");

    try {
      const rawInput = {
        tree_id: "MNG-501",
        species: "Ceriops tagal",
        tree_condition: "FAIR",
        root_condition: "Localized surface root exposure",
        leaf_condition: "Healthy",
        signs_of_erosion: "Minor tidal scour",
        site_name: "=SUM(1+1) Tanjung Piai",
        plot_code: "PLOT-B4",
        coordinates: "1.267, 103.511",
      };

      const pipeline = await runMangroveCarePipeline(rawInput, { provider: "offline" });
      assert.ok(pipeline.markdown_report.includes("Tanjung Piai"));
      assert.ok(pipeline.markdown_report.includes("PLOT-B4"));

      const saved = await saveAssessmentRecord(rawInput, pipeline, storeFile);
      assert.equal(saved.verification_status, "pending_review");

      const all = await readAllAssessments(storeFile);
      assert.equal(all.length, 1);

      const fetched = await getAssessmentById(saved.id, storeFile);
      assert.equal(fetched?.id, saved.id);

      const verified = await updateAssessmentVerification(
        saved.id,
        {
          verification_status: "verified",
          verified_by: "Dr. Farah Aziz",
          verification_notes: "Confirmed coir log placement recommended.",
        },
        storeFile
      );
      assert.equal(verified?.verification_status, "verified");
      assert.equal(verified?.verified_by, "Dr. Farah Aziz");

      const updatedList = await readAllAssessments(storeFile);
      const summary = computeRegistrySummary(updatedList);
      assert.equal(summary.total_inspections, 1);
      assert.equal(summary.verified_count, 1);
      assert.equal(summary.pending_review_count, 0);

      const csv = exportRegistryToCsv(updatedList);
      assert.ok(csv.includes("MNG-501"));
      assert.ok(csv.includes("'=SUM(1+1) Tanjung Piai"));

      const deleted = await deleteAssessmentRecord(saved.id, storeFile);
      assert.equal(deleted, true);
      assert.equal((await readAllAssessments(storeFile)).length, 0);
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });
});
