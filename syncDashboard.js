// Issue 18: Real Backend Integration
// Issue 19: Event Alerts
// Existing dashboard features preserved.

const syncBtn = document.getElementById("syncBtn");
const syncDiffBtn = document.getElementById("syncDiffBtn");
const auditBtn = document.getElementById("auditBtn");
const syncSection = document.querySelector(".sync-section");

const API = "http://127.0.0.1:3001";

const ALERT_STORAGE_KEY = "eventAlerts";

const style = document.createElement("style");

style.textContent = `
.sync-controls {
    margin: 20px auto;
}

.sync-controls label {
    display: block;
    margin-bottom: 8px;
    font-weight: bold;
}

.sync-output {
    margin: 25px auto;
    max-width: 700px;
}

.sync-summary {
    background: #e8f5e9;
    border: 1px solid #81c784;
    border-radius: 10px;
    padding: 18px;
    margin-top: 20px;
}

.sync-cards {
    display: grid;
    grid-template-columns: repeat(
        auto-fit,
        minmax(min(100%, 220px), 1fr)
    );
    gap: 15px;
    margin-top: 20px;
}

.sync-card {
    padding: 20px;
    border-radius: 12px;
    border: 1px solid #ddd;
    text-align: left;
    overflow-wrap: anywhere;
}

.sync-before {
    background: #fff3e0;
    border-left: 5px solid #fb8c00;
}

.sync-after {
    background: #e8f5e9;
    border-left: 5px solid #43a047;
}

.sync-card h3 {
    margin-top: 0;
}

.sync-card p {
    font-size: 17px;
    margin: 12px 0;
}

.sync-difference {
    background: #e3f2fd;
    border: 1px solid #90caf9;
    padding: 15px;
    margin-top: 15px;
    border-radius: 10px;
    font-weight: bold;
}

.audit-card {
    background: #f8f9ff;
    border: 1px solid #c5cae9;
    border-left: 5px solid #5c6bc0;
    border-radius: 12px;
    padding: 20px;
    margin: 15px 0;
    text-align: left;
    overflow-wrap: anywhere;
}

.audit-card p {
    font-size: 17px;
    margin: 10px 0;
}

.audit-created {
    color: #237a35;
    font-weight: bold;
}

.audit-altered {
    color: #b45309;
    font-weight: bold;
}

.event-alert {
    background: #ffebee;
    border: 1px solid #e53935;
    border-left: 5px solid #c62828;
    border-radius: 10px;
    padding: 15px;
    margin-top: 15px;
    color: #b71c1c;
}

.event-alert h3 {
    margin-top: 0;
}

.event-log-section {
    margin: 25px auto;
    max-width: 700px;
}

.event-log-card {
    background: #fff8e1;
    border: 1px solid #ffcc80;
    border-radius: 10px;
    padding: 15px;
    margin-top: 12px;
    overflow-wrap: anywhere;
}

.event-log-card p {
    margin: 8px 0;
}

.event-log-btn {
    padding: 10px 18px;
    border: none;
    border-radius: 8px;
    background: #3949ab;
    color: white;
    cursor: pointer;
    margin-top: 10px;
}

.event-log-btn:hover {
    background: #283593;
}
`;

document.head.appendChild(style);


// --------------------------------
// HELPER FUNCTIONS
// --------------------------------

function addText(parent, tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    parent.appendChild(element);
    return element;
}

function formatBalance(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(value);
}


// --------------------------------
// EVENT ALERT SYSTEM
// --------------------------------

function getEventAlerts() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(ALERT_STORAGE_KEY) || "[]"
        );

        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.error("Cannot read event alerts:", error);
        return [];
    }
}

function saveEventAlert(type, severity, message) {
    const alert = {
        id: `ALERT-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}`,
        type,
        severity,
        message,
        timestamp: new Date().toISOString()
    };

    try {
        const events = getEventAlerts();

        events.push(alert);

        localStorage.setItem(
            ALERT_STORAGE_KEY,
            JSON.stringify(events)
        );
    } catch (error) {
        console.error("Cannot save event alert:", error);
    }

    return alert;
}

