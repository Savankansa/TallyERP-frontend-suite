function escapeXML(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function createPaymentReceiptXML(
    date,
    voucherType,
    partyLedger,
    cashBankLedger,
    amount
) {
    const company = "Trainee_Sandbox_FY26";

    const type = String(voucherType).trim();
    const party = String(partyLedger).trim();
    const cashBank = String(cashBankLedger).trim();
    const value = Number(amount);

    if (!["Payment", "Receipt"].includes(type)) {
        throw new Error("Voucher type must be Payment or Receipt");
    }

    if (!/^\d{8}$/.test(String(date))) {
        throw new Error("Invalid date format. Use YYYYMMDD");
    }

    const year = Number(String(date).slice(0, 4));
    const month = Number(String(date).slice(4, 6));
    const day = Number(String(date).slice(6, 8));

    const parsedDate = new Date(Date.UTC(year, month - 1, day));

    if (
        parsedDate.getUTCFullYear() !== year ||
        parsedDate.getUTCMonth() !== month - 1 ||
        parsedDate.getUTCDate() !== day
    ) {
        throw new Error("Invalid voucher date");
    }

    if (!party || !cashBank || party === cashBank) {
        throw new Error("Valid, different ledger names are required");
    }

    if (!Number.isFinite(value) || value <= 0) {
        throw new Error("Amount must be greater than zero");
    }

    const formattedAmount = value.toFixed(2);

    // Payment: debit party, credit cash/bank.
    // Receipt: debit cash/bank, credit party.
    const partyDebit = type === "Payment";

    const partyAmount = partyDebit
        ? `-${formattedAmount}`
        : formattedAmount;

    const bankAmount = partyDebit
        ? formattedAmount
        : `-${formattedAmount}`;

    return `
<ENVELOPE>
    <HEADER>
        <VERSION>1</VERSION>
        <TALLYREQUEST>Import</TALLYREQUEST>
        <TYPE>Data</TYPE>
        <ID>Vouchers</ID>
    </HEADER>
    <BODY>
        <DESC>
            <STATICVARIABLES>
                <SVCURRENTCOMPANY>${escapeXML(company)}</SVCURRENTCOMPANY>
            </STATICVARIABLES>
        </DESC>
        <DATA>
            <TALLYMESSAGE>
                <VOUCHER
                    VCHTYPE="${escapeXML(type)}"
                    ACTION="Create"
                    OBJVIEW="Accounting Voucher View">

                    <DATE>${date}</DATE>
                    <EFFECTIVEDATE>${date}</EFFECTIVEDATE>
                    <VOUCHERTYPENAME>${escapeXML(type)}</VOUCHERTYPENAME>
                    <PERSISTEDVIEW>Accounting Voucher View</PERSISTEDVIEW>

                    <ALLLEDGERENTRIES.LIST>
                        <LEDGERNAME>${escapeXML(party)}</LEDGERNAME>
                        <ISDEEMEDPOSITIVE>${partyDebit ? "Yes" : "No"}</ISDEEMEDPOSITIVE>
                        <AMOUNT>${partyAmount}</AMOUNT>
                    </ALLLEDGERENTRIES.LIST>

                    <ALLLEDGERENTRIES.LIST>
                        <LEDGERNAME>${escapeXML(cashBank)}</LEDGERNAME>
                        <ISDEEMEDPOSITIVE>${partyDebit ? "No" : "Yes"}</ISDEEMEDPOSITIVE>
                        <AMOUNT>${bankAmount}</AMOUNT>
                    </ALLLEDGERENTRIES.LIST>

                </VOUCHER>
            </TALLYMESSAGE>
        </DATA>
    </BODY>
</ENVELOPE>`;
}

export default createPaymentReceiptXML;