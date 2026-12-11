function handleTallyResponse(response) {

    if (response.errors > 0) {

        console.error(
            "Tally Error:",
            response.lineError
        );

        return false;
    }

    console.log(
        "Tally Request Successful"
    );

    return true;
}

export default handleTallyResponse;