export const TRANSACTION_TYPES = [
    "stock_item",
    "sales_invoice",
    "payment"
];

export const REQUIRED_FIELDS = {
    stock_item: [
        "itemName",
        "openingStock"
    ],

    sales_invoice: [
        "invoiceNumber",
        "partyName",
        "amount",
        "date"
    ],

    payment: [
        "voucherNumber",
        "partyName",
        "amount",
        "date"
    ]
};