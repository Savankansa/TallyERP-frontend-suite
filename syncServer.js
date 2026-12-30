import { createServer } from "node:http";
import IncrementalSyncEngine from "./incrementalSyncEngine.js";
import SyncStateStore from "./syncStateStore.js";
import SyncAuditLogger from "./syncAuditLogger.js";

const engine = new IncrementalSyncEngine(
    new SyncStateStore("syncDashboardBackendState.json")
);

const logger = new SyncAuditLogger(
    "syncDashboardBackendAudit.json"
);

function sendJSON(res, status, data) {
    res.writeHead(status, {
        "Content-Type": "application/json"
    });
    res.end(JSON.stringify(data));
}

const server = createServer(async (req, res) => {
    const origin = req.headers.origin;

    // Allow only local development dashboard origins.
    if (
        origin &&
        /^http:\/\/(localhost|127\.0\.0\.1):55\d{2}$/.test(origin)
    ) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    }

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
    }
            // Fetch real ledgers from Tally (read-only)
    if (req.method === "GET" && req.url === "/ledgers") {
        const xmlRequest = `
<ENVELOPE>
    <HEADER>
        <VERSION>1</VERSION>
        <TALLYREQUEST>Export</TALLYREQUEST>
        <TYPE>Collection</TYPE>
        <ID>DashboardLedgers</ID>
    </HEADER>
    <BODY>
        <DESC>
            <STATICVARIABLES>
                <SVCURRENTCOMPANY>Trainee_Sandbox_FY26</SVCURRENTCOMPANY>
                <SVEXPORTFORMAT>$$SysName:XML</SVEXPORTFORMAT>
            </STATICVARIABLES>
            <TDL>
                <TDLMESSAGE>
                    <COLLECTION NAME="DashboardLedgers">
                        <TYPE>Ledger</TYPE>
                        <FETCH>Name, ClosingBalance</FETCH>
                    </COLLECTION>
                </TDLMESSAGE>
            </TDL>
        </DESC>
    </BODY>
</ENVELOPE>`;

        try {
            const tallyResponse = await fetch(
                "http://127.0.0.1:9000",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "text/xml; charset=utf-8"
                    },
                    body: xmlRequest,
                    signal: AbortSignal.timeout(15000)
                }
            );

            const xml = await tallyResponse.text();

            if (
                !tallyResponse.ok ||
                /<STATUS>\s*0\s*<\/STATUS>/i.test(xml) ||
                /<LINEERROR\b/i.test(xml)
            ) {
                throw new Error("Tally ledger export failed");
            }

            res.writeHead(200, {
                "Content-Type": "application/xml; charset=utf-8"
            });

            res.end(xml);

        } catch (error) {
            sendJSON(res, 502, {
                error: error.message
            });
        }

        return;
    }
    if (req.method === "GET" && req.url === "/health") {
        sendJSON(res, 200, { status: "running" });
        return;
    }

    if (req.method === "GET" && req.url === "/audit") {
        sendJSON(res, 200, logger.getLogs());
        return;
    }

    if (req.method === "POST" && req.url === "/sync") {
        try {
            let body = "";

            for await (const chunk of req) {
                body += chunk;

                if (body.length > 1000000) {
                    sendJSON(res, 413, {
                        error: "Request too large"
                    });
                    return;
                }
            }

            const { type, records } = JSON.parse(body);

            if (
                !["Ledger", "StockItem", "Voucher"].includes(type) ||
                !Array.isArray(records) ||
                records.some(
                    record =>
                        !record ||
                        typeof record !== "object" ||
                        Array.isArray(record) ||
                        record.id === undefined ||
                        record.id === null
                )
            ) {
                sendJSON(res, 400, {
                    error: "Invalid sync records"
                });
                return;
            }

            const changes = engine.sync(type, records);
            const logs = logger.logChanges(type, changes);

            sendJSON(res, 200, {
                changes,
                auditLogs: logs
            });
        } catch (error) {
            sendJSON(res, 400, {
                error: error.message
            });
        }

        return;
    }

    sendJSON(res, 404, {
        error: "Route not found"
    });
});

server.listen(3001, "127.0.0.1", () => {
    console.log("Sync Backend running on http://127.0.0.1:3001");
});