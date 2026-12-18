import QueueState from "./queueState.js";

class ReconciliationEngine {
    constructor() {
        this.results = [];
    }

    normalize(value) {
        return String(value ?? "").trim().toLowerCase();
    }

    getReference(record) {
        return (
            record.invoiceNumber ||
            record.voucherNumber ||
            record.itemName ||
            record.reference ||
            ""
        );
    }

    reconcile(jobs, tallyRecords) {
        if (!Array.isArray(jobs) || !Array.isArray(tallyRecords)) {
            throw new Error("Jobs and Tally records must be arrays");
        }

        this.results = jobs.map((job) => {
            const reference = this.getReference(job);
            const type = job.type || "";

            const result = {
                jobId: job.id,
                type,
                reference,
                status: "Failed/Mismatch",
                reason: ""
            };

            if (job.state === QueueState.SKIPPED_DUPLICATE) {
                result.status = "Skipped Duplicate";
                result.reason = "Duplicate transaction skipped";
                return result;
            }

            if (job.state === QueueState.FAILED) {
                result.reason = job.errorCode || "Batch execution failed";
                return result;
            }

            if (job.state !== QueueState.SUCCEEDED) {
                result.reason = "Batch job has not succeeded";
                return result;
            }

            if (!reference) {
                result.reason = "Missing transaction reference";
                return result;
            }

            const tallyRecord = tallyRecords.find((record) => {
                const sameReference =
                    this.normalize(this.getReference(record)) ===
                    this.normalize(reference);

                const sameType =
                    !type ||
                    this.normalize(record.type) ===
                    this.normalize(type);

                return sameReference && sameType;
            });

            if (!tallyRecord) {
                result.reason = "Matching record not found in Tally";
                return result;
            }

            if (
                tallyRecord.status &&
                !["succeeded", "success", "created", "altered"].includes(
                    this.normalize(tallyRecord.status)
                )
            ) {
                result.reason = "Tally record status mismatch";
                return result;
            }

            if (job.amount != null) {
                const expectedAmount = Number(job.amount);
                const actualAmount = Number(tallyRecord.amount);

                if (
                    !Number.isFinite(expectedAmount) ||
                    tallyRecord.amount == null ||
                    !Number.isFinite(actualAmount) ||
                    Math.abs(expectedAmount - actualAmount) > 0.005
                ) {
                    result.reason = "Amount mismatch";
                    return result;
                }
            }

            if (job.partyName) {
                if (
                    this.normalize(job.partyName) !==
                    this.normalize(tallyRecord.partyName)
                ) {
                    result.reason = "Party name mismatch";
                    return result;
                }
            }

            result.status = "Succeeded";
            result.reason = "Successfully reconciled with Tally";

            return result;
        });

        return this.results;
    }

    getResults() {
        return this.results;
    }

    getFailedResults() {
        return this.results.filter(
            (result) => result.status === "Failed/Mismatch"
        );
    }

    getSummary() {
        return {
            total: this.results.length,
            succeeded: this.results.filter(
                (result) => result.status === "Succeeded"
            ).length,
            skippedDuplicate: this.results.filter(
                (result) => result.status === "Skipped Duplicate"
            ).length,
            failed: this.getFailedResults().length
        };
    }
}

export default ReconciliationEngine;