// Tally ERP Frontend Suite
// Issue 19: Low-Stock Alert Integration

import "./parserTests.js";
import Backpack from "./Backpack.js";
import Ledger from "./Ledger.js";
import parseLedger from "./ledgerParser.js";
import parseVoucher from "./voucherParser.js";
import parseStockItem from "./stockItemParser.js";
import StockItem from "./StockItem.js";

import "./failureTests.js";
import "./queueTests.js";
import "./inventoryTests.js";
import "./salesInvoiceTests.js";
import "./paymentReceiptTests.js";


// --------------------------------
// EXISTING DATA
// --------------------------------

const everydayPack = new Backpack(
    "everyday backpack",
    30,
    "gray",
    15,
    26,
    26,
    false
);

console.log("everyday backpack object:", everydayPack);

const cashLedger = new Ledger(
    "Cash",
    "Current Assets",
    1000,
    2500
);

console.log("Ledger Object:", cashLedger);

const ledgerXml = `
<LEDGER NAME="Cash">
    <PARENT>Current Assets</PARENT>
    <OPENINGBALANCE>1000</OPENINGBALANCE>
    <CLOSINGBALANCE>2500</CLOSINGBALANCE>
</LEDGER>
`;

const parsedLedger = parseLedger(ledgerXml);
console.log("Parsed Ledger:", parsedLedger);

const voucherXml = `
<VOUCHER>
    <DATE>20261210</DATE>
    <VOUCHERTYPE>Sales</VOUCHERTYPE>
    <PARTYLEDGER>ABC Traders</PARTYLEDGER>
    <SALESLEDGER>Sales Account</SALESLEDGER>
    <STOCKITEMNAME>Keyboard</STOCKITEMNAME>
    <BILLEDQTY>10 PCS</BILLEDQTY>
    <RATE>500</RATE>
    <AMOUNT>5000</AMOUNT>
</VOUCHER>
`;

const parsedVoucher = parseVoucher(voucherXml);
console.log("Parsed Voucher:", parsedVoucher);

const stockXml = `
<STOCKITEM NAME="Keyboard">
    <UNIT>Nos</UNIT>
    <STOCKGROUP>Hardware</STOCKGROUP>
    <CLOSINGBALANCE>100</CLOSINGBALANCE>
    <RATE>500</RATE>
</STOCKITEM>
`;

const parsedStockItem = parseStockItem(stockXml);
console.log("Parsed Stock Item:", parsedStockItem);


// --------------------------------
// HTML ELEMENTS
// --------------------------------

const message = document.getElementById("message");
const content = document.getElementById("content");

const successBtn = document.getElementById("successBtn");
const errorBtn = document.getElementById("errorBtn");

const ledgerBtn = document.getElementById("ledgerBtn");
const stockBtn = document.getElementById("stockBtn");
const createStockBtn =
    document.getElementById("createStockBtn");

const invoiceBtn = document.getElementById("invoiceBtn");
const paymentBtn = document.getElementById("paymentBtn");


// --------------------------------
// ISSUE 19: STOCK ALERT SETTINGS
// --------------------------------

const ALERT_STORAGE_KEY = "eventAlerts";
const THRESHOLD_KEY = "lowStockThreshold";

function readThreshold() {
    try {
        const saved = localStorage.getItem(THRESHOLD_KEY);

        if (saved === null) {
            return 10;
        }

        const value = Number(saved);

        return Number.isFinite(value) && value >= 0
            ? value
            : 10;

    } catch (error) {
        console.error(error);
        return 10;
    }
}

let lowStockThreshold = readThreshold();


// --------------------------------
// STOCK ITEMS
// --------------------------------

// Keyboard quantity comes from the existing XML.
// Other items have no known quantity yet.

const stockItems = [
    new StockItem(
        "Keyboard",
        "Nos",
        "Hardware",
        100,
        500
    ),
    new StockItem(
        "Mouse",
        "Nos",
        "Hardware",
        null,
        0
    ),
    new StockItem(
        "Monitor",
        "Nos",
        "Electronics",
        null,
        0
    )
];


// --------------------------------
// EVENT ALERT STORAGE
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

function saveLowStockAlert(alert) {
    const event = {
        ...alert,
        id: `ALERT-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}`
    };

    try {
        const events = getEventAlerts();

        events.push(event);

        localStorage.setItem(
            ALERT_STORAGE_KEY,
            JSON.stringify(events)
        );

    } catch (error) {
        console.error("Cannot save stock alert:", error);
    }

    return event;
}


// --------------------------------
// LOW-STOCK CHECK
// --------------------------------

function checkAllStockItems() {
    const alerts = [];

    for (const item of stockItems) {

        // Skip items whose stock is unknown.
        if (
            item.closingBalance === null ||
            item.closingBalance === undefined ||
            item.closingBalance === ""
        ) {
            continue;
        }

        const alert = item.checkLowStock(
            lowStockThreshold
        );

        if (alert) {
            alerts.push(saveLowStockAlert(alert));
        }
    }

    return alerts;
}


// --------------------------------
// LEDGER LIST
// --------------------------------

