// fakeData.js
export const fakeConversations = [
  {
    _id: "c1",
    issue: {
      _id: "i1",
      title: "Road Block at Dublin Rd",
      status: "Open",
      description:
        "User reported a tree fallen across Dublin Road, blocking traffic.",
    },
    messages: [
      {
        _id: "m1",
        sender: "user",
        message: "The road is completely blocked!",
        createdAt: "2025-08-23 09:15",
      },
      {
        _id: "m2",
        sender: "admin",
        message: "Thanks, we have notified the council.",
        createdAt: "2025-08-23 09:30",
      },
      {
        _id: "m3",
        sender: "user",
        message: "Any ETA for clearing?",
        createdAt: "2025-08-23 09:45",
      },
    ],
  },
  {
    _id: "c2",
    issue: {
      _id: "i2",
      title: "Water Leak near Main Street",
      status: "In Progress",
      description:
        "Resident noticed water leaking from underground pipes near Main Street shops.",
    },
    messages: [
      {
        _id: "m1",
        sender: "user",
        message: "Water is flooding the pavement!",
        createdAt: "2025-08-22 20:10",
      },
      {
        _id: "m2",
        sender: "admin",
        message: "Engineer scheduled for tomorrow morning.",
        createdAt: "2025-08-22 21:05",
      },
      {
        _id: "m3",
        sender: "user",
        message: "Thanks for the quick response!",
        createdAt: "2025-08-22 21:30",
      },
    ],
  },
  {
    _id: "c3",
    issue: {
      _id: "i3",
      title: "Broken Streetlight",
      status: "Resolved",
      description:
        "Streetlight outside house #45 was flickering, now repaired by ESB team.",
    },
    messages: [
      {
        _id: "m1",
        sender: "user",
        message: "Streetlight has been out for a week.",
        createdAt: "2025-08-20 18:05",
      },
      {
        _id: "m2",
        sender: "admin",
        message: "Maintenance crew fixed it today.",
        createdAt: "2025-08-21 10:15",
      },
      {
        _id: "m3",
        sender: "user",
        message: "Yes, it’s working now. Thank you!",
        createdAt: "2025-08-21 12:00",
      },
    ],
  },
];
