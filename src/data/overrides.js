// Editable event settings. The admin panel rewrites this file on save and
// commits it to GitHub, which triggers a Vercel redeploy. Keep this file in the
// same shape; the admin API checks the values before writing.
export const siteOverrides = {
  eventInfo: {
    date: "Wednesday, 16 December 2026",
    time: "10:00 AM – 1:20 PM",
    venue: "BSH",
    contactEmail: "tedxjectcr@gmail.com",
    upiId: "tedxjec@upi",
  },
  // ISO format with the IST offset. Empty string hides the countdown.
  earlyBirdEndsAt: "2026-12-07T23:59:59+05:30",
  // Price per tier id, e.g. "₹600". Must match the format the API accepts.
  tierPrices: {
    "early-bird": "₹600",
    normal: "₹800",
  },
};