if (ledgerBtn) {
    ledgerBtn.addEventListener("click", () => {
        message.textContent =
            "Ledgers loaded successfully";

        const ledgers = [
            { name: "Cash", group: "Current Assets" },
            { name: "Bank", group: "Bank Accounts" },
            { name: "Sales", group: "Revenue" }
        ];

        content.innerHTML = `
            <h3>Ledger List</h3>

            <div style="text-align:center; margin-bottom:20px;">
                <input
                    type="text"
                    id="ledgerSearch"
                    placeholder="Search Ledger"
                >
            </div>

            <ul id="ledgerList">
                ${ledgers.map(
                    ledger =>
                        `<li>${ledger.name} - ${ledger.group}</li>`
                ).join("")}
            </ul>
        `;

        document.getElementById("ledgerSearch")
            .addEventListener("input", (e) => {
                const value = e.target.value.toLowerCase();

                document.querySelectorAll("#ledgerList li")
                    .forEach(item => {
                        item.style.display =
                            item.textContent
                                .toLowerCase()
                                .includes(value)
                                ? ""
                                : "none";
                    });
            });
    });
}


// --------------------------------
// VIEW STOCK ITEMS + ALERTS
// --------------------------------

if (stockBtn) {
    stockBtn.addEventListener("click", () => {

        message.textContent =
            "Stock Items loaded successfully";

        content.replaceChildren();

        const heading = document.createElement("h3");
        heading.textContent = "Stock Item List";

        const list = document.createElement("ul");

        for (const item of stockItems) {
            const li = document.createElement("li");

            const quantity =
                item.closingBalance === null ||
                item.closingBalance === undefined
                    ? "Not available"
                    : `${item.closingBalance} ${item.unit}`;

            li.textContent =
                `${item.name} - ${item.stockGroup} | ` +
                `Stock: ${quantity}`;

            list.appendChild(li);
        }

        content.append(heading, list);


        // -------------------------
        // THRESHOLD CONFIGURATION
        // -------------------------

        const settings = document.createElement("div");

        settings.style.cssText = `
            margin: 20px 0;
            padding: 18px;
            border: 1px solid #ddd;
            border-radius: 10px;
            background: #f8f9fa;
        `;

        const thresholdLabel =
            document.createElement("label");

        thresholdLabel.textContent =
            "Low-Stock Alert Threshold: ";

        thresholdLabel.htmlFor = "lowStockThreshold";

        const thresholdInput =
            document.createElement("input");

        thresholdInput.type = "number";
        thresholdInput.id = "lowStockThreshold";
        thresholdInput.min = "0";
        thresholdInput.step = "1";
        thresholdInput.value = lowStockThreshold;

        thresholdLabel.appendChild(thresholdInput);

        const checkBtn =
            document.createElement("button");

        checkBtn.type = "button";
        checkBtn.textContent = "Check Low Stock";

        checkBtn.style.cssText = `
            display: block;
            margin-top: 15px;
            padding: 10px 18px;
            background: #3949ab;
            color: white;
            border: none;
            border-radius: 8px;
            cursor: pointer;
        `;

        const alertOutput =
            document.createElement("div");

        alertOutput.id = "lowStockAlerts";
        alertOutput.setAttribute("aria-live", "polite");

        settings.append(
            thresholdLabel,
            checkBtn,
            alertOutput
        );

        content.appendChild(settings);


        // -------------------------
        // RUN LOW-STOCK CHECK
        // -------------------------

        checkBtn.addEventListener("click", () => {

            const rawValue = thresholdInput.value.trim();
            const threshold = Number(rawValue);

            alertOutput.replaceChildren();

            if (
                rawValue === "" ||
                !Number.isFinite(threshold) ||
                threshold < 0
            ) {
                alertOutput.textContent =
                    "Please enter a valid threshold.";

                return;
            }

            lowStockThreshold = threshold;

            try {
                localStorage.setItem(
                    THRESHOLD_KEY,
                    String(lowStockThreshold)
                );
            } catch (error) {
                console.error(error);
            }

            const alerts = checkAllStockItems();

            if (alerts.length === 0) {
                const success =
                    document.createElement("p");

                success.textContent =
                    "No low-stock alerts found.";

                success.style.color = "green";

                alertOutput.appendChild(success);

                return;
            }

            const title =
                document.createElement("h3");

            title.textContent =
                `Low-Stock Alerts (${alerts.length})`;

            alertOutput.appendChild(title);

            for (const alert of alerts) {

                const box =
                    document.createElement("div");

                box.style.cssText = `
                    background: #fff3e0;
                    color: #8a4500;
                    padding: 15px;
                    border: 1px solid #fb8c00;
                    border-left: 5px solid #ef6c00;
                    border-radius: 10px;
                    margin-top: 12px;
                `;

                const heading =
                    document.createElement("h4");

                heading.textContent =
                    "Low Stock Warning";

                const text =
                    document.createElement("p");

                text.textContent = alert.message;

                box.append(heading, text);
                alertOutput.appendChild(box);
            }

            const note =
                document.createElement("p");

            note.textContent =
                "Alerts saved to Event Alert History.";

            alertOutput.appendChild(note);
        });
    });
}


