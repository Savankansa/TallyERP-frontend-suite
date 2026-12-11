import createPaymentReceiptXML from "./paymentReceiptImport.js";

console.log(
    "=== Payment/Receipt Tests ==="
);

const paymentXML =
    createPaymentReceiptXML(
        "20261211",
        "Payment",
        "ABC Traders",
        "Cash",
        5000
    );

console.log(
    "Payment XML:"
);

console.log(paymentXML);

const receiptXML =
    createPaymentReceiptXML(
        "20261211",
        "Receipt",
        "ABC Traders",
        "Bank",
        5000
    );

console.log(
    "Receipt XML:"
);

console.log(receiptXML);

console.log(
    "Payment/Receipt Tests Executed Successfully"
);