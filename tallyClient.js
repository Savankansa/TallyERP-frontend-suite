function getLedgersXML() {
    return `
<ENVELOPE>
    <HEADER>
        <TALLYREQUEST>Export</TALLYREQUEST>
        <TYPE>Collection</TYPE>
        <ID>Ledger</ID>
    </HEADER>
</ENVELOPE>`;
}

function getStockItemsXML() {
    return `
<ENVELOPE>
    <HEADER>
        <TALLYREQUEST>Export</TALLYREQUEST>
        <TYPE>Collection</TYPE>
        <ID>StockItem</ID>
    </HEADER>
</ENVELOPE>`;
}

function getVouchersXML(fromDate, toDate, voucherType) {
    return `
<ENVELOPE>
    <HEADER>
        <TALLYREQUEST>Export</TALLYREQUEST>
        <TYPE>Collection</TYPE>
        <ID>Voucher</ID>
    </HEADER>
    <BODY>
        <DESC>
            <FROMDATE>${fromDate}</FROMDATE>
            <TODATE>${toDate}</TODATE>
            <VOUCHERTYPE>${voucherType}</VOUCHERTYPE>
        </DESC>
    </BODY>
</ENVELOPE>`;
}

export {
    getLedgersXML,
    getStockItemsXML,
    getVouchersXML
};