// "₹18,900.00" -> 18900, anything unreadable -> null
const toPrice = (text) => {
  if (!text) return null;
  const num = parseFloat(String(text).replace(/[^\d.]/g, ""));
  return Number.isNaN(num) ? null : num;
};

module.exports = { toPrice };
