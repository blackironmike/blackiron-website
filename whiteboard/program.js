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
    "2026-12-31": ["8:30", "9:30", "12:00"],   // New Year's Eve, from the Wodify calendar
    "2027-01-01": [],         // New Year's Day: no classes, open gym only
    "2027-01-02": []          // New gym buildout: no classes, open gym only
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
    "2026-12-28": {
      week: "W6",
      sections: [
        { name: "Warm up", min: 6, clock: { type: "down", min: 6 },
          blocks: [ { items: ["30 second Jump Rope", "20 Air Squats", "10 Ball Slams", "10 Alt Worlds Greatest Stretch"] } ] },
        { name: "Drills", min: 4, clock: { type: "down", min: 4 },
          transition: ["Grab an empty bar", "Coach leads the drills"],
          blocks: [ { head: "Coach led, 3 to 5 reps of", items: ["Clean Extensions", "Clean Pulls", "Hang Power Cleans", "Front Squats", "Hang Squat Cleans"] } ] },
        { name: "Skill", min: 9, clock: { type: "emom", every: 60, rounds: 9 },
          transition: ["Add a little weight", "Coach briefs the EMOM"],
          blocks: [ { head: "EMOM for 9 minutes", items: ["1 Hang Clean + 3 Front Squats"] } ],
          levels: [["1", "3 DB Hang Cleans + 6 DB Front Squats"], ["2", "As written"]] },
        { name: "Strength", min: 18, clock: { type: "down", min: 18 },
          transition: ["Move your bar to the rack", "Coach briefs the lift"],
          blocks: [ { head: "Front Squat", items: ["Build to a heavy 3 reps"] } ],
          levels: [["1", "9 KB Goblet Squats every 3 minutes"], ["2", "As written"]] },
        { name: "Conditioning", min: 9, clock: { type: "up", cap: 9 },
          transition: ["Water break", "Bar to the floor @ 155/105", "Grab a rope"],
          blocks: [ { head: "For time", items: ["30 Front Squats @ 155/105", "30 Burpees Over the Bar", "30 Deadlifts", "90 Double Unders"] } ],
          levels: [["1", "Lighter barbell or DBs, and Singles"], ["2", "As written"], ["3", "Barbell @ 185/125"]] }
      ]
    },

    "2026-12-29": {
      week: "W6",
      sections: [
        { name: "Warm up", min: 10, clock: { type: "down", min: 10 },
          blocks: [ { items: ["Knee Pulls", "Quad Pulls", "Heel Scoops", "Lunges", "High Knees", "Butt Kicks", "Inside Heel Taps (in place)", "Outside Heel Taps (in place)", "Broad Jumps"] } ] },
        { name: "Conditioning A", min: 12, clock: { type: "amrap", min: 10 },
          transition: ["Grab a box", "Claim a machine", "Coach briefs all three parts"],
          blocks: [ { head: "AMRAP in 10 minutes", items: ["10 Box Jumps @ 24/20\"", "15 Push-ups", "20/16 Calories (any machine)"] } ],
          notes: "Rest *2 minutes*, then Part B." },
        { name: "Conditioning B", min: 23, clock: { type: "emom", every: 60, rounds: 20 },
          transition: ["Grab a wall ball @ 20/14", "Find a spot on the floor"],
          blocks: [ { head: "EMOM for 20 minutes", items: ["1: Max reps Sit-ups", "2: Max reps Wall Balls @ 20/14", "3: Max reps Medball Russian Twists", "4: Rest"] } ],
          notes: "Rest *3 minutes*, then Part C." },
        { name: "Conditioning C", min: 10, clock: { type: "up", cap: 10 },
          transition: ["Pick your lane: run, bike or row"],
          blocks: [ { head: "For time", items: ["Run 1 mile", "or Bike 5 km", "or Row 2000m"] } ] }
      ]
    },

    "2026-12-30": {
      week: "W6",
      sections: [
        { name: "Warm up", min: 8, clock: { type: "amrap", min: 8 },
          blocks: [ { head: "AMRAP in 8 minutes", items: ["10/10 Small Arm Circles", "5/5 Big Arm Circles", "10 Alt Worlds Greatest Stretch", "5/5/5 T/W/Y", "10 Arnold Press", "30 second Jump Rope"] } ] },
        { name: "Strength", min: 15, clock: { type: "down", min: 15 },
          transition: ["Grab a bench and DBs", "Coach briefs the press"],
          blocks: [ { head: "Seated DB Shoulder Press", items: ["5 sets of 10 to 15 reps"] } ] },
        { name: "Bodybuilding", min: 36, clock: { type: "emom", every: 720, rounds: 3 },
          transition: ["Keep your bench", "Grab a band"],
          blocks: [ { head: "First 12 minutes", items: ["12 to 16 DB Bench Press", "12 to 16 Banded Triceps OH Extension"] },
                    { head: "Second 12 minutes", items: ["12 to 16 Seated DB Curls", "12 to 16 Seated DB Fly"] },
                    { head: "Third 12 minutes", items: ["12 to 16 Seated DB Arnold Press", "12 to 16 DB Lateral Raises"] } ],
          notes: "*Max reps* on your last set of each before you move on." }
      ]
    },

    "2026-12-31": {
      week: "W6",
      sections: [
        { name: "Warm up", min: 10, clock: { type: "down", min: 10 },
          blocks: [ { items: ["10 Good Mornings", "10 KB Deadlifts", "5 Russian KB Swings", "10 Lunges (bodyweight)", "15 second Bike Sprint"] } ] },
        { name: "Strength", min: 20, clock: { type: "emom", every: 240, rounds: 5 },
          transition: ["Set a box in your rack", "Load your bar", "Coach briefs the box squat"],
          blocks: [ { head: "Every 4 minutes for 5 rounds", items: ["3 to 5 Box Squats", "5/5 Strict Box Step-ups"] } ],
          notes: "Go heavy, but *not to failure*." },
        { name: "Conditioning", min: 20, clock: { type: "tabata", work: 240, rest: 60, rounds: 4 },
          transition: ["Water break", "Grab a KB @ 53/35", "Find a pull-up bar"],
          blocks: [ { head: "4 rounds, 4 minutes on, 1 minute off", items: ["10 Russian KB Swings @ 53/35", "10 KB Lunges", "Max reps Strict Pull-ups", "100m Shuttle Run"] } ],
          levels: [["1", "Lighter KB and Banded Pull-ups or Ring Rows"], ["2", "As written"], ["3", "KB @ 70/53"]],
          notes: "Pick up where you left off each round. Score it as *one AMRAP*." }
      ]
    }
  }
};
