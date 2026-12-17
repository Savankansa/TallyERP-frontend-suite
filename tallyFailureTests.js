import assert from "node:assert/strict";
import RequestQueue from "./requestQueue.js";
import QueueState from "./queueState.js";

console.log("=== Tally Failure & Audit Tests ===");

const originalFetch = globalThis.fetch;

const failedXML =
    "<ENVELOPE><STATUS>0</STATUS><LINEERROR>Invalid ledger</LINEERROR></ENVELOPE>";

const requestXML =
    "<ENVELOPE><HEADER></HEADER></ENVELOPE>";

globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    text: async () => failedXML
});

try {
    const queue = new RequestQueue();

    const job = queue.add({
        task: "Invalid Ledger Import",
        requestXML,
        url: "http://localhost:9000"
    });

    await queue.process();

    assert.equal(job.state, QueueState.FAILED);
    assert.equal(job.errorCode, "TALLY_XML_ERROR");

    const logs = queue.getAuditLogs();

    assert.equal(logs.length, 1);
    assert.equal(logs[0].state, QueueState.FAILED);
    assert.equal(logs[0].errorCode, "TALLY_XML_ERROR");
    assert.equal(logs[0].requestXML, requestXML);
    assert.equal(logs[0].responseXML, failedXML);
    assert.ok(logs[0].timestamp);

    console.log("Failure detection: PASS");
    console.log("Request XML snapshot: PASS");
    console.log("Response XML snapshot: PASS");
    console.log("Error code and timestamp: PASS");
    console.log("All audit tests passed!");
} finally {
    globalThis.fetch = originalFetch;
}