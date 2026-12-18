import IncrementalSyncEngine from "./incrementalSyncEngine.js";
import SyncStateStore from "./syncStateStore.js";

const store = new SyncStateStore("incrementalSyncTest.json");
store.state = { records: {}, last_synced_at: null };

const engine = new IncrementalSyncEngine(store);

const first = engine.sync("Ledger", [
  { id: "L001", name: "ABC Traders", balance: 5000 },
  { id: "L002", name: "XYZ Traders", balance: 3000 }
]);

console.log("First sync:", {
  new: first.new.length,
  unchanged: first.unchanged.length,
  altered: first.altered.length
});

const second = engine.sync("Ledger", [
  { id: "L001", name: "ABC Traders", balance: 7000 },
  { id: "L002", name: "XYZ Traders", balance: 3000 },
  { id: "L003", name: "New Traders", balance: 1000 }
]);

console.log("Second sync:", {
  new: second.new.length,
  unchanged: second.unchanged.length,
  altered: second.altered.length
});

console.log("Altered diff:", second.altered);