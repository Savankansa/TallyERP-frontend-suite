function isRetryableError(error) {
    const code = error?.cause?.code || error?.code;
    const name = error?.name;
    const status = error?.status;

    return (
        name === "TimeoutError" ||
        code === "ETIMEDOUT" ||
        code === "ECONNRESET" ||
        code === "ECONNREFUSED" ||
        status === 502 ||
        status === 503 ||
        status === 504
    );
}

function sleep(milliseconds) {
    return new Promise(resolve =>
        setTimeout(resolve, milliseconds)
    );
}

async function retryWithBackoff(
    operation,
    {
        maxAttempts = 3,
        baseDelayMs = 1000,
        safeToRetry = false
    } = {}
) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            return await operation();
        } catch (error) {
            if (
                !safeToRetry ||
                !isRetryableError(error) ||
                attempt === maxAttempts
            ) {
                throw error;
            }

            const delay = baseDelayMs * (2 ** (attempt - 1));

            console.log(
                `Attempt ${attempt} failed. Retrying after ${delay}ms`
            );

            await sleep(delay);
        }
    }
}

export { retryWithBackoff, isRetryableError };