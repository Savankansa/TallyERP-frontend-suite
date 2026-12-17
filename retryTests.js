import {
    retryWithBackoff,
    isRetryableError
} from "./retryHandler.js";

import assert from "node:assert/strict";

console.log("=== Retry Tests ===");

let attempts = 0;

const result = await retryWithBackoff(
    async () => {
        attempts++;

        if (attempts < 3) {
            const error = new Error("Network timeout");
            error.code = "ETIMEDOUT";
            throw error;
        }

        return "SUCCESS";
    },
    {
        maxAttempts: 3,
        baseDelayMs: 100,
        safeToRetry: true
    }
);

assert.equal(result, "SUCCESS");
assert.equal(attempts, 3);

assert.equal(
    isRetryableError({ code: "ETIMEDOUT" }),
    true
);

assert.equal(
    isRetryableError({ status: 400 }),
    false
);

assert.equal(
    isRetryableError({ name: "SyntaxError" }),
    false
);

console.log("All retry tests passed!");