const processedRequests =
    new Set();

function isDuplicateRequest(
    requestId
) {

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