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
    "http://localhost:5500",
    "http://127.0.0.1:5501",
    "http://localhost:5501"
];

async function saveStockItem(req, res) {
    try {
        let body = "";

        for await (const chunk of req) {
            body += chunk;

            if (body.length > 10000) {
                throw new Error("Request too large");
            }
        }

        const data = JSON.parse(body);

        const { default: createStockItemXML } =
            await import("./stockItemImport.js");

        const xml = createStockItemXML(
            data.name,
            data.unit,
            data.group,
            data.quantity,
            data.rate
        );

        const tallyResponse = await fetch(TALLY_URL, {
            method: "POST",
            headers: {
                "Content-Type": "text/xml; charset=utf-8"
            },
            body: xml,
            signal: AbortSignal.timeout(15000)
        });

        const result = await tallyResponse.text();

        const created = Number(
            result.match(/<CREATED>\s*(\d+)\s*<\/CREATED>/i)?.[1] || 0
        );

        const errors = Number(
            result.match(/<ERRORS>\s*(\d+)\s*<\/ERRORS>/i)?.[1] || 0
        );

        const lineError = result.match(
            /<LINEERROR[^>]*>([\s\S]*?)<\/LINEERROR>/i
        )?.[1];

        if (!tallyResponse.ok || errors > 0 || lineError || created !== 1) {
            res.writeHead(422, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify({
                success: false,
                error: lineError || "Tally did not confirm item creation"
            }));
            return;
        }

        res.writeHead(201, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            success: true,
            message: "Stock Item created in Tally",
            name: data.name
        }));

    } catch (error) {
        console.error("Stock import error:", error);

        res.writeHead(400, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            success: false,
            error: error.message
        }));
    }
}
// Export real Stock Items from Tally
async function getStockItems(req, res) {
    const xml = `
<ENVELOPE>
    <HEADER>
        <VERSION>1</VERSION>
        <TALLYREQUEST>Export</TALLYREQUEST>
        <TYPE>Collection</TYPE>
        <ID>CopilotStockDetails</ID>
    </HEADER>
    <BODY>
        <DESC>
            <STATICVARIABLES>
                <SVEXPORTFORMAT>$$SysName:XML</SVEXPORTFORMAT>
                <SVCURRENTCOMPANY>Trainee_Sandbox_FY26</SVCURRENTCOMPANY>
            </STATICVARIABLES>
            <TDL>
    <TDLMESSAGE>
<COLLECTION NAME="CopilotStockDetails">
            <TYPE>Stock Item</TYPE>
            <FETCH>NAME</FETCH>
            <FETCH>PARENT</FETCH>
            <FETCH>BASEUNITS</FETCH>
            <FETCH>CLOSINGBALANCE</FETCH>
        </COLLECTION>
    </TDLMESSAGE>
</TDL>
        </DESC>
    </BODY>
</ENVELOPE>`;

    try {
        const response = await fetch(TALLY_URL, {
            method: "POST",
            headers: {
                "Content-Type": "text/xml; charset=utf-8"
            },
            body: xml,
            signal: AbortSignal.timeout(15000)
        });

        const result = await response.text();

        if (!response.ok || /<STATUS>\s*0\s*<\/STATUS>/i.test(result) || /<LINEERROR\b/i.test(result)) {
            throw new Error("Tally stock export failed");
        }

        res.writeHead(200, {
            "Content-Type": "application/xml; charset=utf-8"
        });

        res.end(result);

    } catch (error) {
        console.error("Stock export error:", error.message);

        res.writeHead(502, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            success: false,
            error: error.message
        }));
    }
}
// Save Sales Invoice to Tally
// Save Payment or Receipt voucher to Tally
async function savePaymentReceipt(req, res) {
    try {
        let body = "";

        for await (const chunk of req) {
            body += chunk;

            if (body.length > 10000) {
                throw new Error("Request too large");
            }
        }

        const data = JSON.parse(body);

        const { default: createPaymentReceiptXML } =
            await import("./paymentReceiptImport.js");

        const xml = createPaymentReceiptXML(
            data.date,
            data.voucherType,
            data.partyLedger,
            data.cashBankLedger,
            data.amount
        );

        const tallyResponse = await fetch(TALLY_URL, {
            method: "POST",
            headers: {
                "Content-Type": "text/xml; charset=utf-8"
            },
            body: xml,
            signal: AbortSignal.timeout(15000)
        });

        const result = await tallyResponse.text();

        const created = Number(
            result.match(/<CREATED>\s*(\d+)\s*<\/CREATED>/i)?.[1] || 0
        );

        const errors = Number(
            result.match(/<ERRORS>\s*(\d+)\s*<\/ERRORS>/i)?.[1] || 0
        );

        const lineError = result.match(
            /<LINEERROR[^>]*>([\s\S]*?)<\/LINEERROR>/i
        )?.[1];

        if (
            !tallyResponse.ok ||
            errors > 0 ||
            lineError ||
            created !== 1
        ) {
            res.writeHead(422, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify({
                success: false,
                error: lineError ||
                    "Tally did not confirm voucher creation"
            }));
            return;
        }

        res.writeHead(201, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            success: true,
            message: `${data.voucherType} saved in Tally`
        }));

    } catch (error) {
        console.error("Payment/Receipt error:", error);

        res.writeHead(400, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            success: false,
            error: error.message
        }));
    }
}
async function saveSalesInvoice(req, res) {
    try {
        let body = "";

        for await (const chunk of req) {
            body += chunk;

            if (body.length > 20000) {
                throw new Error("Request too large");
            }
        }

        const data = JSON.parse(body);

        const { default: createVoucherXML } =
            await import("./voucherImport.js");

        const xml = createVoucherXML(
            data.date,
            "Sales",
            data.partyLedger,
            data.salesLedger,
            data.stockItem,
            data.quantity,
            data.rate,
            data.amount
        );

        const response = await fetch(TALLY_URL, {
            method: "POST",
            headers: {
                "Content-Type": "text/xml; charset=utf-8"
            },
            body: xml,
            signal: AbortSignal.timeout(15000)
        });

        const result = await response.text();

        const created = Number(
            result.match(/<CREATED>\s*(\d+)\s*<\/CREATED>/i)?.[1] || 0
        );

        const errors = Number(
            result.match(/<ERRORS>\s*(\d+)\s*<\/ERRORS>/i)?.[1] || 0
        );

        const lineError = result.match(
            /<LINEERROR[^>]*>([\s\S]*?)<\/LINEERROR>/i
        )?.[1];

        if (!response.ok || errors > 0 || lineError || created !== 1) {
            res.writeHead(422, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify({
                success: false,
                error: lineError || "Tally did not confirm invoice creation"
            }));
            return;
        }

        res.writeHead(201, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            success: true,
            message: "Sales Invoice created in Tally"
        }));

    } catch (error) {
        console.error("Sales invoice error:", error);

        res.writeHead(400, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            success: false,
            error: error.message
        }));
    }
}
const server = http.createServer(async (req, res) => {
    const origin = req.headers.origin;

    if (allowedOrigins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
    }

    res.setHeader("Cache-Control", "no-store");
    // Handle browser preflight requests
if (req.method === "OPTIONS") {
    res.writeHead(204, {
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
    });
    res.end();
    return;
}
// Save Sales Invoice to Tally
// Save Payment / Receipt to Tally
if (
    req.method === "POST" &&
    req.url === "/api/tally/payment-receipt"
) {
    await savePaymentReceipt(req, res);
    return;
}

if (
    req.method === "POST" &&
    req.url === "/api/tally/sales-invoices"
) {
    await saveSalesInvoice(req, res);
    return;
}

// Get real Stock Items from Tally
if (
    req.method === "GET" &&
    req.url === "/api/tally/stock-items"
) {
    await getStockItems(req, res);
    return;
}
// Save Stock Item to Tally
if (
    req.method === "POST" &&
    req.url === "/api/tally/stock-items"
) {
    await saveStockItem(req, res);
    return;
}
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