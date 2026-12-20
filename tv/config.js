/* ==========================================================================
   BLACK IRON TV: the only file you edit.

   The page at /tv reads this file, works out today's date in Frisco, and
   builds the deck. Push a change and every TV picks it up within about ten
   minutes, at the end of whatever panel it is showing. No restart needed.

   Text shortcuts, usable in any text field:
     *word*   Forge yellow
     ~word~   outlined lettering (the site's solid-interior outline)

   Panel fields every type understands:
     id        short unique name, used in /tv?panel=id and on /tv/preview
     type      which layout to draw (see README for the list)
     seconds   how long it stays up (defaults to defaultSeconds)
     from      first day it shows, "YYYY-MM-DD" (optional)
     until     last day it shows, "YYYY-MM-DD" (optional). It is gone the
               morning after.
     cycle     true = only shows while the cycle below is running
     status    "draft" = never on the TVs, only on /tv/preview
   ========================================================================== */

window.TV_CONFIG = {
  // Bump this whenever you edit. It shows in the bottom-left corner of every
  // TV, so you can tell at a glance if a screen is stuck on an old version.
  version: "2026-12-20.2",

  timezone: "America/Chicago",
  defaultSeconds: 10,

  // A live clock in the same spot on every panel, always Frisco time.
  //   "corner"  top right, mirroring the anvil in the bottom-right corner
  //   "footer"  bottom center, on the footer line
  //   "tab"     big, hanging from the top bar at top right
  //   "off"     no clock
  // Try one on /tv/preview with the Clock buttons, or /tv?clock=tab.
  clock: "corner",

  /* ----------------------------------------------------------------------
     THE CYCLE
     Week dates come from `start`. You type labels, not dates.
     phase: intro | test | build | deload drive the phase colors.
     Rally Point uses "rally", which draws every week in Forge.
     ---------------------------------------------------------------------- */
  cycle: {
    name: "Rally Point",
    titleLines: ["Rally", "~Point~"],
    tagline: "Eight weeks. Six teams. ~One gym.~",
    start: "2026-11-23",
    end: "2027-01-17",
    lifts: ["Show up", "Bring your people", "Carry your team"],
    weeks: [
      { label: "Week 1", phase: "rally", note: "Kickoff • Friends & Family" },
      { label: "Week 2", phase: "rally" },
      { label: "Week 3", phase: "rally", note: "Toy drop ends Sat Dec 12" },
      { label: "Week 4", phase: "rally", note: "Mystery workout Sat Dec 19" },
      { label: "Week 5", phase: "rally", note: "Travel • Double active pts" },
      { label: "Week 6", phase: "rally", note: "Last WOD of 2026" },
      { label: "Week 7", phase: "rally" },
      { label: "Week 8", phase: "rally", note: "Finale • Grand opening" }
    ]  },

  /* Shared footers. Panels pick one with footer: "cycle" | "brand" | "chips". */
  footers: {
    chips: ["Veteran-owned", "Frisco, TX", "Est. 2013"],
    cycle: "Eight weeks. Six teams. ~One gym.~",
    brand: "Everyday people. ~Everyday athletes.~"
  },

  /* ----------------------------------------------------------------------
     THE DECK, in play order
     ---------------------------------------------------------------------- */
  deck: [
    {
      id: "title", type: "title", seconds: 8, cycle: true, skull: "off",
      photo: { src: "/images/tv/photo-title.jpg", position: "62% 30%" }
    },

    {
      // Head Start: personal training at $100 a session instead of $120,
      // through Thursday, December 31. The wrapped-present panel. It plays
      // twice per loop (again as "head-start-2" further down) and comes
      // down on its own after the 31st.
      id: "head-start", type: "gift", seconds: 14, from: "2026-12-07", until: "2026-12-31", skull: "off",
      title: ["The gift that", "gets ~used.~"],
      save: "Save up to $240",
      sub: "Personal training • $100 a session, not $120 • Packs of 3, 6, or 12",
      cta: "For you or as a gift card. Ask Coach Mike.",
      ends: "2026-12-31"
    },

    {
      // Week 4 missions, from the Rally Point app. Comes down after Sunday.
      id: "w4-missions", type: "columns", seconds: 12, from: "2026-12-14", until: "2026-12-20", cycle: true,
      title: "Week 4 ~missions~",
      columns: [
        { heading: "Weekly challenge", items: ["Saturday’s mystery workout", "9:30 AM, Coach Lawrence", "Show up for 3 points"] },
        { heading: "Social challenge", items: ["Who inspires you most?", "Get a photo with them", "Post it for 3 points"] },
        { heading: "Keep moving", items: ["Show up 3 times, +3 bonus", "10,000 steps in a day", "Stretch 5 min after class", "Take a new class time"] }
      ],
      note: "Finish all six for the Clean Sweep, +5. Log them at blackironathletics.com/challenge"
    },

    {
      // Christmas week class times. Comes down after Saturday the 26th.
      id: "holiday-hours", type: "hours", seconds: 12, from: "2026-12-20", until: "2026-12-26", skull: "off",
      eyebrow: "Christmas week",
      title: ["Holiday", "~hours.~"],
      lead: "Open gym runs as usual all week, Christmas Day included. Class times below.",
      days: [
        { day: "Mon to Wed", big: "Normal", note: "Dec 21 to 23. Every class as usual." },
        { date: "2026-12-24", times: ["9:30 AM"], note: "One class. Christmas Eve." },
        { date: "2026-12-25", big: "Open gym", note: "No classes. Merry Christmas." },
        { date: "2026-12-26", times: ["9:30 AM"], note: "We are open. Coach Ev’s Anti-Christmas Eve workout." }
      ],
      footer: "chips"
    },

    {
      // New Year's week class times, from the Wodify calendar. Goes up Sunday the 27th, comes down after Saturday, January 2.
      id: "new-year-hours", type: "hours", seconds: 12, from: "2026-12-27", until: "2027-01-02", skull: "off",
      eyebrow: "New Year’s week",
      title: ["Holiday", "~hours.~"],
      lead: "Open gym runs as usual all week, New Year’s Day included. Class times below.",
      days: [
        { day: "Mon to Wed", big: "Normal", note: "Dec 28 to 30. Every class as usual." },
        { date: "2026-12-31", times: ["8:30 AM", "9:30 AM", "12:00 PM"], note: "No 5:15 or 6:15 AM. No evening classes." },
        { date: "2027-01-01", big: "Open gym", note: "No classes. Happy New Year." },
        { date: "2027-01-02", times: ["9:30 AM"], note: "Regular Saturday." }
      ],
      footer: "chips"
    },

    {
      // Week 5 missions, from the Rally Point app. Comes down after Sunday.
      id: "w5-missions", type: "columns", seconds: 12, from: "2026-12-21", until: "2026-12-27", cycle: true,
      title: "Week 5 ~missions~",
      columns: [
        { heading: "Weekly challenge", items: ["Coach Ev’s workout", "Saturday at 9:30 AM", "Show up for 3 points"] },
        { heading: "Social challenge", items: ["A travel week photo", "Stay active anywhere", "Post it for 3 points"] },
        { heading: "Keep moving", items: ["Show up 3 times, +3 bonus", "Active anywhere counts too", "10,000 steps in a day"] }
      ],
      note: "Travel week: Active anywhere points are doubled. Log it at blackironathletics.com/challenge"
    },

    {
      // Saturday's coach workout, the morning after Christmas. Comes down after Saturday.
      id: "coach-ev", type: "explainer", seconds: 14, from: "2026-12-21", until: "2026-12-26", skull: "off",
      eyebrow: "Saturday • December 26 • 9:30 AM",
      title: ["Anti-Christmas", "~Eve.~"],
      lead: "A workout by *Coach Ev*, for the morning after.",
      points: [
        { title: "Christmas Eve giveth", text: "Cookies, ham, pie, and a second plate of all three." },
        { title: "Coach Ev taketh away", text: "One class, one workout. He is not telling anyone what is in it." },
        { title: "Worth 3 points", text: "Showing up is this week’s weekly challenge. Stretchy pants allowed." }
      ],
      close: "All returns handled Saturday at 9:30 AM. No gift receipt needed.",
      photo: { src: "/images/team/coach-evan.webp", position: "50% 20%" }
    },

    {
      id: "timeline", type: "timeline", seconds: 10, cycle: true,
      eyebrow: "The road to January",
      headline: "8 Weeks",
      phases: "Kickoff • Toy Drop • Travel • New Year • Finale",
      note: ["Every class earns points for your team.",
             "Champions crowned January 17."]
    },

    {
      id: "rally-points", type: "spotlight", seconds: 10, cycle: true,
      chip: "How to score",
      title: ["Six teams.", "*One gym.*"],
      dateLine: "November 23 • January 17",
      sub: "Every point goes to your team.",
      cards: [
        { title: "Show up",          text: "2 points a class. It counts from your check-in." },
        { title: "Bring a guest",    text: "5 points. Your invite link gets them set up." },
        { title: "Stay active",      text: "2 points a day, anywhere. Snap a photo." }
      ],
      footer: "cycle",
      skull: "off"
    },

    {
      id: "rally-join", type: "qr", seconds: 9, cycle: true,
      title: ["Your team", "*is waiting.*"],
      list: ["Scan and sign in with your membership email",
             "Add your photo and why you train",
             "Meet your team and your coach"],
      qr: { src: "/images/tv/qr-rallypoint.svg", label: "Join Rally Point", above: true,
            caption: "blackironathletics.com/rallypoint",
            url: "https://www.blackironathletics.com/rallypoint" },
      footer: "cycle"
    },

    {
      // The live Rally Point standings, straight from /challenge/tv. It
      // refreshes itself, so this panel is always current.
      id: "leaderboard", type: "embed", seconds: 28, cycle: true, skull: "off",
      src: "/challenge/tv", label: "Rally Point leaderboard"
    },

    {
      // Head Start, second play in the loop. Keep it the same as "head-start".
      id: "head-start-2", type: "gift", seconds: 14, from: "2026-12-07", until: "2026-12-31", skull: "off",
      title: ["Get a", "head ~start.~"],
      save: "Save up to $240",
      sub: "Personal training • $100 a session, not $120 • Packs of 3, 6, or 12",
      cta: "For you or as a gift card. Ask Coach Mike.",
      ends: "2026-12-31"
    },

    {
      id: "grand-opening", type: "spotlight", seconds: 10, until: "2027-01-16",
      cycleLabel: false, skull: "off",
      chip: "Grand opening",
      starts: { date: "2027-01-16", time: "09:30" },
      countLabel: "Until the doors open",
      title: ["The new Black Iron.", "*Grand opening.*"],
      dateLine: "Saturday • January 16 • 9:30 AM",
      sub: "279 Main St • Suite 110 • Right next door.",
      images: ["/images/renderings/2026-08-01-new-gym-floor-rendering.jpg",
               "/images/renderings/2026-08-01-recovery-room-rendering.jpg"],
      footer: "brand"
    },

    {
      id: "mission", type: "statement", seconds: 8,
      lines: ["We help *everyday*", "*people* become *everyday*", "*athletes.*"],
      sub: "Forge the body. Guard the mind.",
      photo: { src: "/images/tv/photo-mission.jpg", position: "50% 35%" },
      skull: "off"
    },

    {
      id: "coaching", type: "offer", seconds: 10,
      eyebrow: "1-on-1 coaching",
      title: ["One coach.", "~One plan.~"],
      columns: [
        { heading: "Personal Training",
          items: ["1-on-1 sessions", "Programming built around you", "Monthly body composition scans"] },
        { heading: "Nutrition Coaching",
          items: ["Weekly check-ins with your coach", "Honest feedback", "Targets that adjust as life happens"] }
      ],
      cta: "Talk to your coach",
      photo: { src: "/images/tv/photo-coaching.jpg", position: "60% 35%" },
      footer: "chips",
      skull: "off"
    },

    {
      id: "fuelpath", type: "fuelpath", seconds: 10,
      title: ["Nutrition,", "*coached.*"],
      points: ["Personal macro targets for every phase",
               "Log food • scan barcodes • build streaks",
               "1-on-1 coach support and monthly scans"],
      ask: "Ask any coach how to get started",
      footer: "brand",
      skull: "off"
    },

    {
      id: "programs", type: "programs", seconds: 10,
      chips: ["Veteran-owned", "Est. 2013", { count: 3000, suffix: "+", text: "lives changed" }],
      title: ["Black *Iron*", "Athletics"],
      mission: "We help everyday people become everyday athletes.",
      cards: [
        { title: "Strength & Conditioning", text: ["Our flagship program", "The pride of our gym"],
          photo: { src: "/images/tv/card-strength.jpg", position: "50% 45%" } },
        { title: "Personal Training", text: ["1-on-1 custom", "programming"],
          photo: { src: "/images/tv/card-training.jpg", position: "50% 40%" } },
        { title: "FuelPath Nutrition", text: ["Coaching, habits", "and tracking"],
          photo: { src: "/images/tv/card-fuelpath.jpg", position: "50% 70%" } },
        { title: "Open Gym", text: ["7 days a week", "between classes"],
          photo: { src: "/images/tv/card-opengym.jpg", position: "60% 40%" } }
      ],
      footer: "chips",
      skull: "off"
    },

    {
      id: "review", type: "qr", seconds: 8,
      title: ["Love training", "*here?*"],
      body: "Tell Google. It takes about a minute, and it helps the next person in Frisco find their gym.",
      stars: 5,
      steps: ["Scan", "Tap the stars", "Say what you would tell a friend"],
      qr: { src: "/images/tv/qr-google-review.svg", label: "Leave a review",
            url: "https://g.page/r/CW6NUt8JAkafEBM/review" },
      photo: { src: "/images/tv/photo-review.jpg", position: "50% 30%" },
      footer: "brand",
      skull: "off"
    },

    {
      id: "links", type: "qr", seconds: 8,
      title: ["One scan.", "Everything *you*", "*need.*"],
      list: ["Book a free consultation", "Sign the waiver", "New here? Start here",
             "Leave us a Google review", "Class schedule and more"],
      qr: { src: "/images/tv/qr-links.svg", label: "Scan me", above: true,
            caption: "blackironathletics.com/links",
            url: "https://www.blackironathletics.com/links" },
      footer: "brand"
    }
  ]
};
