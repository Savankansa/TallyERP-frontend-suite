function createVoucherXML(
    date,
    voucherType,
    partyLedger,
    salesLedger,
    stockItem,
    quantity,
    rate,
    amount
) {
    return `
<ENVELOPE>
    <HEADER>
        <TALLYREQUEST>Import</TALLYREQUEST>
    </HEADER>

    <BODY>
        <DATA>
            <VOUCHER>

                <DATE>${date}</DATE>

                <VOUCHERTYPE>${voucherType}</VOUCHERTYPE>

                <PARTYLEDGER>${partyLedger}</PARTYLEDGER>

                <SALESLEDGER>${salesLedger}</SALESLEDGER>

                <ALLINVENTORYENTRIES.LIST>
                    <STOCKITEMNAME>${stockItem}</STOCKITEMNAME>
                    <BILLEDQTY>${quantity}</BILLEDQTY>
                    <RATE>${rate}</RATE>
                    <AMOUNT>${amount}</AMOUNT>
                </ALLINVENTORYENTRIES.LIST>

                <LEDGERENTRIES.LIST>
                    <LEDGERNAME>${partyLedger}</LEDGERNAME>
                    <AMOUNT>-${amount}</AMOUNT>
                </LEDGERENTRIES.LIST>

                <LEDGERENTRIES.LIST>
                    <LEDGERNAME>${salesLedger}</LEDGERNAME>
                    <AMOUNT>${amount}</AMOUNT>
                </LEDGERENTRIES.LIST>

            </VOUCHER>
        </DATA>
    </BODY>

</ENVELOPE>
`;
}

export default createVoucherXML;