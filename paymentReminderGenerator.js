// Payment Reminder Generator - Issue 19

function generatePaymentReminder(party) {
  if (!party || typeof party !== "object") {
    throw new Error("Invalid party details");
  }

  const { partyName, outstandingAmount, dueDate } = party;

  if (typeof partyName !== "string" || !partyName.trim()) {
    throw new Error("Valid party name is required");
  }

  if (
    typeof outstandingAmount !== "number" ||
    !Number.isFinite(outstandingAmount) ||
    outstandingAmount < 0
  ) {
    throw new Error("Invalid outstanding amount");
  }

  if (
    typeof dueDate !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) ||
    !Number.isFinite(Date.parse(dueDate)) ||
    new Date(dueDate).toISOString().slice(0, 10) !== dueDate
  ) {
    throw new Error("Valid due date is required (YYYY-MM-DD)");
  }

  if (outstandingAmount === 0) {
    return null;
  }

  const today = new Date().toISOString().slice(0, 10);

  const status =
    dueDate < today ? "OVERDUE" :
    dueDate === today ? "DUE_TODAY" : "UPCOMING";

  return {
    type: "PAYMENT_REMINDER",
    partyName: partyName.trim(),
    outstandingAmount,
    currency: "INR",
    dueDate,
    status,
    message:
      `Dear ${partyName.trim()}, your outstanding payment of ` +
      `INR ${outstandingAmount.toFixed(2)} is due on ${dueDate}. ` +
      `Please arrange payment. Thank you.`,
    generatedAt: new Date().toISOString()
  };
}

function generatePaymentReminders(parties) {
  if (!Array.isArray(parties)) {
    throw new Error("Parties must be an array");
  }

  return parties
    .map(generatePaymentReminder)
    .filter(reminder => reminder !== null);
}

export { generatePaymentReminder, generatePaymentReminders };