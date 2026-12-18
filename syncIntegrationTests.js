import fs from "node:fs";
import SyncStateStore from "./syncStateStore.js";
import IncrementalSyncEngine from "./incrementalSyncEngine.js";
import SyncAuditLogger from "./syncAuditLogger.js";

const stateFile = "syncIntegrationState.json";
const auditFile = "syncIntegrationAudit.json";

for (const file of [stateFile, auditFile]) {
  if (fs.existsSync(file)) fs.unlinkSync(file);
}

const store = new SyncStateStore(stateFile);
const engine = new IncrementalSyncEngine(store);
const logger = new SyncAuditLogger(auditFile);

engine.sync("Ledger", [
  { id: "L001", name: "ABC Traders", balance: 5000 }
]);

const changes = engine.sync("Ledger", [
  { id: "L001", name: "ABC Traders", balance: 7000 },
  { id: "L002", name: "XYZ Traders", balance: 3000 }
]);

const logs = logger.logChanges("Ledger", changes);

console.log("=== Integration Test ===");
console.log("New:", changes.new.length);
console.log("Altered:", changes.altered.length);
console.log("Audit logs:", logs.length);
console.log(
  "Before/After:",
  changes.altered[0]?.before.balance,
  changes.altered[0]?.after.balance
);