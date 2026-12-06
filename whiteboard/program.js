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
    "2026-12-07": {
      week: "W3",
      sections: [
        { name: "Warm up", min: 10, clock: { type: "down", min: 10 },
          blocks: [ { head: "5 minutes on any machine", items: ["Row, Bike, Ski or Tread"] },
                    { head: "Then 5 minutes of", items: ["10 Alt World's Greatest Stretch", "5 Burpees into a Squat", "10 Air Squats", "10 Alt Reverse Lunges with a Reach"] } ] },
        { name: "Strength", min: 30, clock: { type: "down", min: 30 },
          transition: ["Load your bar in the rack", "Find your front rack", "Coach briefs the lift"],
          blocks: [ { head: "Front Squat", items: ["A) 3 sets of 7 reps", "B) 3 sets of 5 reps", "C) 3 sets of 3 reps"] } ],
          notes: "Rest *30 seconds* between sets and *3 minutes* between blocks (A/B/C)." },
        { name: "Conditioning", min: 9, clock: { type: "amrap", min: 9 },
          transition: ["Water break", "Grab your DBs"],
          blocks: [ { head: "AMRAP in 9 minutes, 3-6-9…", items: ["DB Front Squats @ 40/20", "Burpees over the DB"] } ],
          levels: [["1", "Air Squats and Burpees"], ["2", "As written"], ["3", "DBs @ 50/30"]] }
      ]
    },

    "2026-12-08": {
      week: "W3",
      sections: [
        { name: "Warm up", min: 8, clock: { type: "down", min: 8 },
          blocks: [ { head: "For effort", items: ["8/6 Calorie Row", "10 Push-up to Pike", "10 no push-up Burpees", "20 second Dead Hang"] } ] },
        { name: "Strength", min: 20, clock: { type: "emom", every: 240, rounds: 5 },
          transition: ["Grab a KB pair", "Find a pull-up spot and a dip station", "Coach briefs the Z press"],
          blocks: [ { head: "Every 4 minutes for 5 rounds", items: ["10 to 12 Alt KB Z Press", "5 to 8 Strict Chin-ups", "8 to 10 Dips"] } ],
          levels: [["1", "Banded Chin-ups or Ring Rows, Bench Dips"], ["2", "As written"], ["3", "Weighted Chin-ups, Ring Dips"]] },
        { name: "Conditioning", min: 16, clock: { type: "amrap", min: 16 },
          transition: ["Water break", "Find your partner", "Claim a machine and grab a DB"],
          blocks: [ { head: "In teams of 2, AMRAP in 16 minutes", items: ["16/12 Calories (any machine)", "8 DB Hang Clean and Press @ 40/20 (4/4)", "8 Sit-ups"] } ],
          notes: "*You go, I go.* One partner completes a full round while the other rests.",
          levels: [["1", "Lighter DB"], ["2", "As written"], ["3", "KB Clean and Press @ 53/35"]] }
      ]
    },

    "2026-12-09": {
      week: "W3",
      sections: [
        { name: "Warm up", min: 8, clock: { type: "down", min: 8 },
          blocks: [ { head: "8 minutes of", items: ["8 Alt Plank Toe Touch", "16 Mountain Climbers", "8 Alt Reverse Lunges", "30 second Jump Rope"] } ] },
        { name: "Strength", min: 16, clock: { type: "up", cap: 16 },
          transition: ["Grab your DBs", "Find 40 feet of floor", "Coach briefs the Jefferson curl"],
          blocks: [ { head: "4 to 5 rounds", items: ["8 DB Jefferson Curls", "12 Alt DB Pull Throughs", "40' DB Walking Lunges"] } ],
          levels: [["1", "Bodyweight on the Walking Lunges"], ["2", "As written"]] },
        { name: "Conditioning", min: 24, clock: { type: "emom", every: 60, rounds: 24 },
          transition: ["Water break", "Grab a rope, your DBs and a KB", "Find your shuttle lane"],
          blocks: [ { head: "EMOM for 24 minutes", items: ["1: Max reps Double Unders", "2: Max reps DB Floor Press @ 40/20", "3: 100m Shuttle Run", "4: Max reps Russian KB Swings @ 53/35"] } ],
          levels: [["1", "Singles, lighter weights, .25km Bike"], ["2", "As written"], ["3", "DBs @ 50/30 and KB @ 70/53"]] }
      ]
    },

    "2026-12-10": {
      week: "W3",
      sections: [
        { name: "Warm up", min: 4, clock: { type: "tabata", work: 20, rest: 10, rounds: 8 },
          blocks: [ { head: "Tabata: 20 on, 10 off x 8 rounds", items: ["L-Sit Hold"] } ],
          notes: "All from the rig.",
          levels: [["1", "Rig Hang"], ["2", "Knee Tuck Hang"], ["3", "As written"]] },
        { name: "Strength", min: 30, clock: { type: "down", min: 30 },
          transition: ["Set a bar in the rack for rows", "Grab your DBs", "Coach briefs the three pieces"],
          blocks: [ { head: "3 rounds of", items: ["8 to 12 Barbell Inverted Rows", "12 to 16 DB Curls"] },
                    { head: "Then 1 round of", items: ["Max reps Barbell Inverted Rows", "Max reps DB Curls"] },
                    { head: "Then 3 rounds of", items: ["Max reps Strict Pull-ups", "Max reps DB Shoulder Press"] } ] },
        { name: "Conditioning", min: 20, clock: { type: "down", min: 20 },
          transition: ["Water break", "Pick your machine or head out for a jog"],
          blocks: [ { head: "Zone 2 steady state", items: ["Choose one: Row, Bike, Ski or Jog"] } ],
          notes: "*Conversational pace.* You should be able to hold a full conversation the entire time. No intervals, no pushing." }
      ]
    },

    "2026-12-11": {
      week: "W3",
      sections: [
        { name: "Warm up", min: 8, clock: { type: "down", min: 8 },
          blocks: [ { head: "Jog 400m or Bike 1km, then coach led", items: ["2 rounds: 5 Clean Extensions, 5 Clean Pulls", "2 rounds: 5 Hang PWR Cleans, 5 Front Squats", "5 PWR Cleans + Front Squat"] } ] },
        { name: "Strength", min: 20, clock: { type: "emom", every: 60, rounds: 20 },
          transition: ["Load your bar", "Clear your space", "Coach briefs the clean"],
          blocks: [ { head: "EMOM for 10 minutes", items: ["PWR Clean + Front Squat"] },
                    { head: "Then EMOM for 10 minutes", items: ["Hang Clean"] } ],
          levels: [["1", "Keep it light and work from the hang on both"], ["2", "As written"]] },
        { name: "Conditioning", min: 20, clock: { type: "up", cap: 20 },
          transition: ["Water break", "Load your bar @ 155/105", "Find a pull-up spot"],
          blocks: [ { head: "For time", items: ["800m Run", "5 rounds: 5 Cleans @ 155/105, 10 Toes to Bar", "800m Run"] } ],
          levels: [["1", "600m Run or 1.5km Bike, lighter barbell, Toe Touch Sit-ups"], ["2", "As written (PWR or Squat)"], ["3", "Squat Cleans @ 185/125"]] }
      ]
    },

    "2026-12-12": {
      week: "W3",
      sections: [
        { name: "Warm up", min: 7, clock: { type: "down", min: 7 },
          blocks: [ { head: "Row-ling", items: ["100m (+/-) with a Burpee penalty"] } ],
          notes: "Last day for the *toy drop*. Everything goes to Toys for Tots after class." },
        { name: "Strength", min: 30, clock: { type: "down", min: 30 },
          transition: ["Set up your bench", "Load your bar", "Coach briefs the lift"],
          blocks: [ { head: "Bench Press", items: ["A) 5 sets of 5 reps @ 75%", "B) 3 sets of 3 reps @ 85%", "C) Max reps @ 50%"] } ],
          notes: "Rest *30 seconds* between sets and *3 minutes* between blocks (A/B/C)." },
        { name: "Conditioning", min: 10, clock: { type: "up", cap: 10 },
          transition: ["Water break", "Grab a wall ball", "Find your wall"],
          blocks: [ { head: "For time", items: ["50 Wall Balls @ 20/14", "30 Burpees", "10 Wall Walks"] } ],
          levels: [["1", "Air Squats, no push-up Burpees and Inch Worms"], ["2", "As written"]] }
      ]
    }
  }
};
