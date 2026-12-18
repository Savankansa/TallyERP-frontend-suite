import assert from "node:assert/strict";
import ReconciliationReport from "./reconciliationReport.js";

console.log("=== Reconciliation Report Tests ===");

const results = [
    {
        jobId: 1,
        type: "sales_invoice",
        reference: "INV001",
        status: "Succeeded",
        reason: "Successfully reconciled with Tally"
    },
    {
        jobId: 2,
        type: "payment",
        reference: "PAY001",
        status: "Skipped Duplicate",
        reason: "Duplicate transaction skipped"
    },
    {
        jobId: 3,
        type: "sales_invoice",
        reference: "INV002",
        status: "Failed/Mismatch",
        reason: "Amount mismatch"
    }
];

const report = new ReconciliationReport(results);

// Test summary
assert.deepEqual(report.getSummary(), {
    total: 3,
    succeeded: 1,
    skippedDuplicate: 1,
    failed: 1
});

console.log("Report summary: PASS");

// Test JSON export
const json = JSON.parse(report.exportJSON());

assert.equal(json.results.length, 3);
assert.equal(json.summary.failed, 1);

console.log("JSON export: PASS");

// Test CSV export
const csv = report.exportCSV();

assert.ok(csv.includes("Job ID,Type,Reference,Status,Reason"));
assert.ok(csv.includes("INV001"));
assert.ok(csv.includes("Amount mismatch"));

console.log("CSV export: PASS");

// Test failed records
assert.equal(report.getFailedResults().length, 1);

console.log("Failed records filtering: PASS");

console.log("All reconciliation report tests passed!");