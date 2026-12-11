function parseImportResponse(xmlString) {
    const createdMatch = xmlString.match(
        /<CREATED>(.*?)<\/CREATED>/
    );

    const errorsMatch = xmlString.match(
        /<ERRORS>(.*?)<\/ERRORS>/
    );

    const lineErrorMatch = xmlString.match(
        /<LINEERROR>(.*?)<\/LINEERROR>/
    );

    return {
        created: createdMatch
            ? Number(createdMatch[1])
            : 0,

        errors: errorsMatch
            ? Number(errorsMatch[1])
            : 0,

        lineError: lineErrorMatch
            ? lineErrorMatch[1]
            : ""
    };
}

export default parseImportResponse;