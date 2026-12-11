import StockItem from "./StockItem.js";

function parseStockItem(xmlString) {
    const nameMatch = xmlString.match(/NAME="([^"]+)"/);
    const unitMatch = xmlString.match(/<UNIT>(.*?)<\/UNIT>/);
    const groupMatch = xmlString.match(/<STOCKGROUP>(.*?)<\/STOCKGROUP>/);
    const balanceMatch = xmlString.match(/<CLOSINGBALANCE>(.*?)<\/CLOSINGBALANCE>/);
    const rateMatch = xmlString.match(/<RATE>(.*?)<\/RATE>/);

    return new StockItem(
        nameMatch ? nameMatch[1] : "",
        unitMatch ? unitMatch[1] : "",
        groupMatch ? groupMatch[1] : "",
        balanceMatch ? Number(balanceMatch[1]) : 0,
        rateMatch ? Number(rateMatch[1]) : 0
    );
}

export default parseStockItem;