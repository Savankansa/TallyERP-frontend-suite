function createLedgerXML(
    ledgerName,
    parentGroup
) {
    return `
<ENVELOPE>
    <HEADER>
        <TALLYREQUEST>Import</TALLYREQUEST>
    </HEADER>

    <BODY>
        <DATA>
            <LEDGER NAME="${ledgerName}">
                <PARENT>${parentGroup}</PARENT>
            </LEDGER>
        </DATA>
    </BODY>
</ENVELOPE>
`;
}

export default createLedgerXML;