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
  // Speakers shown in the Speakers section, in order. Edit in the admin panel.
  speakers: [
    {
      "name": "Lenaa",
      "photo": "/speakers/lenaa.jpg",
      "bio": "Film",
      "talkTitle": "",
      "talkDescription": "",
      "longBio": ""
    },
    {
      "name": "Sini Raj",
      "photo": "/speakers/sini-raj.jpg",
      "bio": "AI",
      "talkTitle": "",
      "talkDescription": "",
      "longBio": ""
    },
    {
      "name": "Nikhil Isaac",
      "photo": "/speakers/nikhil-isaac.jpg",
      "bio": "Finance",
      "talkTitle": "",
      "talkDescription": "",
      "longBio": ""
    },
    {
      "name": "Bashid Basheer",
      "photo": "/speakers/bashid-basheer.jpg",
      "bio": "Film",
      "talkTitle": "",
      "talkDescription": "",
      "longBio": ""
    },
    {
      "name": "Vysakh",
      "photo": "/speakers/vysakh.jpg",
      "bio": "Sports",
      "talkTitle": "",
      "talkDescription": "",
      "longBio": ""
    },
    {
      "name": "Akash Akhilesh",
      "photo": "/speakers/akash-akhilesh.jpg",
      "bio": "Entrepreneur",
      "talkTitle": "",
      "talkDescription": "",
      "longBio": ""
    },
    {
      "name": "Shibin R",
      "photo": "/speakers/shibin-r.jpg",
      "bio": "Entrepreneur",
      "talkTitle": "",
      "talkDescription": "",
      "longBio": ""
    },
    {
      "name": "Edwin Sajeev",
      "photo": "/speakers/edwin-sajeev.jpg",
      "bio": "Fitness",
      "talkTitle": "",
      "talkDescription": "",
      "longBio": ""
    },
    {
      "name": "Shabin Samsudheen",
      "photo": "/speakers/shabin-samsudheen.jpg",
      "bio": "Travel",
      "talkTitle": "",
      "talkDescription": "",
      "longBio": ""
    },
    {
      "name": "Preethi S",
      "photo": "/speakers/preethi-s.jpg",
      "bio": "Animal Shelter Founder",
      "talkTitle": "",
      "talkDescription": "",
      "longBio": ""
    }
  ],
};
