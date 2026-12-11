class Ledger {
    constructor(
        name,
        parentGroup,
        openingBalance,
        closingBalance
    ) {
        this.name = name;
        this.parentGroup = parentGroup;
        this.openingBalance = openingBalance;
        this.closingBalance = closingBalance;
    }
}

export default Ledger;