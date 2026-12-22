// Issue 19: Configurable Low-Stock Alerts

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

    // Check whether stock is below the configured threshold
    checkLowStock(threshold = 10) {
        const stock = Number(this.closingBalance);
        const limit = Number(threshold);

        if (
            !Number.isFinite(stock) ||
            !Number.isFinite(limit) ||
            limit < 0
        ) {
            return null;
        }

        if (stock >= limit) {
            return null;
        }

        return {
            type: "LOW_STOCK",
            severity: "warning",
            itemName: this.name,
            currentStock: stock,
            threshold: limit,
            message:
                `Low Stock Alert: ${this.name} has ` +
                `only ${stock} ${this.unit} remaining. ` +
                `Minimum threshold: ${limit}.`,
            timestamp: new Date().toISOString()
        };
    }
}

export default StockItem;