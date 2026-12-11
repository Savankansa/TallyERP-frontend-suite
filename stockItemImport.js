function createStockItemXML(
    itemName,
    baseUnit,
    stockGroup,
    openingBalance,
    rate,
    value
) {
    return `
<ENVELOPE>
    <HEADER>
        <TALLYREQUEST>Import</TALLYREQUEST>
    </HEADER>

    <BODY>
        <DATA>
            <STOCKITEM NAME="${itemName}">
                <BASEUNITS>${baseUnit}</BASEUNITS>
                <STOCKGROUP>${stockGroup}</STOCKGROUP>
                <OPENINGBALANCE>${openingBalance}</OPENINGBALANCE>
                <RATE>${rate}</RATE>
                <VALUE>${value}</VALUE>
            </STOCKITEM>
        </DATA>
    </BODY>
</ENVELOPE>
`;
}

export default createStockItemXML;