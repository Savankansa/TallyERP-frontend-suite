import Voucher from "./Voucher.js";

function parseVoucher(xmlString) {
    const dateMatch = xmlString.match(/<DATE>(.*?)<\/DATE>/);
    const amountMatch = xmlString.match(/<AMOUNT>(.*?)<\/AMOUNT>/);
    const typeMatch = xmlString.match(/<VOUCHERTYPE>(.*?)<\/VOUCHERTYPE>/);

    const partyLedgerMatch =
        xmlString.match(/<PARTYLEDGER>(.*?)<\/PARTYLEDGER>/);

    const salesLedgerMatch =
        xmlString.match(/<SALESLEDGER>(.*?)<\/SALESLEDGER>/);

    const stockItemMatch =
        xmlString.match(/<STOCKITEMNAME>(.*?)<\/STOCKITEMNAME>/);

    const quantityMatch =
        xmlString.match(/<BILLEDQTY>(.*?)<\/BILLEDQTY>/);

    const rateMatch =
        xmlString.match(/<RATE>(.*?)<\/RATE>/);

    return new Voucher(
        dateMatch ? dateMatch[1] : "",
        typeMatch ? typeMatch[1] : "",
        partyLedgerMatch ? partyLedgerMatch[1] : "",
        salesLedgerMatch ? salesLedgerMatch[1] : "",
        stockItemMatch ? stockItemMatch[1] : "",
        quantityMatch ? quantityMatch[1] : "",
        rateMatch ? Number(rateMatch[1]) : 0,
        amountMatch ? Number(amountMatch[1]) : 0
    );
}

export default parseVoucher;