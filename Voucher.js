class Voucher {
    constructor(
        date,
        voucherType,
        partyLedger,
        salesLedger,
        stockItem,
        quantity,
        rate,
        amount
    ) {
        this.date = date;
        this.voucherType = voucherType;
        this.partyLedger = partyLedger;
        this.salesLedger = salesLedger;
        this.stockItem = stockItem;
        this.quantity = quantity;
        this.rate = rate;
        this.amount = amount;
    }
}

export default Voucher;