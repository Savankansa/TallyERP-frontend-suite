import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

class SyncStateStore {
  constructor(filePath = "syncState.json") {
    this.filePath = path.resolve(filePath);
    this.state = this.load();
  }

  load() {
    if (!fs.existsSync(this.filePath)) {
      return { records: {}, last_synced_at: null };
    }

    return JSON.parse(fs.readFileSync(this.filePath, "utf8"));
  }

  generateHash(record) {
    return createHash("sha256")
      .update(JSON.stringify(record))
      .digest("hex");
  }

  saveRecord(type, id, record) {
    const key = `${type}:${id}`;

    this.state.records[key] = {
      data: record,
      hash: this.generateHash(record),
      last_synced_at: new Date().toISOString()
    };

    this.persist();
  }

  getRecord(type, id) {
    return this.state.records[`${type}:${id}`] || null;
  }

  persist() {
    this.state.last_synced_at = new Date().toISOString();

    fs.writeFileSync(
      this.filePath,
      JSON.stringify(this.state, null, 2)
    );
  }
}

export default SyncStateStore;