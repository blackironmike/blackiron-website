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
    "2026-11-30": {
      week: "W2",
      sections: [
        { name: "Warm up", min: 7, clock: { type: "down", min: 7 },
          blocks: [ { head: "For effort", items: ["10/8 Calories (any machine)", "7/7/7 T/W/Y", "7 Arnold Press", "10 Air Squats", "5 Jumping Pull-ups"] } ] },
        { name: "Strength", min: 15, clock: { type: "emom", every: 180, rounds: 5 },
          transition: ["Load your bar", "Grab a light DB pair", "Coach briefs the row"],
          blocks: [ { head: "Every 3 minutes for 5 rounds", items: ["6 to 10 reps Barbell Bent Over Rows", "12 to 15 DB Lateral Raises"] } ],
          levels: [["All", "As written"]] },
        { name: "Conditioning", min: 20, clock: { type: "amrap", min: 20 },
          transition: ["Water break", "Grab your DBs", "Claim a machine and a pull-up spot"],
          blocks: [ { head: "AMRAP in 20 minutes", items: ["20/16 Calories (any machine)", "10 DB Thrusters @ 40/20", "10 Burpee Pull-ups"] } ],
          levels: [["1", "16/12 Calories, lighter DBs, 10 no push-up Burpees + 10 Ring Rows"], ["2", "As written"], ["3", "DBs @ 50/30"]] }
      ]
    },

    "2026-12-01": {
      week: "W2",
      sections: [
        { name: "Warm up", min: 10, clock: { type: "down", min: 10 },
          blocks: [ { head: "4 minute Tabata", items: ["Heel Taps (aka Penguins)"] },
                    { head: "Then 6 minutes of", items: ["10 Good Mornings", "10 Alt Heel Scoops", "10 Alt Reverse Lunges", "10 Alt World's Greatest Stretch"] } ] },
        { name: "Strength", min: 16, clock: { type: "up", cap: 16 },
          transition: ["Load your bar", "Grab a DB", "Coach briefs the hinge"],
          blocks: [ { head: "5 rounds for quality", items: ["10 Barbell Good Mornings", "8/8 Split Leg DB RDL"] } ],
          levels: [["1", "BW or Plate Good Mornings"], ["2", "As written"]] },
        { name: "Conditioning", min: 24, clock: { type: "up", cap: 24 },
          transition: ["Water break", "Grab your KB", "Find your shuttle lane"],
          blocks: [ { head: "10 rounds for time", items: ["15 Russian KB Swings @ 53/35", "2 x 50' Shuttle Run (inside)", "15 Sit-ups"] } ],
          levels: [["1", "Lighter KB"], ["2", "As written"], ["3", "KB @ 70/53 and Plate Press Sit-ups @ 25/15"]] }
      ]
    },

    "2026-12-02": {
      week: "W2",
      sections: [
        { name: "Warm up", min: 10, clock: { type: "down", min: 10 },
          blocks: [ { head: "5 minutes of", items: ["100m (+/-) Row-ling with a Burpee penalty"] },
                    { head: "Then 5 minutes of", items: ["Double Under practice"] } ] },
        { name: "Strength", min: 16, clock: { type: "up", cap: 16 },
          transition: ["Grab your DBs and a bench", "Find your spot", "Coach briefs the press"],
          blocks: [ { head: "4 to 5 rounds for quality", items: ["12 Alt DB Piston Press", "12 DB Rollover Extensions"] } ] },
        { name: "Conditioning", min: 20, clock: { type: "up", cap: 20 },
          transition: ["Water break", "Grab a rope and a wall ball", "Find your pull-up spot"],
          blocks: [ { head: "4 rounds for time", items: ["60 Double Unders", "400m Run", "20 Wall Balls @ 20/14", "10 Strict Pull-ups"] } ],
          levels: [["1", "Singles, 1km Bike, lighter Wall Balls or Air Squats, Banded Pull-ups"], ["2", "As written"]] }
      ]
    },

    "2026-12-03": {
      week: "W2",
      sections: [
        { name: "Warm up", min: 10, clock: { type: "down", min: 10 },
          blocks: [ { head: "5 minutes on any machine", items: ["Row, Bike, Ski or Tread"] },
                    { head: "Then 5 minutes of", items: ["10 KB Goblet Squats", "10 Alt Reverse Lunges", "30 second Plank and Arch Holds"] } ] },
        { name: "Strength", min: 35, clock: { type: "emom", every: 300, rounds: 7 },
          transition: ["Load your bar in the rack", "Set your box"],
          blocks: [ { head: "Every 5 minutes for 7 rounds", items: ["3 Back Squats", "6/6 Strict Box Step-ups"] } ],
          levels: [["All", "As written"]] },
        { name: "Conditioning", min: 15, clock: { type: "down", min: 15 },
          transition: ["Find your team", "Claim a rower"],
          blocks: [ { head: "Team Row", items: ["As far as possible in 15 minutes (meters)"] } ],
          notes: "Teams of 2 to 3, with *one person rowing at a time*.",
          levels: [["All", "As written"]] }
      ]
    },

    "2026-12-04": {
      week: "W2",
      sections: [
        { name: "Warm up", min: 10, clock: { type: "down", min: 10 },
          blocks: [ { head: "5 minutes", items: ["Ski-lay"] },
                    { head: "Then 5 minutes of", items: ["5 DB Devils Press (light)", "10 DB Squats"] } ] },
        { name: "Strength", min: 20, clock: { type: "down", min: 20 },
          transition: ["Load your bar in the rack", "Coach briefs the press"],
          blocks: [ { head: "Shoulder Press", items: ["5 sets of 3 reps"] },
                    { head: "Then Push Press", items: ["1 set of max reps"] } ],
          notes: "Push press uses the *top set from your shoulder press*." },
        { name: "AMRAP", min: 7, clock: { type: "amrap", min: 7 },
          transition: ["Water break", "Load your bar @ 115/85", "Set your spot"],
          blocks: [ { head: "AMRAP in 7 minutes", items: ["7 GTO @ 115/85", "7 Burpees over the bar"] } ],
          notes: "Scored on its own. Then *rest 3 minutes* before the For time.",
          levels: [["1", "Plate GTO @ 45/25, Burpees to the plate"], ["2", "As written"], ["3", "Barbell @ 135/95"]] },
        { name: "For time", min: 8, clock: { type: "up" },
          transition: ["Rest 3 minutes", "Set up your box", "Grab a pull-up spot"],
          blocks: [ { head: "For time", items: ["21 Box Jump overs @ 20\"", "21 Front Squats @ 115/85", "21 Toes to Bar"] } ],
          notes: "Scored on its own, separate from the AMRAP.",
          levels: [["1", "Box Step Overs, KB Goblet Squats @ 53/35, Toe Touch Sit-ups"], ["2", "As written"], ["3", "Barbell @ 135/95, Box @ 24\", GHD Sit-ups"]] }
      ]
    },

    "2026-12-05": {
      week: "W2",
      sections: [
        { name: "Warm up", min: 10, clock: { type: "down", min: 10 },
          blocks: [ { items: ["100m Shuttle Run", "Knee Pulls", "Quad Pulls", "Heel Scoops", "Lunges", "Leg Swings", "High Knees", "Butt Kicks", "Inside Heel Taps (in place)", "Outside Heel Taps (in place)", "100m Shuttle Run"] } ] },
        { name: "Strength", min: 15, clock: { type: "emom", every: 180, rounds: 5 },
          transition: ["Load your bar in the rack", "Grab a DB"],
          blocks: [ { head: "Every 3 minutes for 5 rounds", items: ["10 Alt Back Rack Lunges", "12 Alt DB Pull Throughs"] } ],
          levels: [["All", "As written"]] },
        { name: "Conditioning", min: 20, clock: { type: "up", cap: 20 },
          transition: ["Water break", "Find your lane", "Shoes tied for the mile"],
          blocks: [ { head: "4 rounds for time", items: ["100m Shuttle Run", "25' Walking Lunge", "15 Push-ups", "3 Wall Walks", "25' Walking Lunge"] },
                    { head: "Then", items: ["1 mile Run"] } ],
          levels: [["1", ".25km Bike, Modified Push-ups"], ["2", "As written"]] }
      ]
    }
  }
};
