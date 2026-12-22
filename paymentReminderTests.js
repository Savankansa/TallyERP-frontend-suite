import { generatePaymentReminder, generatePaymentReminders } from "./paymentReminderGenerator.js";

console.log("=== PAYMENT REMINDER TESTS ===");

const parties = [
  {
    partyName: "ABC Traders",
    outstandingAmount: 5000,
    dueDate: "2026-12-10"
  },
  {
    partyName: "XYZ Enterprises",
    outstandingAmount: 2500,
    dueDate: "2026-12-31"
  },
  {
    partyName: "Paid Customer",
    outstandingAmount: 0,
    dueDate: "2026-12-15"
  }
];

const reminders = generatePaymentReminders(parties);

console.log("Generated reminders:", reminders.length);
console.log(JSON.stringify(reminders, null, 2));

if (reminders.length !== 2) {
  throw new Error("Expected exactly 2 reminders");
}

if (generatePaymentReminder(parties[2]) !== null) {
  throw new Error("Paid customer should not receive a reminder");
}

console.log("ALL PAYMENT REMINDER TESTS PASSED");