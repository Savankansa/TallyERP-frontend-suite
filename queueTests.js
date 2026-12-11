import RequestQueue from "./requestQueue.js";

console.log(
    "=== Queue Tests ==="
);

const queue =
    new RequestQueue();

queue.add("Ledger Import");

queue.add("Voucher Import");

queue.add("Payment Voucher");

queue.process();