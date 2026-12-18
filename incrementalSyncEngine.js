import SyncStateStore from "./syncStateStore.js";

class IncrementalSyncEngine {
  constructor(store = new SyncStateStore()) {
    this.store = store;
  }

  sync(type, records) {
    const changes = {
      new: [],
      unchanged: [],
      altered: []
    };

    for (const record of records) {
      const id = record.id;

      if (id === undefined || id === null) {
        throw new Error("Every record must have an id");
      }

      const previous = this.store.getRecord(type, id);
      const currentHash = this.store.generateHash(record);

      if (!previous) {
        changes.new.push(record);
        this.store.saveRecord(type, id, record);
      } else if (previous.hash === currentHash) {
        changes.unchanged.push(record);
      } else {
        changes.altered.push({
          id,
          before: previous.data,
          after: record
        });

        this.store.saveRecord(type, id, record);
      }
    }

    this.store.persist();
    return changes;
  }
}

export default IncrementalSyncEngine;