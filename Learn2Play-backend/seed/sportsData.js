// Reference data for the Sports collection (ER diagram: Sports, Indoor/Outdoor).
// Roadmaps are general guidance for the "professional roadmap" feature, written for this
// project. They are not an official pathway from any governing body.
const roadmap = (sport, b, i, a, p) => [
  { stage: `${sport} foundations`, level: "beginner", goals: b, typicalDurationWeeks: 8 },
  { stage: "Club and school level", level: "intermediate", goals: i, typicalDurationWeeks: 24 },
  { stage: "District and state competition", level: "advanced", goals: a, typicalDurationWeeks: 52 },
  { stage: "Professional pathway", level: "pro", goals: p, typicalDurationWeeks: 104 },
];

module.exports = [
  {
    name: "Football",
    slug: "football",
    type: "outdoor",
    aiAnalysisEnabled: true,
    description: "The world's most played team sport. Two teams of eleven try to score by getting the ball into the opposing goal.",
    rules: [
      "11 players per side, including one goalkeeper",
      "Two halves of 45 minutes",
      "Only the goalkeeper may handle the ball, inside their own penalty area",
      "Offside: an attacker may not be nearer the goal line than both the ball and the second-last defender when the ball is played to them",
      "Fouls are punished with free kicks or penalties; yellow and red cards for misconduct",
    ],
    keySkills: [
      { name: "Passing", description: "Short and long passing with both feet, weight and accuracy" },
      { name: "First touch", description: "Receiving the ball under pressure and setting up the next action" },
      { name: "Dribbling", description: "Close control, change of pace and direction" },
      { name: "Shooting", description: "Instep drive, placement and volleys" },
      { name: "Defending", description: "Body shape, jockeying and timing of tackles" },
    ],
    roadmap: roadmap(
      "Football",
      ["Ball mastery drills daily", "Pass and receive with both feet", "Understand the basic laws of the game"],
      ["Join a club or school team", "Play a fixed position and learn its role", "Build aerobic base and agility"],
      ["Trials for district or state squads", "Video analysis of own matches", "Position-specific strength programme"],
      ["Academy or professional club trials", "Scouting showreel and stats profile", "Coaching licence or sports science support"]
    ),
  },
  {
    name: "Cricket",
    slug: "cricket",
    type: "outdoor",
    aiAnalysisEnabled: false,
    description: "A bat-and-ball game between two teams of eleven, played in Test, One Day and T20 formats.",
    rules: [
      "11 players per side; one team bats while the other bowls and fields",
      "An over is six legal deliveries",
      "A batter can be out bowled, caught, LBW, run out, stumped and in other ways",
      "Runs are scored by running between wickets or hitting boundaries (4 or 6)",
    ],
    keySkills: [
      { name: "Batting technique", description: "Stance, grip, front-foot and back-foot shots" },
      { name: "Bowling action", description: "Run-up, load, release and follow-through for pace or spin" },
      { name: "Fielding", description: "Ground fielding, catching and throwing accuracy" },
      { name: "Game awareness", description: "Reading conditions, field placements and match situations" },
    ],
    roadmap: roadmap(
      "Cricket",
      ["Learn grip, stance and the straight drive", "Develop a legal, repeatable bowling action", "Basic catching drills"],
      ["Play for a school or club XI", "Net sessions three times a week", "Specialise as batter, bowler or all-rounder"],
      ["District and state age-group selection", "Video review of technique", "Fitness: sprint, yo-yo and strength tests"],
      ["State or first-class trials", "Performance stats portfolio", "Work with specialist coaches"]
    ),
  },
  {
    name: "Tennis",
    slug: "tennis",
    type: "outdoor",
    aiAnalysisEnabled: false,
    description: "A racket sport played singles or doubles, where players hit a ball over a net into the opponent's court.",
    rules: [
      "Points go 15, 30, 40, game; a set is won at six games with a two-game lead (or a tie-break)",
      "The server gets two attempts to land a serve in the diagonal service box",
      "The ball may bounce at most once before it is returned",
    ],
    keySkills: [
      { name: "Serve", description: "Toss, trophy position, pronation and placement" },
      { name: "Forehand", description: "Grip, unit turn, contact point and topspin" },
      { name: "Backhand", description: "One- or two-handed technique and slice" },
      { name: "Footwork", description: "Split-step, recovery and open-stance movement" },
    ],
    roadmap: roadmap(
      "Tennis",
      ["Consistent rally from the baseline", "Learn the continental grip serve", "Scoring and court etiquette"],
      ["Club ladder and school matches", "Develop a weapon shot", "Point construction drills"],
      ["Ranked junior or open tournaments", "Match charting and video review", "Periodised fitness"],
      ["National ranking events and ITF/college pathway", "Travel and tournament schedule planning", "Full support team"]
    ),
  },
  {
    name: "Table Tennis",
    slug: "table-tennis",
    type: "indoor",
    aiAnalysisEnabled: false,
    description: "A fast indoor racket sport played on a table divided by a net, where spin and reflexes decide points.",
    rules: [
      "Games are played to 11 points, with a two-point lead",
      "Service changes every two points (every point at 10-10)",
      "The serve must be tossed at least 16 cm and struck behind the end line",
    ],
    keySkills: [
      { name: "Forehand loop", description: "Generating topspin against backspin and block" },
      { name: "Service", description: "Spin variation and short, low serves" },
      { name: "Footwork", description: "Side-to-side shuffle and pivot" },
      { name: "Receive", description: "Reading spin and pushing, flicking or blocking" },
    ],
    roadmap: roadmap(
      "Table Tennis",
      ["Forehand and backhand drive", "Basic backspin serve", "Push rallies"],
      ["Club league play", "Loop against backspin", "Third-ball attack patterns"],
      ["State ranking tournaments", "Multi-ball training and video review", "Agility and reaction training"],
      ["National ranking events", "Training camp or academy", "Equipment and tactical specialisation"]
    ),
  },
  {
    name: "Basketball",
    slug: "basketball",
    type: "indoor",
    aiAnalysisEnabled: false,
    description: "A team sport of five per side where points are scored by shooting the ball through the opponent's hoop.",
    rules: ["Five players per side", "Field goals score 2 or 3 points; free throws 1", "Dribbling is required to move with the ball"],
    keySkills: [
      { name: "Shooting", description: "Form, arc and release" },
      { name: "Ball handling", description: "Crossovers and protecting the dribble" },
      { name: "Defence", description: "Stance, slides and help positioning" },
    ],
    roadmap: roadmap(
      "Basketball",
      ["Form shooting close to the hoop", "Both-hand dribbling", "Basic rules"],
      ["School and club teams", "Pick-and-roll reads", "Conditioning"],
      ["State tournaments", "Film study", "Strength and vertical programme"],
      ["College or pro trials", "Highlight reel", "Specialist coaching"]
    ),
  },
  {
    name: "Swimming",
    slug: "swimming",
    type: "indoor",
    aiAnalysisEnabled: false,
    description: "Racing through water using freestyle, backstroke, breaststroke and butterfly.",
    rules: ["Each stroke has rules for arm and leg action", "False starts lead to disqualification", "Turns must touch the wall"],
    keySkills: [
      { name: "Body position", description: "Horizontal alignment to reduce drag" },
      { name: "Catch", description: "Early vertical forearm" },
      { name: "Turns and starts", description: "Streamline, flip turns and dives" },
    ],
    roadmap: roadmap(
      "Swimming",
      ["Comfortable freestyle and backstroke", "Breathing on both sides", "Water safety"],
      ["Club squad training", "All four strokes legal", "Interval sets"],
      ["State championships", "Race pacing and video analysis", "Dryland training"],
      ["National qualifying times", "Altitude or camp training", "Sports science support"]
    ),
  },
];
