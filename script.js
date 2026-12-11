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

const message =
    document.getElementById("message");

const successBtn =
    document.getElementById("successBtn");

const errorBtn =
    document.getElementById("errorBtn");

if (successBtn) {
    successBtn.addEventListener(
        "click",
        () => {
            message.innerHTML =
                "Success: Operation completed";
        }
    );
}

if (errorBtn) {
    errorBtn.addEventListener(
        "click",
        () => {
            message.innerHTML =
                "Error: Operation failed";
        }
    );
}