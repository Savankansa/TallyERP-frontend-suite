// Issue 18: Real Backend Integration
// Previous dashboard features remain unchanged.

const syncBtn = document.getElementById("syncBtn");
const syncDiffBtn = document.getElementById("syncDiffBtn");
const auditBtn = document.getElementById("auditBtn");
const syncSection = document.querySelector(".sync-section");

const API = "http://127.0.0.1:3001";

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
`;

document.head.appendChild(style);

// Balance Input
const controls = document.createElement("div");
controls.className = "sync-controls";

const label = document.createElement("label");
label.htmlFor = "syncBalance";
label.textContent = "ABC Traders Balance";

const balanceInput = document.createElement("input");
balanceInput.type = "number";
balanceInput.id = "syncBalance";
balanceInput.min = "0";
balanceInput.step = "0.01";
balanceInput.value = "5000";

controls.append(label, balanceInput);

// Output Container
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

function showError(error) {
    syncOutput.replaceChildren();

    addText(
        syncOutput,
        "p",
        `Error: ${error.message}`
    );
}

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

    const records = [
        {
            id: "L001",
            name: "ABC Traders",
            balance
        },
        {
            id: "L002",
            name: "Cash",
            balance: 2500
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
        showError(error);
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

    addText(syncOutput, "h2", "Sync Diff Results");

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

        addText(beforeCard, "h3", "Before Sync");

        addText(
            beforeCard,
            "p",
            `Ledger: ${change.before.name}`
        );

        addText(
            beforeCard,
            "p",
            `Balance: ${formatBalance(change.before.balance)}`
        );

        const afterCard = document.createElement("div");
        afterCard.className = "sync-card sync-after";

        addText(afterCard, "h3", "After Sync");

        addText(
            afterCard,
            "p",
            `Ledger: ${change.after.name}`
        );

        addText(
            afterCard,
            "p",
            `Balance: ${formatBalance(change.after.balance)}`
        );

        cards.append(beforeCard, afterCard);
        syncOutput.appendChild(cards);

        const difference =
            change.after.balance - change.before.balance;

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
        showError(error);
    }
});