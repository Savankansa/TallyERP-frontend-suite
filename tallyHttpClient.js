async function sendTallyXML(xml, url) {
    if (typeof xml !== "string" || !xml.trim()) {
        const error = new Error("Invalid XML request");
        error.code = "INVALID_XML";
        throw error;
    }

    if (!url) {
        const error = new Error("Tally URL is required");
        error.code = "MISSING_URL";
        throw error;
    }

    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "text/xml; charset=utf-8"
        },
        body: xml,
        signal: AbortSignal.timeout(10000)
    });

    const responseXML = await response.text();

    if (!response.ok) {
        const error = new Error(
            `Tally HTTP error: ${response.status}`
        );
        error.status = response.status;
        error.responseXML = responseXML;
        throw error;
    }

    const status = responseXML.match(
        /<STATUS>\s*([^<]*)\s*<\/STATUS>/i
    );

    const errors = responseXML.match(
        /<ERRORS>\s*(\d+)\s*<\/ERRORS>/i
    );

    const lineError = responseXML.match(
        /<LINEERROR[^>]*>([\s\S]*?)<\/LINEERROR>/i
    );

    if (
        status?.[1]?.trim() === "0" ||
        Number(errors?.[1] || 0) > 0 ||
        lineError
    ) {
        const error = new Error(
            lineError?.[1]?.trim() ||
            "Tally XML response indicates failure"
        );

        error.code = "TALLY_XML_ERROR";
        error.responseXML = responseXML;

        throw error;
    }

    return responseXML;
}

export default sendTallyXML;