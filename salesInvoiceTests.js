import validateSalesInvoice from "./salesInvoiceValidator.js";

console.log("=== Sales Invoice Tests ===");

const partyLedger = {
    name: "ABC Traders"
};

const salesLedger = {
    name: "Sales Account"
};

const stockItem = {
    name: "Keyboard",
    closingBalance: 100
};

const result = validateSalesInvoice(
    partyLedger,
    salesLedger,
    stockItem
);

console.log("Validation Result:", result);