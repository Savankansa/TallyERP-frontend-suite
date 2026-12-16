import "./parserTests.js";
import Backpack from "./Backpack.js";
import Ledger from "./Ledger.js";
import parseLedger from "./ledgerParser.js";
import parseVoucher from "./voucherParser.js";
import parseStockItem from "./stockItemParser.js";
import "./failureTests.js";
import "./queueTests.js";
import "./inventoryTests.js";
import "./salesInvoiceTests.js";
import "./paymentReceiptTests.js";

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

const message = document.getElementById("message");
const content = document.getElementById("content");
const successBtn = document.getElementById("successBtn");
const errorBtn = document.getElementById("errorBtn");
const ledgerBtn = document.getElementById("ledgerBtn");
const stockBtn = document.getElementById("stockBtn");
const createStockBtn = document.getElementById("createStockBtn");
const invoiceBtn = document.getElementById("invoiceBtn");
const paymentBtn = document.getElementById("paymentBtn");

if (ledgerBtn) {
    ledgerBtn.addEventListener("click", () => {
        message.innerHTML = "Ledgers loaded successfully";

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
                    .forEach((item) => {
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

 if (stockBtn) {
    stockBtn.addEventListener("click", () => {
        message.innerHTML = "Stock Items loaded successfully";

        const stockItems = [
            { name: "Keyboard", group: "Hardware" },
            { name: "Mouse", group: "Hardware" },
            { name: "Monitor", group: "Electronics" }
        ];

        content.innerHTML = `
    <h3>Stock Item List</h3>

    <ul id="stockList">
        ${stockItems
            .map(
                item =>
                    `<li>${item.name} - ${item.group}</li>`
            )
            .join("")}
    </ul>
`;
    });
}
if (createStockBtn) {
    createStockBtn.addEventListener("click", () => {

        content.innerHTML = `
            <h3>Create Stock Item</h3>

            <input id="itemName" placeholder="Item Name"><br><br>

            <input id="itemGroup" placeholder="Stock Group"><br><br>

            <button id="saveStockItem">
                Save Stock Item
            </button>

            <div id="stockFeedback"></div>
        `;

        document
            .getElementById("saveStockItem")
            .addEventListener("click", () => {

                const itemName =
                    document.getElementById("itemName").value.trim();

                const itemGroup =
                    document.getElementById("itemGroup").value.trim();

                const feedback =
                    document.getElementById("stockFeedback");

                if (!itemName || !itemGroup) {
                    feedback.innerHTML =
                        "Error: All fields are required";
                    return;
                }

                feedback.innerHTML =
                    "Success: Stock Item created successfully";

                message.innerHTML =
                    "Stock Item created successfully";
            });
    });
}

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

            <h3>Total: ₹<span id="invoiceTotal">0</span></h3>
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
                (qty1 * rate1) +
                (qty2 * rate2);

            document.getElementById("invoiceTotal")
                .textContent = total;
        };

        document.getElementById("qty1")
            .addEventListener("input", calculateTotal);

        document.getElementById("rate1")
            .addEventListener("input", calculateTotal);

        document.getElementById("qty2")
            .addEventListener("input", calculateTotal);

        document.getElementById("rate2")
            .addEventListener("input", calculateTotal);

        calculateTotal();
    });
}

if (paymentBtn) {
    paymentBtn.addEventListener("click", () => {

        content.innerHTML = `
            <h3>Payment / Receipt Entry</h3>

            <input id="partyName"
                   placeholder="Party Name">

            <br><br>

            <input id="amount"
                   type="number"
                   placeholder="Amount">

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

        document
            .getElementById("savePayment")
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
                    feedback.innerHTML =
                        "Error: Enter party and amount";
                    return;
                }

                feedback.innerHTML =
                    "Success: Payment recorded";

                message.innerHTML =
                    "Payment recorded successfully";

                document
                    .getElementById("transactionList")
                    .innerHTML +=
                    `<li>${party} - ₹${amount}</li>`;
            });
    });
}

if (successBtn) {
    successBtn.addEventListener("click", () => {
        message.innerHTML = "Success: Operation completed";
    });
}

if (errorBtn) {
    errorBtn.addEventListener("click", () => {
        message.innerHTML = "Error: Operation failed";
    });
}