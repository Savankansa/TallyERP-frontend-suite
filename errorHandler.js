function handleTallyResponse(response) {
    if (response.errors > 0) {
        return {
            status: 400,
            success: false,
            error: response.lineError || "Tally import failed"
        };
    }

    return {
        status: 200,
        success: true,
        message: "Tally request successful"
    };
}

export default handleTallyResponse;