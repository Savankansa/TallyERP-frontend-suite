import ReconciliationEngine from "./reconciliationEngine.js";
import ReconciliationReport from "./reconciliationReport.js";
import QueueState from "./queueState.js";

// Buttons
const reconcileBtn = document.getElementById("reconcileBtn");
const csvBtn = document.getElementById("downloadCSVBtn");
const jsonBtn = document.getElementById("downloadJSONBtn");
const retryFailedBtn = document.getElementById("retryFailedBtn");

// Report elements
const statusDiv = document.getElementById("reportStatus");
const resultsDiv = document.getElementById("reconciliationResults");

// Engines
const engine = new ReconciliationEngine();
const report = new ReconciliationReport();

// Local Tally backend
const TALLY_API = "http://127.0.0.1:3000/api/tally/vouchers";

// Existing demo batch jobs
const jobs = [
    {
        id: 1,
        type: "sales_invoice",
        invoiceNumber: "INV001",
        amount: 5000,
        state: QueueState.SUCCEEDED
    },
    {
        id: 2,
        type: "payment",
        voucherNumber: "PAY001",
        amount: 2500,
        state: QueueState.FAILED,
        errorCode: "TALLY_XML_ERROR"
    },
    {
        id: 3,
        type: "sales_invoice",
        invoiceNumber: "INV001",
        state: QueueState.SKIPPED_DUPLICATE
    }
];

// Existing demo Tally records
const demoTallyRecords = [
    {
        type: "sales_invoice",
        invoiceNumber: "INV001",
        amount: 5000,
        status: "success"
    }
];

// Actual Tally vouchers
let actualTallyRecords = [];

// Helper: create table safely
function createTable(headers, rows) {
    const table = document.createElement("table");

    table.style.width = "100%";
    table.style.borderCollapse = "collapse";

    const header = document.createElement("tr");

    headers.forEach(text => {
        const th = document.createElement("th");
        th.textContent = text;
        th.style.border = "1px solid #ccc";
        th.style.padding = "10px";
        header.appendChild(th);
    });

    table.appendChild(header);

    rows.forEach(values => {
        const row = document.createElement("tr");

        values.forEach(value => {
            const td = document.createElement("td");
            td.textContent = value ?? "";
            td.style.border = "1px solid #ccc";
            td.style.padding = "10px";
            row.appendChild(td);
        });

        table.appendChild(row);
    });

    return table;
}

// Display actual Tally vouchers
function showActualTallyRecords() {
    const heading = document.createElement("h3");

    heading.textContent =
        `Actual Tally Vouchers (${actualTallyRecords.length})`;

    resultsDiv.appendChild(heading);

    const rows = actualTallyRecords.map(record => [
        record.date,
        record.type,
        record.number
    ]);

    const table = createTable(
        ["Date", "Voucher Type", "Voucher Number"],
        rows
    );

    resultsDiv.appendChild(table);
}

// Load actual Tally records
async function fetchTallyRecords() {
    const response = await fetch(TALLY_API);

    if (!response.ok) {
        throw new Error(
            `Tally backend error: ${response.status}`
        );
    }

    const xml = await response.text();

    const doc = new DOMParser().parseFromString(
        xml,
        "text/xml"
    );

    if (doc.querySelector("parsererror")) {
        throw new Error("Invalid XML received from Tally");
    }

    const status = doc.querySelector(
        "HEADER > STATUS"
    )?.textContent?.trim();

    if (status === "0") {
        throw new Error("Tally export failed");
    }

    const lineError = doc.querySelector("LINEERROR");

    if (lineError) {
        throw new Error(
            lineError.textContent || "Tally returned an error"
        );
    }

    const vouchers = [
        ...doc.querySelectorAll("VOUCHER")
    ];

    return vouchers.map(voucher => ({
        date:
            voucher.querySelector("DATE")?.textContent?.trim() || "",

        type:
            voucher.querySelector("VOUCHERTYPENAME")
                ?.textContent?.trim() ||
            voucher.getAttribute("VCHTYPE") ||
            "",

        number:
            voucher.querySelector("VOUCHERNUMBER")
                ?.textContent?.trim() || ""
    }));
}

// Display existing demo reconciliation
function showDemoReconciliation(results) {
    const heading = document.createElement("h3");
    heading.textContent = "Demo Batch Reconciliation";

    resultsDiv.appendChild(heading);

    const rows = results.map(result => [
        result.jobId,
        result.reference,
        result.status,
        result.reason
    ]);

    resultsDiv.appendChild(
        createTable(
            ["Job ID", "Reference", "Status", "Reason"],
            rows
        )
    );
}

// Update report summary
function updateSummary(prefix = "Report Loaded") {
    const summary = report.getSummary();

    statusDiv.textContent =
        `${prefix} | ` +
        `Actual Tally Vouchers: ${actualTallyRecords.length} | ` +
        `Demo Jobs: ${summary.total} | ` +
        `Succeeded: ${summary.succeeded} | ` +
        `Duplicates: ${summary.skippedDuplicate} | ` +
        `Failed: ${summary.failed}`;
}

// Render both sections
function renderReport() {
    resultsDiv.replaceChildren();

    showActualTallyRecords();
    showDemoReconciliation(report.getResults());

    updateSummary();

    csvBtn.disabled = false;
    jsonBtn.disabled = false;

    retryFailedBtn.disabled =
        report.getFailedResults().length === 0;
}

// View Reconciliation Report
reconcileBtn.addEventListener("click", async () => {
    reconcileBtn.disabled = true;

    statusDiv.textContent =
        "Loading actual Tally records...";

    try {
        actualTallyRecords = await fetchTallyRecords();

        console.log(
            "Actual Tally Vouchers:",
            actualTallyRecords.length
        );

        // Preserve existing demo reconciliation
        const results = engine.reconcile(
            jobs,
            demoTallyRecords
        );

        report.setResults(results);

        renderReport();

    } catch (error) {
        console.error("Tally Error:", error);

        statusDiv.textContent =
            `Unable to load actual Tally records: ${error.message}`;

        resultsDiv.replaceChildren();
        csvBtn.disabled = true;
        jsonBtn.disabled = true;
        retryFailedBtn.disabled = true;

    } finally {
        reconcileBtn.disabled = false;
    }
});

// Download CSV
csvBtn.addEventListener("click", () => {
    report.downloadCSV();
});

// Download JSON
jsonBtn.addEventListener("click", () => {
    report.downloadJSON();
});

// Re-run failed demo rows
retryFailedBtn.addEventListener("click", () => {
    const failedResults = report.getFailedResults();

    if (failedResults.length === 0) {
        return;
    }

    const failedJobs = jobs.filter(job =>
        failedResults.some(
            result => result.jobId === job.id
        )
    );

    const retryResults = engine.reconcile(
        failedJobs,
        demoTallyRecords
    );

    const updatedResults = report.getResults().map(
        result =>
            retryResults.find(
                retry => retry.jobId === result.jobId
            ) || result
    );

    report.setResults(updatedResults);

    renderReport();

    updateSummary("Demo Re-run Complete");

    alert(
        `Re-ran ${failedJobs.length} failed row(s).`
    );
});