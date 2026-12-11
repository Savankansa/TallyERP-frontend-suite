class RequestQueue {

    constructor() {
        this.queue = [];
    }

    add(task) {
        this.queue.push(task);
    }

    process() {

        console.log(
            "Processing requests sequentially..."
        );

        while (
            this.queue.length > 0
        ) {

            const task =
                this.queue.shift();

            console.log(
                "Executing:",
                task
            );
        }

        console.log(
            "Queue completed."
        );
    }
}

export default RequestQueue;