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
  scheduleByDate: {
    "2026-12-24": ["9:30"],   // Christmas Eve: one class
    "2026-12-25": [],         // Christmas Day: no classes
    "2026-12-31": ["8:30", "9:30", "12:00"],   // New Year's Eve, from the Wodify calendar
    "2027-01-01": []          // New Year's Day: no classes
  },
  classMinutes: 60,
  // The "next class" countdown starts this many minutes before the day's first class.
  // Before that (and after the last class) the board shows the branded centerpiece.
  morningCountdownMinutes: 60,

  // Clock sound for every screen (see /whiteboard/sounds.html). A screen can pick its own in Clock settings.
  sound: "go-high",

  // The block on the board header. A day can set its own `cycle` to override it.
  cycle: "Rally Point",

  days: {
    "2026-12-21": {
      week: "W5",
      sections: [
        { name: "Warm up", min: 8, clock: { type: "down", min: 8 },
          blocks: [ { head: "4 minutes on any machine", items: ["Row, Bike, Ski or Tread"] },
                    { head: "Then Tabata, 4 minutes", items: ["Flutter Kicks", "20 seconds on, 10 seconds off"] } ] },
        { name: "Strength", min: 24, clock: { type: "down", min: 24 },
          transition: ["Load your bar in the rack", "Coach briefs the lift"],
          blocks: [ { head: "Shoulder to Overhead", items: ["4 sets of 4 reps", "4 sets of 2 reps"] } ],
          levels: [["1", "Shoulder Press or Push Press"], ["2", "Push Press or Push Jerk"], ["3", "Split Jerk"]] },
        { name: "Conditioning", min: 18, clock: { type: "up", cap: 18 },
          transition: ["Water break", "Grab a DB and a box", "Claim a machine"],
          blocks: [ { head: "For time", items: ["5 rounds:", "20 Alt DB Snatch @ 40/20", "10 Burpee Box Jumps @ 20\"", "Then 100/70 Calories (any machine)"] } ],
          levels: [["1", "Lighter DB and NP Burpee Plate Jumps"], ["2", "As written"], ["3", "DB @ 50/30 and Box @ 24\""]] }
      ]
    },

    "2026-12-22": {
      week: "W5",
      sections: [
        { name: "Warm up", min: 10, clock: { type: "down", min: 10 },
          blocks: [ { items: ["Knee Pulls", "Quad Pulls", "Heel Scoops", "Lunges", "High Knees", "Butt Kicks", "Inside Heel Taps (in place)", "Outside Heel Taps (in place)", "Broad Jumps"] } ] },
        { name: "Strength", min: 25, clock: { type: "emom", every: 300, rounds: 5 },
          transition: ["Load your bar in the rack", "Grab a KB", "Coach briefs the lunge"],
          blocks: [ { head: "Every 5 minutes for 5 rounds", items: ["10 Alt Back Rack Reverse Lunges", "20 Russian KB Swings"] } ],
          levels: [["1", "Alt DB Reverse Lunges and Russian Swings"], ["2", "As written"]] },
        { name: "Conditioning", min: 16, clock: { type: "emom", every: 60, rounds: 16 },
          transition: ["Water break", "Grab DBs and a rope", "Find a pull-up bar"],
          blocks: [ { head: "EMOM for 16 minutes", items: ["1: Max reps DB Front Squats @ 40/20", "2: Max reps Strict Pull-ups", "3: Max reps Double Unders", "4: Rest"] } ],
          levels: [["1", "Lighter DBs, Ring Rows, and Singles or Bike"], ["2", "As written"], ["3", "DBs @ 50/30"]] }
      ]
    },

    "2026-12-23": {
      week: "W5",
      sections: [
        { name: "Warm up", min: 6, clock: { type: "down", min: 6 },
          blocks: [ { head: "For effort", items: ["10/10 Small Arm Circles", "5/5 Big Arm Circles", "10 Banded External Rotations", "5 Burpees", "1 minute Row or Bike"] } ] },
        { name: "Strength A", min: 25, clock: { type: "down", min: 25 },
          transition: ["Set up your bench", "Find a spotter", "Coach briefs the lift"],
          blocks: [ { head: "Bench Press", items: ["Build to a heavy single for the day", "Then 1 set of max reps @ 75%", "Then 1 set of max reps @ 50%"] } ],
          levels: [["1", "Build to a heavy 5 reps before the drop sets"], ["2", "As written"]] },
        { name: "Strength B", min: 15, clock: { type: "up", cap: 15 },
          transition: ["Strip your bar", "Grab DBs and a band"],
          blocks: [ { head: "For quality", items: ["10/10 Banded Single Arm DB Bent Over Row", "20 DB Curls", "Max reps DB Front Raises"] } ],
          notes: "Rest until *fully recovered* between sets." }
      ]
    },

    "2026-12-24": {
      week: "W5",
      sections: [
        { name: "Warm up", min: 10, clock: { type: "down", min: 10 },
          blocks: [ { head: "6 minutes", items: ["Ski-lay"] },
                    { head: "Then 4 minutes of", items: ["8 DB Devils Press (light)", "16 Toe Touch Sit-ups"] } ] },
        { name: "Conditioning", min: 30, clock: { type: "down", min: 30 },
          transition: ["Coach briefs the cards", "Find a partner and a deck", "Load your bar @ 225/155", "Grab a DB @ 40/20"],
          blocks: [ { head: "Deck of cards, teams of 2", items: ["Diamonds: Toes to Bar or Knee Tucks", "Hearts: Push-ups", "Spades: DB STO @ 40/20", "Clubs: Deadlifts @ 225/155"] },
                    { head: "The rules", items: ["Red card: both partners do the reps", "Black card: only the one who drew it", "Face cards and Aces: 10 reps", "Joker: 2km Echo Bike, shared as a team"] } ],
          notes: "As many cards as possible in *30 minutes*. Partners take turns drawing. Score is *total cards* completed." }
      ]
    },

    "2026-12-26": {
      week: "W5",
      sections: [
        { name: "Mystery workout", min: 60, clock: { type: "up" },
          blocks: [ { head: "Presented by Coach Ev", items: ["One more present to open", "Coach Ev wrapped it himself"] } ],
          notes: "The workout stays wrapped until *9:30 AM*. No peeking." }
      ]
    }
  }
};
