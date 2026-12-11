function logResponse(
    correlationId,
    responseXML
) {
    console.log(
        `[RESPONSE] ${correlationId}`
    );

    console.log(
        new Date().toISOString()
    );

    console.log(responseXML);
}

export default logResponse;