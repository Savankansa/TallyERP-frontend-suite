class StockItem {
    constructor(
        name,
        unit,
        stockGroup,
        closingBalance,
        rate
    ) {
        this.name = name;
        this.unit = unit;
        this.stockGroup = stockGroup;
        this.closingBalance = closingBalance;
        this.rate = rate;
    }
}

export default StockItem;