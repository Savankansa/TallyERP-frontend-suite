import handleTallyResponse from "./errorHandler.js";

console.log("=== Failure Tests ===");

const missingLedgerResponse = {
    created: 0,
    errors: 1,
    lineError: "Ledger does not exist"
};

console.log("Missing Ledger Test:");
handleTallyResponse(
    missingLedgerResponse
);

const invalidDateResponse = {
    created: 0,
    errors: 1,
    lineError: "Invalid voucher date"
};

console.log("Invalid Date Test:");
handleTallyResponse(
    invalidDateResponse
);

const malformedXMLResponse = {
    created: 0,
    errors: 1,
    lineError: "Malformed XML"
};

console.log("Malformed XML Test:");
handleTallyResponse(
    malformedXMLResponse
);

console.log(
    "All failure tests executed successfully."
);