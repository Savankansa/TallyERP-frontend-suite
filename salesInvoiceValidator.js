function validateSalesInvoice(
    partyLedger,
    salesLedger,
    stockItem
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

    console.log("Sales invoice validation successful");

    return true;
}

export default validateSalesInvoice;