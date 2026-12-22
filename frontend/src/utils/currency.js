export function formatCurrency(amount, currency = "INR") {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return "";
  }
  const locale = currency === "INR" ? "en-IN" : "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(amount));
}
