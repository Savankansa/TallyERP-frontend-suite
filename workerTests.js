import assert from "node:assert/strict";
import RequestQueue from "./requestQueue.js";
import QueueState from "./queueState.js";

console.log("=== Worker Integration Tests ===");

const originalFetch = globalThis.fetch;

let activeRequests = 0;
let maxActiveRequests = 0;
let totalCalls = 0;

globalThis.fetch = async () => {
    totalCalls++;
    activeRequests++;
    maxActiveRequests = Math.max(
        maxActiveRequests,
        activeRequests
    );

    try {
        await new Promise(resolve =>
            setTimeout(resolve, 20)
        );

        return {
            ok: true,
            status: 200,
            text: async () =>
                "<ENVELOPE><STATUS>1</STATUS></ENVELOPE>"
        };
    } finally {
        activeRequests--;
    }
};

try {
    const queue = new RequestQueue();

    const xml = "<ENVELOPE><HEADER></HEADER></ENVELOPE>";

    const first = queue.add({
        task: "Ledger XML",
        requestXML: xml,
        url: "http://localhost:9000",
        idempotencyKey: "ledger-001"
    });

    const second = queue.add({
        task: "Voucher XML",
        requestXML: xml,
        url: "http://localhost:9000",
        idempotencyKey: "voucher-001"
    });

    const duplicate = queue.add({
        task: "Duplicate Ledger XML",
        requestXML: xml,
        url: "http://localhost:9000",
        idempotencyKey: "ledger-001"
    });

    const invalid = queue.add({
        task: "Invalid XML",
        requestXML: "NOT XML",
        url: "http://localhost:9000"
    });

    await queue.process();

    assert.equal(first.state, QueueState.SUCCEEDED);
    assert.equal(second.state, QueueState.SUCCEEDED);
    assert.equal(
        duplicate.state,
        QueueState.SKIPPED_DUPLICATE
    );
    assert.equal(invalid.state, QueueState.FAILED);
    assert.equal(invalid.errorCode, "INVALID_XML");

    assert.equal(maxActiveRequests, 1);
    assert.equal(totalCalls, 2);
    assert.equal(queue.getAuditLogs().length, 4);

    console.log("Sequential processing: PASS");
    console.log("Duplicate handling: PASS");
    console.log("Invalid XML handling: PASS");
    console.log("Audit logging: PASS");
    console.log("All worker tests passed!");
} finally {
    globalThis.fetch = originalFetch;
}