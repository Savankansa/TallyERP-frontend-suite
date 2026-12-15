import { REQUIRED_FIELDS } from "./batchSchema.js";

export function validateBatchRow(row) {

    const errors = [];

    if (!row.type) {
        errors.push("Transaction type missing");
        return errors;
    }

    const requiredFields = REQUIRED_FIELDS[row.type];

    if (!requiredFields) {
        errors.push("Invalid transaction type");
        return errors;
    }

    requiredFields.forEach(field => {
        if (
            row[field] === undefined ||
            row[field] === null ||
            row[field] === ""
        ) {
            errors.push(`${field} is required`);
        }
    });

    if (row.amount && Number(row.amount) <= 0) {
        errors.push("Amount must be positive");
    }

    return errors;
}