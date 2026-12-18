const http = require("node:http");

const PORT = 3000;
const TALLY_URL = "http://127.0.0.1:9000";

const xmlRequest = `
<ENVELOPE>
    <HEADER>
        <VERSION>1</VERSION>
        <TALLYREQUEST>Export</TALLYREQUEST>
        <TYPE>Data</TYPE>
        <ID>Day Book</ID>
    </HEADER>
    <BODY>
        <DESC>
            <STATICVARIABLES>
                <SVEXPORTFORMAT>$$SysName:XML</SVEXPORTFORMAT>
                <SVCURRENTCOMPANY>Trainee_Sandbox_FY26</SVCURRENTCOMPANY>
            </STATICVARIABLES>
        </DESC>
    </BODY>
</ENVELOPE>`;

const allowedOrigins = [
    "http://127.0.0.1:5500",
    "http://localhost:5500"
];

const server = http.createServer(async (req, res) => {
    const origin = req.headers.origin;

    if (allowedOrigins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
    }

    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "GET" || 
        req.url !== "/api/tally/vouchers") {
        res.writeHead(404);
        res.end("Not Found");
        return;
    }

    try {
        const response = await fetch(TALLY_URL, {
            method: "POST",
            headers: {
                "Content-Type": "text/xml; charset=utf-8"
            },
            body: xmlRequest,
            signal: AbortSignal.timeout(15000)
        });

        const rawXml = await response.text();

const xml = rawXml
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
    .replace(/&#(x[0-9a-f]+|[0-9]+);/gi, (match, value) => {
        const code = value.toLowerCase().startsWith("x")
            ? parseInt(value.slice(1), 16)
            : parseInt(value, 10);

        const valid =
            code === 9 ||
            code === 10 ||
            code === 13 ||
            (code >= 32 && code <= 0xD7FF) ||
            (code >= 0xE000 && code <= 0xFFFD) ||
            (code >= 0x10000 && code <= 0x10FFFF);

        return valid ? match : "";
    });

        if (!response.ok) {
            throw new Error(
                `Tally HTTP error: ${response.status}`
            );
        }

        if (
            /<STATUS>\s*0\s*<\/STATUS>/i.test(xml) ||
            /<LINEERROR\b/i.test(xml)
        ) {
            throw new Error("Tally returned an XML error");
        }

        res.writeHead(200, {
            "Content-Type": "application/xml; charset=utf-8"
        });

        res.end(xml);

    } catch (error) {
        console.error("Tally connection error:", error.message);

        res.writeHead(502, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            error: "Unable to retrieve Tally records"
        }));
    }
});

server.listen(PORT, "127.0.0.1", () => {
    console.log(
        `Tally backend running at http://localhost:${PORT}`
    );
});