import assert from "node:assert/strict";
import ReconciliationEngine from "./reconciliationEngine.js";
import QueueState from "./queueState.js";

console.log("=== Reconciliation Engine Tests ===");

const engine = new ReconciliationEngine();

const jobs = [
    {
        id: 1,
        type: "sales_invoice",
        invoiceNumber: "INV001",
        partyName: "ABC Traders",
        amount: 5000,
        state: QueueState.SUCCEEDED
    },
    {
        id: 2,
        type: "payment",
        voucherNumber: "PAY001",
        partyName: "XYZ Stores",
        amount: 2500,
        state: QueueState.SUCCEEDED
    },
    {
        id: 3,
        type: "sales_invoice",
        invoiceNumber: "INV001",
        state: QueueState.SKIPPED_DUPLICATE
    },
    {
        id: 4,
        type: "payment",
        voucherNumber: "PAY002",
        amount: 1000,
        state: QueueState.FAILED,
        errorCode: "TALLY_XML_ERROR"
    },
    {
        id: 5,
        type: "sales_invoice",
        invoiceNumber: "INV002",
        amount: 3000,
        state: QueueState.SUCCEEDED
    }
];

const tallyRecords = [
    {
        type: "sales_invoice",
        invoiceNumber: "INV001",
        partyName: "ABC Traders",
        amount: 5000,
        status: "success"
    },
    {
        type: "payment",
        voucherNumber: "PAY001",
        partyName: "XYZ Stores",
        amount: 2500,
        status: "success"
    },
    {
        type: "sales_invoice",
        invoiceNumber: "INV002",
        amount: 3500,
        status: "success"
    }
];

const results = engine.reconcile(jobs, tallyRecords);

assert.equal(results.length, 5);

assert.equal(results[0].status, "Succeeded");
assert.equal(results[1].status, "Succeeded");
assert.equal(results[2].status, "Skipped Duplicate");
assert.equal(results[3].status, "Failed/Mismatch");
assert.equal(results[4].status, "Failed/Mismatch");

assert.equal(results[3].reason, "TALLY_XML_ERROR");
assert.equal(results[4].reason, "Amount mismatch");

const summary = engine.getSummary();

assert.deepEqual(summary, {
    total: 5,
    succeeded: 2,
    skippedDuplicate: 1,
    failed: 2
});

console.log("Succeeded matching: PASS");
console.log("Duplicate handling: PASS");
console.log("Failed job handling: PASS");
console.log("Amount mismatch detection: PASS");
console.log("Summary calculation: PASS");

console