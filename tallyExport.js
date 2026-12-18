import sendTallyXML from "./tallyHttpClient.js";

const TALLY_URL = "http://localhost:9000";

async function exportTallyRecords() {
    const xml = `
<ENVELOPE>
    <HEADER>
        <VERSION>1</VERSION>
        <TALLYREQUEST>Export</TALLYREQUEST>
        <TYPE>Data</TYPE>
        <ID>Day Book</ID>
    </HEADER>
    <BODY>
        <DESC>
            <STATICVARIABLES>
                <SVEXPORTFORMAT>$$SysName:XML</SVEXPORTFORMAT>
                <SVCURRENTCOMPANY>Trainee_Sandbox_FY26</SVCURRENTCOMPANY>
            </STATICVARIABLES>
        </DESC>
    </BODY>
</ENVELOPE>`;

    try {
        const response = await sendTallyXML(
            xml,
            TALLY_URL
        );

        console.log("Tally Export Response:", response);

        return response;

    } catch (error) {
        console.error("Tally Export Error:", error);
        throw error;
    }
}

export default exportTallyRecords;
