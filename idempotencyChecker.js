const processedRequests = new Set();

export function generateIdempotencyKey(record) {

    return [
        record.type || "",
        record.invoiceNumber || "",
        record.voucherNumber || "",
        record.partyName || "",
        record.amount || "",
        record.date || ""
    ].join("|");

}

export function isDuplicateRequest(requestId) {

    if (
        processedRequests.has(
            requestId
        )
    ) {
        return true;
    }

    processedRequests.add(
        requestId
    );

    return false;

}

export default isDuplicateRequest;