function displayAlert(parent, alert) {
    const alertBox = document.createElement("div");
    alertBox.className = "event-alert";

    addText(
        alertBox,
        "h3",
        alert.type === "SYNC_FAILURE"
            ? "Sync Failure Alert"
            : "Event Alert"
    );

    addText(alertBox, "p", alert.message);

    addText(
        alertBox,
        "p",
        `Time: ${new Date(
            alert.timestamp
        ).toLocaleString("en-IN")}`
    );

    parent.appendChild(alertBox);
}


// --------------------------------
// --------------------------------
// DYNAMIC TALLY LEDGER SELECTION
// --------------------------------

const controls = document.createElement("div");
controls.className = "sync-controls";

const label = document.createElement("label");
label.htmlFor = "ledgerSelect";
label.textContent = "Select Ledger";

const ledgerSelect = document.createElement("select");
ledgerSelect.id = "ledgerSelect";
ledgerSelect.disabled = true;

const defaultOption = document.createElement("option");
defaultOption.value = "";
defaultOption.textContent = "Loading Tally ledgers...";
ledgerSelect.appendChild(defaultOption);

const balanceLabel = document.createElement("label");
balanceLabel.htmlFor = "syncBalance";
balanceLabel.textContent = "Selected Ledger Balance";

const balanceInput = document.createElement("input");
balanceInput.type = "number";
balanceInput.id = "syncBalance";
balanceInput.step = "0.01";
balanceInput.readOnly = false;
balanceInput.placeholder = "Select a ledger";

const ledgerStatus = document.createElement("p");
ledgerStatus.setAttribute("role", "status");

controls.append(
    label,
    ledgerSelect,
    balanceLabel,
    balanceInput,
    ledgerStatus
);

let tallyLedgers = [];

async function loadTallyLedgers() {
    try {
        const response = await fetch(API + "/ledgers");

        if (!response.ok) {
            throw new Error("Unable to load Tally ledgers");
        }

        const xmlText = await response.text();

        const xml = new DOMParser().parseFromString(
            xmlText,
            "application/xml"
        );

        if (xml.querySelector("parsererror")) {
            throw new Error("Invalid XML received from Tally");
        }

        if (xml.querySelector("STATUS")?.textContent.trim() === "0") {
            throw new Error("Tally returned an error");
        }

        const ledgers = Array.from(
            xml.querySelectorAll("COLLECTION > LEDGER")
        );

        tallyLedgers = ledgers.map(element => {
            const name = element.getAttribute("NAME");

            const balanceText =
                element.querySelector("CLOSINGBALANCE")
                    ?.textContent.trim() || "";

            const balance = Number(balanceText);

            return {
                name,
                balance: balanceText !== "" &&
                    Number.isFinite(balance)
                    ? balance
                    : null
            };
        }).filter(ledger => ledger.name);

        ledgerSelect.replaceChildren();

        const option = document.createElement("option");
        option.value = "";
        option.textContent = "Choose a Ledger";
        ledgerSelect.appendChild(option);

        tallyLedgers.forEach((ledger, index) => {
            const option = document.createElement("option");
            option.value = String(index);
            option.textContent = ledger.name;
            ledgerSelect.appendChild(option);
        });

        ledgerSelect.disabled = tallyLedgers.length === 0;

        ledgerStatus.textContent =
            `${tallyLedgers.length} ledgers loaded from Tally`;

    } catch (error) {
        ledgerStatus.textContent =
            `Error: ${error.message}`;

        ledgerSelect.disabled = true;
    }
}

ledgerSelect.addEventListener("change", () => {
    const index = ledgerSelect.value;

    if (index === "") {
        balanceInput.value = "";
        ledgerStatus.textContent = "Select a ledger";
        return;
    }

    const ledger = tallyLedgers[Number(index)];

    balanceInput.value =
        ledger.balance === null ? "" : String(ledger.balance);

    ledgerStatus.textContent =
        ledger.balance === null
            ? `${ledger.name}: Balance unavailable`
            : `${ledger.name}: ${formatBalance(ledger.balance)}`;
});

loadTallyLedgers();

// --------------------------------
// OUTPUT CONTAINER
// --------------------------------

const syncOutput = document.createElement("div");
syncOutput.id = "syncOutput";
syncOutput.className = "sync-output";

