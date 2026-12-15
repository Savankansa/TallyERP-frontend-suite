import { validateBatchRow } from "./batchValidator.js";
import {
    generateIdempotencyKey,
    isDuplicateRequest
} from "./idempotencyChecker.js";

console.log("=== Batch Tests ===");

const validRow = {
    type: "sales_invoice",
    invoiceNumber: "INV001",
    partyName: "ABC Traders",
    amount: 5000,
    date: "2026-12-10"
};

console.log(
    "Valid Row Result:",
    validateBatchRow(validRow)
);

const invalidRow = {
    type: "sales_invoice",
    amount: -100
};

console.log(
    "Invalid Row Result:",
    validateBatchRow(invalidRow)
);

const key =
    generateIdempotencyKey(validRow);

console.log(
    "First Request Duplicate:",
    isDuplicateRequest(key)
);

console.log(
    "Second Request Duplicate:",
    isDuplicateRequest(key)
);