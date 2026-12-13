/* ==========================================================================
   BLACK IRON COACH BOARD: the week's programming.

   One entry per date. Each day is a list of sections, played in order.
   Each section sets its own clock, so the coach can press play and go.

   Clock types (all times in seconds unless the name says min):
     { type: "down",  min: 10 }                  count down
     { type: "up",    cap: 15 }                  count up, stops at the cap (minutes)
     { type: "up" }                              count up, no cap
     { type: "emom",  every: 150, rounds: 6 }    every 2:30 for 6 rounds
     { type: "amrap", min: 10 }                  count down, labelled AMRAP
     { type: "tabata", work: 20, rest: 10, rounds: 8 }   work/rest intervals
     { type: "tabata", ..., sets: 2, setRest: 60 }       two blocks back to back, a minute between

   Every class is one hour. Time the sections don't use becomes prep time at
   the start of each section after the warm-up (it runs on that section's
   screen, then its own clock starts), plus a cool-down of up to 5 minutes, so
   Auto clock runs the whole class and finishes on the hour. Optional per section:
     transition: ["Grab a box", "Water break"]   what its prep time says
   Per day (or for the whole program): transitions: false   turns them off.

   Text shortcuts: *word* = Forge yellow.
   ========================================================================== */

window.COACH_PROGRAM = {
  timezone: "America/Chicago",

  // Class start times by weekday (Monday = 1 ... Sunday = 0). Each class runs 60 minutes.
  schedule: {
    1: ["5:15", "6:15", "9:30", "12:00", "16:30", "17:30", "18:30"],
    2: ["5:15", "6:15", "9:30", "12:00", "16:30", "17:30"],
    3: ["5:15", "6:15", "9:30", "12:00", "16:30", "17:30", "18:30"],
    4: ["5:15", "6:15", "9:30", "12:00", "16:30", "17:30"],
    5: ["5:15", "6:15", "9:30", "12:00", "16:30", "17:30", "18:30"],
    6: ["9:30"],
    0: []
  },
  // One-off days that don't follow the weekly schedule (holidays). The date
  // wins over its weekday. An empty list means no classes that day.
  scheduleByDate: {},
  classMinutes: 60,
  // The "next class" countdown starts this many minutes before the day's first class.
  // Before that (and after the last class) the board shows the branded centerpiece.
  morningCountdownMinutes: 60,

  // Clock sound for every screen (see /whiteboard/sounds.html). A screen can pick its own in Clock settings.
  sound: "go-high",

  // The block on the board header. A day can set its own `cycle` to override it.
  cycle: "Rally Point",

  days: {
    "2026-12-14": {
      week: "W4",
      sections: [
        { name: "Warm up", min: 10, clock: { type: "down", min: 10 },
          blocks: [ { head: "5 minutes on any machine", items: ["Row, Bike, Ski or Tread"] },
                    { head: "Then 5 minutes of", items: ["10 Plate GTO", "5 Burpees into a Squat", "20 Mountain Climbers", "10 Squats"] } ] },
        { name: "Strength", min: 30, clock: { type: "down", min: 30 },
          transition: ["Load your bar in the rack", "Coach briefs the lift"],
          blocks: [ { head: "Back Squat", items: ["A) 3 sets of 7 reps", "B) 3 sets of 5 reps", "C) 3 sets of 3 reps"] } ],
          notes: "Rest *30 seconds* between sets and *3 minutes* between blocks (A/B/C)." },
        { name: "Conditioning", min: 10, clock: { type: "up", cap: 10 },
          transition: ["Water break", "Load your bar @ 115/85", "Grab a rope"],
          blocks: [ { head: "For time", items: ["21 GTO @ 115/85", "90 Double Unders", "15 GTO", "60 Double Unders", "9 GTO", "30 Double Unders"] } ],
          notes: "Ground to overhead (GTO) can be a *Clean and Jerk* or a *Snatch*.",
          levels: [["1", "Lighter barbell or Plate GTO, and Singles"], ["2", "As written"], ["3", "Barbell @ 135/95"]] }
      ]
    },

    "2026-12-15": {
      week: "W4",
      sections: [
        { name: "Warm up", min: 10, clock: { type: "down", min: 10 },
          blocks: [ { head: "In partners, AMCAP in 10 minutes", items: ["As many calories as possible"] } ],
          notes: "Partners only switch *when the coach says so*." },
        { name: "Conditioning", min: 40, clock: { type: "up", cap: 40 },
          blocks: [ { head: "20 rounds for time", items: ["5 Pull-ups", "10 Push-ups", "15 Air Squats", "*20/15 Calories (any machine)*"] } ],
          notes: "The calories are only done on *even rounds*.",
          levels: [["1", "14 to 16 rounds of Ring Rows, Modified Push-ups and Squats to a target"], ["2", "As written"]] },
        { name: "Mobility", min: 10, clock: { type: "down", min: 10 },
          blocks: [ { head: "10+ minutes", items: ["Foam Roll", "Stretch"] } ] }
      ]
    },

    "2026-12-16": {
      week: "W4",
      sections: [
        { name: "Warm up", min: 7, clock: { type: "down", min: 7 },
          blocks: [ { head: "For effort", items: ["7 no push-up Burpees", "7 KB Deadlifts", "7 Russian KB Swings", "21 second Jump Rope"] } ] },
        { name: "Strength & Conditioning", min: 25, clock: { type: "down", min: 25 },
          transition: ["Load your bar", "Clear space to burpee over it", "Coach briefs the deadlift"],
          blocks: [ { head: "20 minutes to establish", items: ["5 rep max Deadlift"] },
                    { head: "Then immediately, AMRAP in 5 minutes", items: ["Burpees over the bar"] } ],
          notes: "Everyone starts their burpees when the clock hits *5:00*. Every burpee adds *5 lbs* to your total." },
        { name: "Conditioning", min: 9, clock: { type: "tabata", work: 20, rest: 10, rounds: 8, sets: 2, setRest: 60 },
          transition: ["Strip your bar", "Grab a box and your DBs", "Water break"],
          blocks: [ { head: "Tabata A", items: ["Box Jump overs @ 24/20\""] },
                    { head: "Rest 1 minute, then Tabata B", items: ["DB Shoulder to Overhead @ 40/20"] } ],
          levels: [["1", "Plate Jump overs or Box Step overs, and lighter DBs"], ["2", "As written"], ["3", "Box @ 30/24\" and DBs @ 50/30"]] }
      ]
    },

    "2026-12-17": {
      week: "W4",
      sections: [
        { name: "Warm up", min: 10, clock: { type: "down", min: 10 },
          blocks: [ { items: ["Knee Pulls", "Quad Pulls", "Heel Scoops", "Lunges", "High Knees", "Butt Kicks", "Inside Heel Taps (in place)", "Outside Heel Taps (in place)", "Broad Jumps"] } ] },
        { name: "Conditioning", min: 18, clock: { type: "emom", every: 60, rounds: 18 },
          transition: ["Grab a wall ball", "Find your shuttle lane"],
          blocks: [ { head: "EMOM for 18 minutes", items: ["1: Max reps Sit-ups", "2: Max reps Wall Balls @ 20/14", "3: Max Shuttle Runs, 50' (inside)"] } ],
          notes: "Yes… *conditioning first*.",
          levels: [["1", "Air Squats"], ["2", "As written"]] },
        { name: "Strength", min: 20, clock: { type: "up", cap: 20 },
          transition: ["Water break", "Grab a heavy KB pair and light DBs", "Load the sled"],
          blocks: [ { head: "For effort", items: ["20 Alt KB Gorilla Rows (heavy)", "40' Sled Push (supah heavy)", "20 DB Reverse Fly (light)", "40' Broad Jumps"] } ],
          levels: [["1", "Russian KB Swings instead of Broad Jumps"], ["2", "As written"]] }
      ]
    },

    "2026-12-18": {
      week: "W4",
      sections: [
        { name: "Warm up", min: 7, clock: { type: "down", min: 7 },
          blocks: [ { head: "Row-ling", items: ["100m (+/-) with a Burpee penalty"] } ] },
        { name: "Strength", min: 20, clock: { type: "up", cap: 20 },
          transition: ["Grab your DBs and a bench", "Find a dip station and a band", "Coach briefs the press"],
          blocks: [ { head: "4 to 5 rounds", items: ["12 to 16 reps DB Bench Press", "Max reps Dips", "Max reps Banded Triceps Extensions"] } ],
          levels: [["1", "Bench Dips"], ["2", "As written"]] },
        { name: "Conditioning", min: 20, clock: { type: "up", cap: 20 },
          transition: ["Water break", "Find your partner", "Claim a machine and a heavy DB"],
          blocks: [ { head: "In teams of 2, for time", items: ["200/150 Calories (any machine)", "120 Partner DB Pull Throughs (heavy)"] } ],
          notes: "Pull throughs: stand *shoulder to shoulder*. The DB starts outside the left athlete, gets pulled through to the partner, then out to their right side, and back." }
      ]
    },

    "2026-12-19": {
      week: "W4",
      sections: [
        { name: "Mystery workout", min: 60, clock: { type: "up" },
          blocks: [ { head: "Presented by Coach Lawrence", items: ["AKA the Law Dawg", "From the firm of Ford and Ford"] } ],
          notes: "Sick and tired of being sick and tired? Call *1-800-LAW-DAWG*. He will get you stronger than ever." }
      ]
    }
  }
};