syncSection.append(controls, syncOutput);

let lastChanges = {
    new: [],
    unchanged: [],
    altered: []
};

let syncCompleted = false;


// --------------------------------
// ERROR HANDLING
// --------------------------------

function showError(error, source = "SYNC") {
    syncOutput.replaceChildren();

    addText(
        syncOutput,
        "p",
        `Error: ${error.message}`
    );

    if (source === "SYNC") {
        const alert = saveEventAlert(
            "SYNC_FAILURE",
            "error",
            error.message
        );

        displayAlert(syncOutput, alert);
    }
}


// --------------------------------
// BACKEND API
// --------------------------------

async function requestAPI(endpoint, options = {}) {
    const response = await fetch(API + endpoint, options);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || "Backend request failed"
        );
    }

    return data;
}


// --------------------------------
// BUTTON 1: SYNC RECORDS
// --------------------------------

syncBtn.addEventListener("click", async () => {
    const rawBalance = balanceInput.value.trim();
    const balance = Number(rawBalance);

    if (
        rawBalance === "" ||
        !Number.isFinite(balance) ||
        balance < 0
    ) {
        syncOutput.textContent =
            "Please enter a valid balance.";

        return;
    }

    const selectedIndex = ledgerSelect.value;

if (selectedIndex === "") {
    syncOutput.textContent = "Please select a ledger first.";
    return;
}

const selectedLedger = tallyLedgers[Number(selectedIndex)];

if (
    !selectedLedger ||
    selectedLedger.balance === null
) {
    syncOutput.textContent =
        "Selected ledger balance is unavailable.";
    return;
}

const records = [
    {
        id: `Ledger:${selectedLedger.name}`,
        name: selectedLedger.name,
        balance: balance
    }
];

    syncBtn.disabled = true;
    syncOutput.textContent = "Syncing records...";

   try {
    const result = await requestAPI("/sync", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            type: "Ledger",
            records
        })
    });
        lastChanges = result.changes;
        syncCompleted = true;

        syncOutput.replaceChildren();

        const summary = document.createElement("div");
        summary.className = "sync-summary";

        addText(
            summary,
            "h3",
            "Sync Completed Successfully"
        );

        addText(
            summary,
            "p",
            `New: ${lastChanges.new.length} | ` +
            `Unchanged: ${lastChanges.unchanged.length} | ` +
            `Altered: ${lastChanges.altered.length}`
        );

        addText(
            summary,
            "p",
            "Source: Node.js Sync Backend"
        );

        syncOutput.appendChild(summary);

    } catch (error) {
        showError(error, "SYNC");

    } finally {
        syncBtn.disabled = false;
    }
});


// --------------------------------
// BUTTON 2: VIEW SYNC DIFF
// --------------------------------

syncDiffBtn.addEventListener("click", () => {
    syncOutput.replaceChildren();

    if (!syncCompleted) {
        addText(
            syncOutput,
            "p",
            "Please run Sync Records first."
        );

        return;
    }

    const changes = lastChanges.altered;

    if (changes.length === 0) {
        addText(
            syncOutput,
            "p",
            "No altered records found in the latest sync."
        );

        return;
    }

    addText(
        syncOutput,
        "h2",
        "Sync Diff Results"
    );

    for (const change of changes) {
        addText(
            syncOutput,
            "p",
            `Record ID: ${change.id}`
        );

        addText(
            syncOutput,
            "h3",
            change.after.name
        );

        const cards = document.createElement("div");
        cards.className = "sync-cards";

        const beforeCard = document.createElement("div");
        beforeCard.className = "sync-card sync-before";

        addText(
            beforeCard,
            "h3",
            "Before Sync"
        );

        addText(
            beforeCard,
            "p",
            `Ledger: ${change.before.name}`
        );

        addText(
            beforeCard,
            "p",
            `Balance: ${formatBalance(
                change.before.balance
            )}`
        );

        const afterCard = document.createElement("div");
        afterCard.className = "sync-card sync-after";

        addText(
            afterCard,
            "h3",
            "After Sync"
        );

        addText(
            afterCard,
            "p",
            `Ledger: ${change.after.name}`
        );

        addText(
            afterCard,
            "p",
            `Balance: ${formatBalance(
                change.after.balance
            )}`
        );

        cards.append(beforeCard, afterCard);
        syncOutput.appendChild(cards);

        const difference =
            change.after.balance -
            change.before.balance;

        const differenceBox = document.createElement("div");
        differenceBox.className = "sync-difference";

        addText(
            differenceBox,
            "p",
            `Balance Difference: ${formatBalance(
                Math.abs(difference)
            )}`
        );

        addText(
            differenceBox,
            "p",
            difference > 0
                ? "Status: Balance Increased"
                : difference < 0
                    ? "Status: Balance Decreased"
                    : "Status: Record Updated"
        );

        syncOutput.appendChild(differenceBox);
    }
});


