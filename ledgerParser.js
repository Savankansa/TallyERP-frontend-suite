import Ledger from "./Ledger.js";

function parseLedger(xmlString) {
    const nameMatch = xmlString.match(/NAME="([^"]+)"/);
    const parentMatch = xmlString.match(/<PARENT>(.*?)<\/PARENT>/);
    const openingMatch = xmlString.match(/<OPENINGBALANCE>(.*?)<\/OPENINGBALANCE>/);
    const closingMatch = xmlString.match(/<CLOSINGBALANCE>(.*?)<\/CLOSINGBALANCE>/);

    return new Ledger(
        nameMatch ? nameMatch[1] : "",
        parentMatch ? parentMatch[1] : "",
        openingMatch ? Number(openingMatch[1]) : 0,
        closingMatch ? Number(closingMatch[1]) : 0
    );
}

export default parseLedger;