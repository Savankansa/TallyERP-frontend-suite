function logRequest(
    correlationId,
    requestXML
) {
    console.log(
        `[REQUEST] ${correlationId}`
    );

    console.log(
        new Date().toISOString()
    );

    console.log(requestXML);
}

export default logRequest;