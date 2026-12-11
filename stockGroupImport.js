function createStockGroupXML(
    groupName
) {
    return `
<ENVELOPE>
    <HEADER>
        <TALLYREQUEST>Import</TALLYREQUEST>
    </HEADER>

    <BODY>
        <DATA>
            <STOCKGROUP NAME="${groupName}">
            </STOCKGROUP>
        </DATA>
    </BODY>
</ENVELOPE>
`;
}

export default createStockGroupXML;