import fs from "node:fs";
import path from "node:path";

class SyncAuditLogger {
  constructor(filePath = "syncAuditLog.json") {
    this.filePath = path.resolve(filePath);
  }

  getLogs() {
    if (!fs.existsSync(this.filePath)) {
      return [];
    }

    return JSON.parse(
      fs.readFileSync(this.filePath, "utf8")
    );
  }

  logChanges(type, changes) {
    const logs = this.getLogs();

    for (const record of changes.new) {
      logs.push({
        type,
        id: record.id,
        action: "CREATED",
        before: null,
        after: record,
        timestamp: new Date().toISOString()
      });
    }

    for (const record of changes.altered) {
      logs.push({
        type,
        id: record.id,
        action: "ALTERED",
        before: record.before,
        after: record.after,
        timestamp: new Date().toISOString()
      });
    }

    fs.writeFileSync(
      this.filePath,
      JSON.stringify(logs, null, 2)
    );

    return logs;
  }
}

export default SyncAuditLogger;