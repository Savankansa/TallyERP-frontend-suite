function validateSalesInvoice(
    partyLedger,
    salesLedger,
    stockItem,
    quantity,
    rate,
    amount
) {
    if (!partyLedger || !partyLedger.name) {
        console.log("Party ledger not found");
        return false;
    }

    if (!salesLedger || !salesLedger.name) {
        console.log("Sales ledger not found");
        return false;
    }

    if (!stockItem || !stockItem.name) {
        console.log("Stock item not found");
        return false;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
        console.log("Invalid quantity");
        return false;
    }

    if (!Number.isFinite(rate) || rate < 0) {
        console.log("Invalid rate");
        return false;
    }

    if (
        !Number.isFinite(amount) ||
        Math.abs(amount - quantity * rate) > 0.01
    ) {
        console.log("Invalid invoice amount");
        return false;
    }

    console.log("Sales invoice validation successful");
    return true;
}

export default validateSalesInvoice;