// --------------------------------
// CREATE STOCK ITEM
// --------------------------------

if (createStockBtn) {
    createStockBtn.addEventListener("click", () => {

        content.innerHTML = `
            <h3>Create Stock Item</h3>

            <input id="itemName" placeholder="Item Name">
            <br><br>

            <input id="itemGroup" placeholder="Stock Group">
            <br><br>

            <label for="itemStock">Closing Stock (optional)</label>
            <br>
            <input
                id="itemStock"
                type="number"
                min="0"
                placeholder="Closing Stock"
            >
            <br><br>

            <button id="saveStockItem">
                Save Stock Item
            </button>

            <div id="stockFeedback"></div>
        `;

        document.getElementById("saveStockItem")
            .addEventListener("click", () => {

                const itemName =
                    document.getElementById("itemName")
                        .value.trim();

                const itemGroup =
                    document.getElementById("itemGroup")
                        .value.trim();

                const rawStock =
                    document.getElementById("itemStock")
                        .value.trim();

                const feedback =
                    document.getElementById("stockFeedback");

                if (!itemName || !itemGroup) {
                    feedback.textContent =
                        "Error: All fields are required";

                    return;
                }

                if (
                    rawStock !== "" &&
                    (
                        !Number.isFinite(Number(rawStock)) ||
                        Number(rawStock) < 0
                    )
                ) {
                    feedback.textContent =
                        "Error: Enter valid closing stock";

                    return;
                }

                const newItem = new StockItem(
                    itemName,
                    "Nos",
                    itemGroup,
                    rawStock === ""
                        ? null
                        : Number(rawStock),
                    0
                );

                stockItems.push(newItem);

                feedback.textContent =
                    "Success: Stock Item created successfully";

                message.textContent =
                    "Stock Item created successfully";
            });
    });
}


// --------------------------------
// SALES INVOICE
// --------------------------------

if (invoiceBtn) {
    invoiceBtn.addEventListener("click", () => {

        content.innerHTML = `
            <h3>Create Sales Invoice</h3>

            <table>
                <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Rate</th>
                </tr>

                <tr>
                    <td>Keyboard</td>
                    <td>
                        <input type="number" id="qty1" value="0">
                    </td>
                    <td>
                        <input type="number" id="rate1" value="500">
                    </td>
                </tr>

                <tr>
                    <td>Mouse</td>
                    <td>
                        <input type="number" id="qty2" value="0">
                    </td>
                    <td>
                        <input type="number" id="rate2" value="300">
                    </td>
                </tr>
            </table>

            <h3>
                Total: ₹<span id="invoiceTotal">0</span>
            </h3>
        `;

        const calculateTotal = () => {

            const qty1 =
                Number(document.getElementById("qty1").value);

            const rate1 =
                Number(document.getElementById("rate1").value);

            const qty2 =
                Number(document.getElementById("qty2").value);

            const rate2 =
                Number(document.getElementById("rate2").value);

            const total =
                (qty1 * rate1) + (qty2 * rate2);

            document.getElementById("invoiceTotal")
                .textContent = total;
        };

        ["qty1", "rate1", "qty2", "rate2"]
            .forEach(id => {
                document.getElementById(id)
                    .addEventListener(
                        "input",
                        calculateTotal
                    );
            });

        calculateTotal();
    });
}


// --------------------------------
// PAYMENT / RECEIPT
// --------------------------------

if (paymentBtn) {
    paymentBtn.addEventListener("click", () => {

        content.innerHTML = `
            <h3>Payment / Receipt Entry</h3>

            <input
                id="partyName"
                placeholder="Party Name"
            >

            <br><br>

            <input
                id="amount"
                type="number"
                placeholder="Amount"
            >

            <br><br>

            <button id="savePayment">
                Save Transaction
            </button>

            <div id="paymentFeedback"></div>

            <h3>Recent Transactions</h3>

            <ul id="transactionList">
                <li>ABC Traders - ₹5000</li>
                <li>XYZ Stores - ₹2500</li>
                <li>Cash Receipt - ₹1200</li>
            </ul>
        `;

        document.getElementById("savePayment")
            .addEventListener("click", () => {

                const party =
                    document.getElementById("partyName")
                        .value.trim();

                const amount =
                    document.getElementById("amount")
                        .value.trim();

                const feedback =
                    document.getElementById("paymentFeedback");

                if (!party || !amount) {
                    feedback.textContent =
                        "Error: Enter party and amount";

                    return;
                }

                feedback.textContent =
                    "Success: Payment recorded";

                message.textContent =
                    "Payment recorded successfully";

                const li = document.createElement("li");

                li.textContent = `${party} - ₹${amount}`;

                document.getElementById("transactionList")
                    .appendChild(li);
            });
    });
}


// --------------------------------
// TESTING BUTTONS
// --------------------------------

if (successBtn) {
    successBtn.addEventListener("click", () => {
        message.textContent =
            "Success: Operation completed";
    });
}

if (errorBtn) {
    errorBtn.addEventListener("click", () => {
        message.textContent =
            "Error: Operation failed";
    });
}