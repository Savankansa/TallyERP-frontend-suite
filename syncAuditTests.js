import SyncAuditLogger from "./syncAuditLogger.js";

const logger = new SyncAuditLogger("syncAuditTest.json");

const changes = {
  new: [
    { id: "L003", name: "New Traders", balance: 1000 }
  ],
  unchanged: [],
  altered: [
    {
      id: "L001",
      before: { id: "L001", balance: 5000 },
      after: { id: "L001", balance: 7000 }
    }
  ]
};

const logs = logger.logChanges("Ledger", changes);

console.log("=== Audit Log Test ===");
console.log("Total logs:", logs.length);
console.log("Actions:", logs.map(log => log.action));
console.log("Altered before:", logs.find(log => log.action === "ALTERED")?.before);
console.log("Altered after:", logs.find(log => log.action === "ALTERED")?.after);