// --------------------------------
// BUTTON 3: VIEW AUDIT LOGS
// --------------------------------

auditBtn.addEventListener("click", async () => {
    syncOutput.textContent = "Loading audit history...";

    try {
        const logs = await requestAPI("/audit");

        syncOutput.replaceChildren();

        addText(
            syncOutput,
            "h2",
            "Sync Audit History"
        );

        addText(
            syncOutput,
            "p",
            `Total Audit Logs: ${logs.length}`
        );

        if (logs.length === 0) {
            addText(
                syncOutput,
                "p",
                "No audit logs found. Run Sync Records first."
            );

            return;
        }

        const recentLogs = logs.slice(-20).reverse();

        for (const log of recentLogs) {
            const card = document.createElement("div");
            card.className = "audit-card";

            const action = addText(
                card,
                "h3",
                log.action === "CREATED"
                    ? "Record Created"
                    : "Record Altered"
            );

            action.className =
                log.action === "CREATED"
                    ? "audit-created"
                    : "audit-altered";

            addText(
                card,
                "p",
                `Record ID: ${log.id}`
            );

            addText(
                card,
                "p",
                `Record Type: ${log.type}`
            );

            addText(
                card,
                "p",
                `Ledger: ${log.after.name}`
            );

            if (log.before) {
                addText(
                    card,
                    "p",
                    `Before Balance: ${formatBalance(
                        log.before.balance
                    )}`
                );
            }

            addText(
                card,
                "p",
                `After Balance: ${formatBalance(
                    log.after.balance
                )}`
            );

            addText(
                card,
                "p",
                `Date & Time: ${new Date(
                    log.timestamp
                ).toLocaleString("en-IN")}`
            );

            syncOutput.appendChild(card);
        }

    } catch (error) {
        showError(error, "AUDIT");
    }
});


// --------------------------------
// BUTTON 4: VIEW EVENT ALERTS
// --------------------------------

const eventLogSection = document.createElement("div");
eventLogSection.className = "event-log-section";

const eventLogBtn = document.createElement("button");
eventLogBtn.type = "button";
eventLogBtn.className = "event-log-btn";
eventLogBtn.textContent = "View Event Alerts";

const eventLogOutput = document.createElement("div");
eventLogOutput.id = "eventLogOutput";

eventLogSection.append(
    eventLogBtn,
    eventLogOutput
);

syncSection.appendChild(eventLogSection);

eventLogBtn.addEventListener("click", () => {
    eventLogOutput.replaceChildren();

    const alerts = getEventAlerts();

    addText(
        eventLogOutput,
        "h2",
        "Event Alert History"
    );

    addText(
        eventLogOutput,
        "p",
        `Total Alerts: ${alerts.length}`
    );

    if (alerts.length === 0) {
        addText(
            eventLogOutput,
            "p",
            "No event alerts found."
        );

        return;
    }

    const recentAlerts = alerts.slice(-20).reverse();

    for (const alert of recentAlerts) {
        const card = document.createElement("div");
        card.className = "event-log-card";

        addText(
            card,
            "h3",
            alert.type
        );

        addText(
            card,
            "p",
            `Severity: ${alert.severity}`
        );

        addText(
            card,
            "p",
            `Message: ${alert.message}`
        );

        addText(
            card,
            "p",
            `Time: ${new Date(
                alert.timestamp
            ).toLocaleString("en-IN")}`
        );

        eventLogOutput.appendChild(card);
    }
});