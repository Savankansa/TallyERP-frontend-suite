function createPaymentReceiptXML(
    date,
    voucherType,
    partyLedger,
    cashBankLedger,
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

                <LEDGERENTRIES.LIST>
                    <LEDGERNAME>${partyLedger}</LEDGERNAME>
                    <AMOUNT>-${amount}</AMOUNT>
                </LEDGERENTRIES.LIST>

                <LEDGERENTRIES.LIST>
                    <LEDGERNAME>${cashBankLedger}</LEDGERNAME>
                    <AMOUNT>${amount}</AMOUNT>
                </LEDGERENTRIES.LIST>

            </VOUCHER>
        </DATA>
    </BODY>
</ENVELOPE>
`;
}

export default createPaymentReceiptXML;