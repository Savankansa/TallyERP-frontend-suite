class JobAuditLogger {
    constructor() {
        this.logs = [];
    }

    record({
        jobId,
        state,
        requestXML,
        responseXML = null,
        errorCode = null
    }) {
        const log = {
            jobId,
            state,
            requestXML,
            responseXML,
            errorCode,
            timestamp: new Date().toISOString()
        };

        this.logs.push(log);

        return log;
    }

    getLogs() {
        return [...this.logs];
    }

    getJobLogs(jobId) {
        return this.logs.filter(
            log => log.jobId === jobId
        );
    }
}

export default JobAuditLogger;
``