const QUOTE_IDS = new Set([
  "exam-impossible",
  "exam-started",
  "exam-work",
  "business-started",
  "business-done",
  "business-result",
  "sport-shots",
  "sport-champions",
  "sport-rep",
  "home-starting",
  "home-chore",
  "money-save",
  "money-pay",
  "default-habit",
  "default-dream",
]);

const isQuoteId = (id) => QUOTE_IDS.has(String(id || ""));

module.exports = { QUOTE_IDS, isQuoteId };
