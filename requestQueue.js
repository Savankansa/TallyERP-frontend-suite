import QueueState from "./queueState.js";
import sendTallyXML from "./tallyHttpClient.js";
import { retryWithBackoff } from "./retryHandler.js";
import JobAuditLogger from "./jobAuditLogger.js";

class RequestQueue {
    constructor() {
        this.queue = [];
        this.jobs = [];
        this.processing = false;
        this.completedKeys = new Set();
        this.auditLogger = new JobAuditLogger();
    }

    add(task) {
        const options =
            typeof task === "string"
                ? { task }
                : task;

        const job = {
            id: this.jobs.length + 1,
            task: options.task || "Tally XML Request",
            type: options.type || null,
            invoiceNumber: options.invoiceNumber || null,
            voucherNumber: options.voucherNumber || null,
            itemName: options.itemName || null,
            partyName: options.partyName || null,
            amount: options.amount ?? null,
            requestXML: options.requestXML || null,
            url: options.url || null,
            idempotencyKey: options.idempotencyKey || null,
            safeToRetry: options.safeToRetry === true,
            state: QueueState.PENDING,
            responseXML: null,
            errorCode: null
        };

        this.queue.push(job);
        this.jobs.push(job);

        return job;
    }

    async process() {
        if (this.processing) {
            return;
        }

        this.processing = true;

        try {
            while (this.queue.length > 0) {
                const job = this.queue.shift();

                if (
                    job.idempotencyKey &&
                    this.completedKeys.has(job.idempotencyKey)
                ) {
                    job.state = QueueState.SKIPPED_DUPLICATE;
                    this.auditLogger.record({
                        jobId: job.id,
                        state: job.state,
                        requestXML: job.requestXML
                    });
                    continue;
                }

                job.state = QueueState.PROCESSING;

                console.log("Processing:", job.task);

                try {
                    if (job.requestXML !== null) {
                        if (
                            !job.requestXML.trim().startsWith(
                                "<ENVELOPE>"
                            )
                        ) {
                            const error = new Error("Invalid XML");
                            error.code = "INVALID_XML";
                            throw error;
                        }

                        job.responseXML = await retryWithBackoff(
                            () => sendTallyXML(
                                job.requestXML,
                                job.url
                            ),
                            {
                                maxAttempts: 3,
                                baseDelayMs: 1000,
                                safeToRetry: job.safeToRetry
                            }
                        );
                    }

                    job.state = QueueState.SUCCEEDED;

                    if (job.idempotencyKey) {
                        this.completedKeys.add(job.idempotencyKey);
                    }

                } catch (error) {
                    job.state = QueueState.FAILED;
                    job.responseXML = error.responseXML || null;
                    job.errorCode =
                        error.code ||
                        error.status ||
                        error.name ||
                        "UNKNOWN_ERROR";
                }

                this.auditLogger.record({
                    jobId: job.id,
                    state: job.state,
                    requestXML: job.requestXML,
                    responseXML: job.responseXML,
                    errorCode: job.errorCode
                });

                console.log(
                    "Completed:",
                    job.task,
                    "| State:",
                    job.state
                );
            }
        } finally {
            this.processing = false;
        }
    }

    getJobs() {
        return this.jobs;
    }

    getAuditLogs() {
        return this.auditLogger.getLogs();
    }
}

export default RequestQueue;