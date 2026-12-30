function escapeXML(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function createStockItemXML(
    itemName,
    baseUnit,
    stockGroup,
    openingBalance = 0,
    rate = 0,
    value = null
) {
    const name = String(itemName ?? "").trim();
    const unit = String(baseUnit ?? "").trim();
    const group = String(stockGroup ?? "").trim();

    const quantity = Number(openingBalance);
    const itemRate = Number(rate);
    const itemValue =
        value == null ? quantity * itemRate : Number(value);

    if (!name || !unit || !group) {
        throw new Error("Item name, unit and group are required");
    }

    if (
        ![quantity, itemRate, itemValue].every(Number.isFinite) ||
        quantity < 0 ||
        itemRate < 0 ||
        itemValue < 0
    ) {
        throw new Error("Invalid stock quantity, rate or value");
    }

    return `
<ENVELOPE>
    <HEADER>
        <VERSION>1</VERSION>
        <TALLYREQUEST>Import</TALLYREQUEST>
        <TYPE>Data</TYPE>
        <ID>All Masters</ID>
    </HEADER>
    <BODY>
        <DESC>
            <STATICVARIABLES>
                <SVCURRENTCOMPANY>Trainee_Sandbox_FY26</SVCURRENTCOMPANY>
            </STATICVARIABLES>
        </DESC>
        <DATA>
            <TALLYMESSAGE>
                <STOCKITEM NAME="${escapeXML(name)}" ACTION="Create">
                    <NAME>${escapeXML(name)}</NAME>
                    <PARENT>${escapeXML(group)}</PARENT>
                    <BASEUNITS>${escapeXML(unit)}</BASEUNITS>
                    <OPENINGBALANCE>${quantity} ${escapeXML(unit)}</OPENINGBALANCE>
                    <OPENINGRATE>${itemRate}/${escapeXML(unit)}</OPENINGRATE>
                    <OPENINGVALUE>${itemValue}</OPENINGVALUE>
                </STOCKITEM>
            </TALLYMESSAGE>
        </DATA>
    </BODY>
</ENVELOPE>`;
}

export default createStockItemXML;
