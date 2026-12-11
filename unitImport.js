function createUnitXML(
    unitName
) {
    return `
<ENVELOPE>
    <HEADER>
        <TALLYREQUEST>Import</TALLYREQUEST>
    </HEADER>

    <BODY>
        <DATA>
            <UNIT NAME="${unitName}">
            </UNIT>
        </DATA>
    </BODY>
</ENVELOPE>
`;
}

export default createUnitXML;