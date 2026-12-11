import createUnitXML from "./unitImport.js";
import createStockGroupXML from "./stockGroupImport.js";
import createStockItemXML from "./stockItemImport.js";
import verifyStockItem from "./stockVerification.js";

console.log(
    "=== Inventory Tests ==="
);

const unitXML =
    createUnitXML("PCS");

console.log(
    "Unit XML:"
);
console.log(unitXML);

const groupXML =
    createStockGroupXML(
        "Hardware"
    );

console.log(
    "Stock Group XML:"
);
console.log(groupXML);

const itemXML =
    createStockItemXML(
        "Keyboard",
        "PCS",
        "Hardware",
        100,
        500,
        50000
    );

console.log(
    "Stock Item XML:"
);
console.log(itemXML);

const stockItem = {
    name: "Keyboard",
    closingBalance: 100
};

verifyStockItem(
    stockItem
);

console.log(
    "Inventory tests executed successfully."
);