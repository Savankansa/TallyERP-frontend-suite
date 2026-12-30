function escapeXML(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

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
    const company = "Trainee_Sandbox_FY26";

    const qty = Number(quantity);
    const itemRate = Number(rate);
    const total = Number(amount);

    const validDate = /^\d{8}$/.test(String(date)) &&
        Number.isFinite(Date.parse(
            `${String(date).slice(0, 4)}-${String(date).slice(4, 6)}-${String(date).slice(6, 8)}T00:00:00Z`
        ));

    if (!validDate) {
        throw new Error("Invalid voucher date");
    }

    if (voucherType !== "Sales") {
        throw new Error("Only Sales vouchers are supported");
    }

    if (
        !partyLedger ||
        !salesLedger ||
        !stockItem
    ) {
        throw new Error("Ledger and stock item names are required");
    }

    if (
        !Number.isFinite(qty) ||
        !Number.isFinite(itemRate) ||
        !Number.isFinite(total) ||
        qty <= 0 ||
        itemRate <= 0 ||
        total <= 0 ||
        Math.abs(qty * itemRate - total) > 0.01
    ) {
        throw new Error("Invalid invoice quantity, rate or amount");
    }

    const party = escapeXML(partyLedger);
    const sales = escapeXML(salesLedger);
    const item = escapeXML(stockItem);
    const unit = "PCS";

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
<VOUCHER VCHTYPE="Sales" ACTION="Create" OBJVIEW="Invoice Voucher View">
                    <DATE>${date}</DATE>
                    <EFFECTIVEDATE>${date}</EFFECTIVEDATE>
                    <VOUCHERTYPENAME>Sales</VOUCHERTYPENAME>
                    <PARTYLEDGERNAME>${party}</PARTYLEDGERNAME>
<PERSISTEDVIEW>Invoice Voucher View</PERSISTEDVIEW>
<ISINVOICE>Yes</ISINVOICE>

                    <ALLINVENTORYENTRIES.LIST>
                        <STOCKITEMNAME>${item}</STOCKITEMNAME>
                        <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
                        <RATE>${itemRate}/${unit}</RATE>
                        <AMOUNT>${total}</AMOUNT>
                        <ACTUALQTY>${qty} ${unit}</ACTUALQTY>
                        <BILLEDQTY>${qty} ${unit}</BILLEDQTY>

                        <ACCOUNTINGALLOCATIONS.LIST>
                            <LEDGERNAME>${sales}</LEDGERNAME>
                            <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
                            <AMOUNT>${total}</AMOUNT>
                        </ACCOUNTINGALLOCATIONS.LIST>
                    </ALLINVENTORYENTRIES.LIST>

                    <LEDGERENTRIES.LIST>
                        <LEDGERNAME>${party}</LEDGERNAME>
                        <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
                        <AMOUNT>-${total}</AMOUNT>
                    </LEDGERENTRIES.LIST>
                </VOUCHER>
            </TALLYMESSAGE>
        </DATA>
    </BODY>
</ENVELOPE>`;
}

export default createVoucherXML;
