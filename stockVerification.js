function verifyStockItem(
    item
) {

    if (
        item.closingBalance > 0
    ) {

        console.log(
            "Stock verification successful"
        );

        return true;
    }

    console.log(
        "Stock verification failed"
    );

    return false;
}

export default verifyStockItem;