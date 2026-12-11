import parseLedger from "./ledgerParser.js";
import parseVoucher from "./voucherParser.js";
import parseStockItem from "./stockItemParser.js";

console.log("PARSER TEST FILE LOADED");

const ledgerXml = `
<LEDGER NAME="Cash">
    <PARENT>Current Assets</PARENT>
    <OPENINGBALANCE>1000</OPENINGBALANCE>
    <CLOSINGBALANCE>2500</CLOSINGBALANCE>
</LEDGER>
`;

const voucherXml = `
<VOUCHER>
    <DATE>20261210</DATE>
    <VOUCHERTYPE>Sales</VOUCHERTYPE>
    <AMOUNT>5000</AMOUNT>
</VOUCHER>
`;

const stockXml = `
<STOCKITEM NAME="Keyboard">
    <UNIT>Nos</UNIT>
    <STOCKGROUP>Hardware</STOCKGROUP>
    <CLOSINGBALANCE>100</CLOSINGBALANCE>
    <RATE>500</RATE>
</STOCKITEM>
`;

console.log("=== Parser Tests ===");

console.log("Ledger Test:");
console.log(parseLedger(ledgerXml));

console.log("Voucher Test:");
console.log(parseVoucher(voucherXml));

console.log("Stock Item Test:");
console.log(parseStockItem(stockXml));

console.log("All parser tests executed successfully.");