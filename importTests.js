import createLedgerXML from "./ledgerImport.js";
import createVoucherXML from "./voucherImport.js";
import parseImportResponse from "./importResponseParser.js";

console.log("=== Import Tests ===");

const ledgerXML = createLedgerXML(
    "Customer A",
    "Sundry Debtors"
);

console.log("Ledger Import XML:");
console.log(ledgerXML);

const voucherXML = createVoucherXML(
    "20261210",
    "Sales",
    5000
);

console.log("Voucher Import XML:");
console.log(voucherXML);

const successResponse = `
<RESPONSE>
    <CREATED>1</CREATED>
    <ERRORS>0</ERRORS>
</RESPONSE>
`;

console.log("Success Response:");
console.log(
    parseImportResponse(successResponse)
);

const errorResponse = `
<RESPONSE>
    <CREATED>0</CREATED>
    <ERRORS>1</ERRORS>
    <LINEERROR>
        Ledger already exists
    </LINEERROR>
</RESPONSE>
`;

console.log("Error Response:");
console.log(
    parseImportResponse(errorResponse)
);

console.log("All import tests executed successfully.");