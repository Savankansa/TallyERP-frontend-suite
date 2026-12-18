import SyncStateStore from "./syncStateStore.js";

const store = new SyncStateStore("syncStateTest.json");

store.saveRecord("Ledger", "L001", {
  name: "ABC Traders",
  balance: 5000
});

const record = store.getRecord("Ledger", "L001");

console.log("=== Sync State Test ===");
console.log("Record found:", record !== null);
console.log("Hash generated:", Boolean(record?.hash));
console.log("Sync timestamp:", record?.last_synced_at);