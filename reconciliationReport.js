class ReconciliationReport {
    constructor(results = []) {
        this.results = results;
    }

    setResults(results) {
        if (!Array.isArray(results)) {
            throw new Error("Results must be an array");
        }

        this.results = results;
    }

    getResults() {
        return this.results;
    }

    getSummary() {
        return {
            total: this.results.length,
            succeeded: this.results.filter(
                r => r.status === "Succeeded"
            ).length,
            skippedDuplicate: this.results.filter(
                r => r.status === "Skipped Duplicate"
            ).length,
            failed: this.results.filter(
                r => r.status === "Failed/Mismatch"
            ).length
        };
    }

    exportJSON() {
        return JSON.stringify({
            summary: this.getSummary(),
            results: this.results
        }, null, 2);
    }

    exportCSV() {
        const headers = [
            "Job ID",
            "Type",
            "Reference",
            "Status",
            "Reason"
        ];

        const escapeCSV = (value) => {
            let text = String(value ?? "");

            if (/^\s*[=+\-@]/.test(text)) {
                text = "'" + text;
            }

            return `"${text.replace(/"/g, '""')}"`;
        };

        const rows = this.results.map(result =>
            [
                result.jobId,
                result.type,
                result.reference,
                result.status,
                result.reason
            ].map(escapeCSV).join(",")
        );

        return [
            headers.join(","),
            ...rows
        ].join("\r\n");
    }

    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], {
            type: mimeType
        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = filename;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);
    }

    downloadCSV() {
        this.downloadFile(
            this.exportCSV(),
            "reconciliation-report.csv",
            "text/csv;charset=utf-8"
        );
    }

    downloadJSON() {
        this.downloadFile(
            this.exportJSON(),
            "reconciliation-report.json",
            "application/json"
        );
    }

    getFailedResults() {
        return this.results.filter(
            result => result.status === "Failed/Mismatch"
        );
    }
}

export default ReconciliationReport;