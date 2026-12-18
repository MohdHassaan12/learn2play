const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const dotenv = require("dotenv");
dotenv.config();

const CourseModel = require("./models/courseModel");
const TeacherModel = require("./models/teacherModel");
const UserModel = require("./models/userModel");
const ForumModel = require("./models/forumModel");
const ReviewModel = require("./models/reviewModel");
const SportModel = require("./models/sportModel");
const AdminModel = require("./models/adminModel");
const ProgressModel = require("./models/progressModel");
const PracticeLogModel = require("./models/practiceLogModel");
const sportsData = require("./seed/sportsData");

const { MONGO_URL } = process.env;

async function seed() {
  await mongoose.connect(MONGO_URL || "mongodb://localhost:27017/Learn2Play");
  console.log("Connected to MongoDB for seeding...");

  // Clear existing collections for a clean, rich seed
  await CourseModel.deleteMany({});
  await TeacherModel.deleteMany({});
  await UserModel.deleteMany({});
  await ForumModel.deleteMany({});
  await ReviewModel.deleteMany({});
  await SportModel.deleteMany({});
  await AdminModel.deleteMany({});
  await ProgressModel.deleteMany({});
  await PracticeLogModel.deleteMany({});

  const sports = await SportModel.insertMany(sportsData);
  const sportByName = Object.fromEntries(sports.map((s) => [s.name.toLowerCase(), s]));
  console.log(`Seeded ${sports.length} sports`);

  const hashedPassword = await bcrypt.hash("password123", 10);

  // 1. Create Coaches
  const coachAlex = await TeacherModel.create({
    firstname: "Alex",
    lastname: "Ferguson",
    username: "Coach Alex",
    email: "coach.alex@learn2play.com",
    password: hashedPassword,
    phone: "9876543210",
    role: "teacher",
    expertise: "UEFA Pro Football & High-Performance Conditioning",
    aboutInfo: "Former professional league athlete with 16+ years of international coaching experience. Specializes in tactical spatial awareness, high-speed ball mastery, and sprint endurance.",
    city: "London",
    country: "UK",
    courses: [],
  });

  const coachRahul = await TeacherModel.create({
    firstname: "Rahul",
    lastname: "Dravid",
    username: "Coach Rahul",
    email: "coach.rahul@learn2play.com",
    password: hashedPassword,
    phone: "9876543211",
    role: "teacher",
    expertise: "Master Batting Consultant & Multi-Sport Technique Specialist",
    aboutInfo: "World-renowned cricket strategist and technical batting expert. Has developed dozens of international players with focus on mindset, shot execution, and spin reading.",
    city: "Bangalore",
    country: "India",
    courses: [],
  });

  const coachSarah = await TeacherModel.create({
    firstname: "Sarah",
    lastname: "Jenkins",
    username: "Coach Sarah",
    email: "coach.sarah@learn2play.com",
    password: hashedPassword,
    phone: "9876543212",
    role: "teacher",
    expertise: "Elite Tennis & Olympic Aquatic Development",
    aboutInfo: "PTR certified tennis director and competitive swimming trainer. Focuses on kinetic chain power generation, serve precision, and hydrodynamic breathing rhythms.",
    city: "Melbourne",
    country: "Australia",
    courses: [],
  });

  // 2. Create Demo Athlete / Student
  const athlete = await UserModel.create({
    firstname: "John",
    lastname: "Doe",
    username: "John Doe",
    email: "student@learn2play.com",
    password: hashedPassword,
    phone: "9123456780",
    role: "student",
    aboutInfo: "Dedicated multi-sport athlete competing in collegiate football and tennis tournaments.",
    city: "New York",
    country: "USA",
    enrolledCourses: [],
    wishlist: [],
    reviews: [],
  });

  // 3. Create Sports Courses
  const sportsCourses = [
    {
      courseTitle: "Elite Football Masterclass: Technique & Tactics",
      courseCategory: "Football",
      videoLink: "https://www.youtube.com/watch?v=1d8bL_L3v_s",
      aboutCourse: "<p>Transform your football game with Premier League training methodologies. This masterclass covers explosive first touch, close-quarter ball mastery, spatial scanning, lethal finishing from inside the box, and match transition tactical positioning.</p><p>Includes daily micro-drills you can practice solo on any turf or pitch.</p>",
      learnItems: [
        "First touch control under high physical pressure",
        "Curled & driven finishing from both inside and outside the box",
        "Tactical scanning: 360-degree field awareness before receiving",
        "1-on-1 dribbling moves: body feints, stepovers, and change of pace",
        "High-intensity 90-minute match aerobic stamina conditioning"
      ],
      materialIncludesItems: [
        "12 hours of on-demand high-definition drills",
        "Printable daily solo training tracker & field setup diagrams",
        "Bi-weekly live video breakdown sessions",
        "Official Learn2Play Athlete Certificate"
      ],
      requirementItems: [
        "Size 5 Football",
        "6 Training cones or marker discs",
        "Football boots / turf trainers",
        "Wall or rebounder for passing drills"
      ],
      tagItems: ["Football", "Soccer", "Elite Drills", "Ball Control"],
      audienceItems: ["Intermediate to advanced football athletes looking to trial for academies or clubs"],
      teacherId: coachAlex._id,
      status: "publish",
    },
    {
      courseTitle: "Cricket Mastery: Batting, Bowling & Field Strategy",
      courseCategory: "Cricket",
      videoLink: "https://www.youtube.com/watch?v=wX78iKhwV60",
      aboutCourse: "<p>The definitive guide to modern cricket excellence. Learn solid defensive discipline against lethal swing and seam, dynamic back-foot punches, modern T20 power hitting techniques, and spin-bowling drift mechanics.</p>",
      learnItems: [
        "Weight transfer on front-foot cover drives and straight drives",
        "Playing reverse swing and late seam movement",
        "Power hitting: bat speed acceleration, base stability, and hip torque",
        "Wrist spin vs. finger spin detection out of the bowler's hand",
        "Catching reflexes in slips and pressure outfield boundary defense"
      ],
      materialIncludesItems: [
        "15 hours of stroke-by-stroke masterclass video tutorials",
        "Batting drill routines & shot placement map",
        "Bowling action alignment checklist",
        "Direct Q&A thread with Coach Rahul"
      ],
      requirementItems: [
        "Cricket bat, gloves, pads, and helmet",
        "Leather or heavy tennis practice balls",
        "Net space or open practice ground"
      ],
      tagItems: ["Cricket", "Batting", "Bowling", "Power Hitting"],
      audienceItems: ["Club, school, and aspiring state cricketers aiming for peak match performance"],
      teacherId: coachRahul._id,
      status: "publish",
    },
    {
      courseTitle: "Pro Basketball: Shooting, Dribbling & Playmaking",
      courseCategory: "Basketball",
      videoLink: "https://www.youtube.com/watch?v=a18py61_F_w",
      aboutCourse: "<p>Elevate your basketball game with NBA-inspired drills. Focus on rhythm shooting off the dribble and catch, tight handle combos to break presses, lockdown lateral defense, and playmaking out of pick-and-rolls.</p>",
      learnItems: [
        "Consistent shooting pocket, elbow alignment, and smooth guide hand release",
        "Low-center-of-gravity crossover, between-the-legs, and pullback combos",
        "Perimeter 1-on-1 containment and active contest footwork",
        "Reading help-side defense and executing kickout passes",
        "Fast-break decision making in 3-on-2 and 2-on-1 scenarios"
      ],
      materialIncludesItems: [
        "10 hours of video instruction with multi-angle slow-mo",
        "Daily 300-shot tracking sheet",
        "Plyometric vertical jump & agility workout program",
        "Interactive play breakdown quizzes"
      ],
      requirementItems: [
        "Standard size 7 basketball",
        "Basketball shoes with solid traction",
        "Access to a hoop and key"
      ],
      tagItems: ["Basketball", "Shooting", "Handles", "Playmaking"],
      audienceItems: ["Players looking to dominate high school, collegiate, or competitive leagues"],
      teacherId: coachAlex._id,
      status: "publish",
    },
    {
      courseTitle: "Tennis Excellence: Serve, Forehand & Court Movement",
      courseCategory: "Tennis",
      videoLink: "https://www.youtube.com/watch?v=1d8bL_L3v_s",
      aboutCourse: "<p>Master the modern game of tennis. Develop heavy topspin groundstrokes that push opponents behind the baseline, a reliable 100+ mph flat and kick serve, and lightning-fast split-step court recovery.</p>",
      learnItems: [
        "Modern semi-western forehand with full kinetic chain engagement",
        "Serve trophy pose, shoulder-over-shoulder rotation, and pronation",
        "Compact backhand punch under heavy baseline pace",
        "Aggressive approach shots and reflex volley putaways",
        "Diagonal court movement and open-stance sliding balance"
      ],
      materialIncludesItems: [
        "9 hours of court-side tactical breakdowns",
        "Serve toss calibration drills PDF",
        "Footwork pattern diagrams & rally tempo audio guide",
        "Learn2Play Completion Badge"
      ],
      requirementItems: [
        "Tennis racquet suited to your swing weight",
        "Can of pressurized tennis balls",
        "Court access or hitting wall"
      ],
      tagItems: ["Tennis", "Serve", "Forehand", "Court Agility"],
      audienceItems: ["Recreational to tournament tennis athletes seeking tactical mastery"],
      teacherId: coachSarah._id,
      status: "publish",
    },
    {
      courseTitle: "Complete Swimming Program: Freestyle to Butterfly",
      courseCategory: "Swimming",
      videoLink: "https://www.youtube.com/watch?v=wX78iKhwV60",
      aboutCourse: "<p>Achieve peak hydrodynamic efficiency in the water. Eliminate drag, master bilateral breathing, develop high-elbow early vertical forearm catches, and build unshakeable cardiovascular endurance across all four strokes.</p>",
      learnItems: [
        "Optimal horizontal body alignment and head position",
        "Early Vertical Forearm (EVF) catch for maximum water propulsion",
        "Efficient 2-beat and 6-beat kick rhythms without fatigue",
        "Smooth flip turns with tight streamline push-offs",
        "Butterfly undulation and timing between pull and kick"
      ],
      materialIncludesItems: [
        "8 hours of underwater and overhead camera instruction",
        "Weekly pool workout interval sets",
        "Dryland shoulder mobility and core stability routines",
        "Personalized pace calculator spreadsheet"
      ],
      requirementItems: [
        "Swimwear, ergonomic goggles, and silicone cap",
        "Kickboard and pull buoy",
        "25m or 50m pool access"
      ],
      tagItems: ["Swimming", "Freestyle", "Butterfly", "Endurance"],
      audienceItems: ["Swimmers, triathletes, and fitness enthusiasts aiming for speed and effortless form"],
      teacherId: coachSarah._id,
      status: "publish",
    },
    {
      courseTitle: "Table Tennis Fundamentals & Spin Tactics",
      courseCategory: "Table Tennis",
      videoLink: "https://www.youtube.com/watch?v=a18py61_F_w",
      aboutCourse: "<p>Become a fearsome table tennis competitor. Master heavy topspin loops against backspin, disguise short ghost serves, develop lightning reflex block counters, and out-position opponents with quick table footwork.</p>",
      learnItems: [
        "Forehand and backhand topspin loop mechanics and brush contact",
        "Reverse pendulum and tomahawk service spin variations",
        "Reading opponent paddle angle and ball rotation instantly",
        "Third-ball attack strategy off short returns",
        "Two-step lateral footwork around the table"
      ],
      materialIncludesItems: [
        "7 hours of high-frame-rate slow-motion coaching",
        "Serve variation cheat sheet",
        "Multi-ball home practice guide with robot setup"
      ],
      requirementItems: [
        "Competition-approved table tennis paddle with inverted rubber",
        "3-star 40+ plastic balls",
        "Standard table tennis table"
      ],
      tagItems: ["Table Tennis", "Ping Pong", "Spin Tactics", "Reflexes"],
      audienceItems: ["Competitive table tennis players seeking tournament-ready consistency"],
      teacherId: coachRahul._id,
      status: "publish",
    },
  ];

  // Link each course to its Sport and turn "what you'll learn" items into trackable modules.
  sportsCourses.forEach((c) => {
    const sport = sportByName[String(c.courseCategory).toLowerCase()];
    if (sport) c.sport = sport._id;
    c.modules = [
      ...(c.learnItems || []).map((item, i) => ({
        title: `Lesson ${i + 1}: ${item}`,
        kind: "lesson",
        durationMinutes: 15,
      })),
      { title: "Practice drill: record and review your technique", kind: "drill", durationMinutes: 30 },
    ];
  });
  const createdCourses = await CourseModel.insertMany(sportsCourses);
  console.log(`Seeded ${createdCourses.length} sports courses successfully!`);

  // Link courses to teachers
  await TeacherModel.findByIdAndUpdate(coachAlex._id, {
    $push: { courses: { $each: [createdCourses[0]._id, createdCourses[2]._id] } }
  });
  await TeacherModel.findByIdAndUpdate(coachRahul._id, {
    $push: { courses: { $each: [createdCourses[1]._id, createdCourses[5]._id] } }
  });
  await TeacherModel.findByIdAndUpdate(coachSarah._id, {
    $push: { courses: { $each: [createdCourses[3]._id, createdCourses[4]._id] } }
  });

  // 4. Enroll athlete in initial courses & add to wishlist
  await UserModel.findByIdAndUpdate(athlete._id, {
    $push: {
      enrolledCourses: { $each: [createdCourses[0]._id, createdCourses[1]._id] },
      wishlist: { $each: [createdCourses[2]._id, createdCourses[3]._id] }
    }
  });

  // Mentors teach based on Sports (ER diagram)
  const sid = (n) => sportByName[n]._id;
  await TeacherModel.findByIdAndUpdate(coachAlex._id, { sports: [sid("football"), sid("basketball")] });
  await TeacherModel.findByIdAndUpdate(coachRahul._id, { sports: [sid("cricket"), sid("table tennis")] });
  await TeacherModel.findByIdAndUpdate(coachSarah._id, { sports: [sid("tennis"), sid("swimming")] });
  await UserModel.findByIdAndUpdate(athlete._id, { interestedSports: [sid("football"), sid("cricket")] });

  // Sample progress, mentor feedback and practice logs so dashboards are not empty
  const [fb, cr] = createdCourses;
  await ProgressModel.create({
    student: athlete._id,
    course: fb._id,
    completedModules: fb.modules.slice(0, 2).map((m) => m._id),
    percent: Math.round((2 / fb.modules.length) * 100),
    feedback: [{ teacher: coachAlex._id, message: "Good scanning before receiving. Next week, open your hips more on the first touch.", rating: 4 }],
  });
  await ProgressModel.create({
    student: athlete._id,
    course: cr._id,
    completedModules: [cr.modules[0]._id],
    percent: Math.round((1 / cr.modules.length) * 100),
  });
  const day = 24 * 3600 * 1000;
  await PracticeLogModel.insertMany([
    { student: athlete._id, sport: sid("football"), course: fb._id, drill: "Wall passes, both feet", durationMinutes: 30, selfRating: 7, date: new Date(Date.now() - 1 * day) },
    { student: athlete._id, sport: sid("football"), course: fb._id, drill: "Cone dribbling slalom", durationMinutes: 25, selfRating: 6, date: new Date(Date.now() - 3 * day) },
    { student: athlete._id, sport: sid("cricket"), course: cr._id, drill: "Shadow batting, front-foot drive", durationMinutes: 20, selfRating: 5, date: new Date(Date.now() - 9 * day) },
    { student: athlete._id, sport: sid("football"), drill: "Finishing: 50 shots", durationMinutes: 45, selfRating: 8, date: new Date(Date.now() - 16 * day) },
  ]);

  // Admin account (admin sign-up is closed over the API)
  await AdminModel.create({ username: "Platform Admin", email: "admin@learn2play.com", password: hashedPassword, role: "admin" });

  // 5. Seed Verified Reviews
  const reviews = [
    {
      course: createdCourses[0]._id,
      student: athlete._id,
      rating: 5,
      reviewText: "Coach Alex's first-touch drills changed my game completely. I trialed for my regional U-19 squad and made the starting XI! The scanning drills alone are worth gold.",
    },
    {
      course: createdCourses[0]._id,
      student: athlete._id,
      rating: 5,
      reviewText: "The tactical breakdowns are clear, concise, and immediately applicable on the pitch. My finishing rate inside 18 yards has doubled in 6 weeks.",
    },
    {
      course: createdCourses[1]._id,
      student: athlete._id,
      rating: 5,
      reviewText: "Coach Rahul explains head position and weight transfer better than anyone. My cover drive feels effortless and I am finally seeing the spin out of the bowler's hand.",
    },
    {
      course: createdCourses[3]._id,
      student: athlete._id,
      rating: 5,
      reviewText: "My serve went from a liability to my biggest weapon. The shoulder pronation drills made an immediate 15mph difference without causing arm fatigue.",
    }
  ];

  const createdReviews = await ReviewModel.insertMany(reviews);
  // Link reviews back to courses
  await CourseModel.findByIdAndUpdate(createdCourses[0]._id, {
    $push: { reviews: { $each: [createdReviews[0]._id, createdReviews[1]._id] } }
  });
  await CourseModel.findByIdAndUpdate(createdCourses[1]._id, {
    $push: { reviews: createdReviews[2]._id }
  });
  await CourseModel.findByIdAndUpdate(createdCourses[3]._id, {
    $push: { reviews: createdReviews[3]._id }
  });

  // 6. Seed Community Forum Questions & Coach Answers
  const forumQuestions = [
    {
      question: "How do I prevent shin splints during high-intensity football sprint and cutting drills?",
      description: "Whenever we do intense interval agility drills and sharp shuttle cuts on artificial turf, my shins start aching after 20 minutes. What pre-activation exercises, footwear adjustments, or recovery protocols do pro coaches recommend?",
      tags: ["Football", "Conditioning", "InjuryPrevention", "Agility"],
      role: "student",
      studentId: athlete._id,
      vote: 14,
      answers: [
        {
          answer: "Great question! Shin splints on turf are often caused by excessive deceleration force transferred directly up the tibia due to tight calves, weak anterior tibialis, and insufficient shock absorption. 1) Implement 3 sets of 20 tibialis heel raises before training. 2) Switch to multi-stud AG boots instead of FG blades on hard artificial grass. 3) Foam roll soleus and calves post-session.",
          vote: 9,
          teacherId: coachAlex._id,
          role: "teacher",
          createdAt: new Date(),
        }
      ]
    },
    {
      question: "Best technique to counter heavy out-swing bowling in overcast match conditions?",
      description: "When facing fast bowlers who swing the ball late away from the right hander, I tend to reach with my hands instead of moving my feet. What are the key mental and technical cues to leave well or play under the eyes?",
      tags: ["Cricket", "Batting", "SwingBowling", "MatchTactics"],
      role: "student",
      studentId: athlete._id,
      vote: 19,
      answers: [
        {
          answer: "Play as late as possible—literally beneath your eyes, never ahead of your front pad. If the ball is starting outside off and shaping further away, your default response must be to let it go unless it forces you to play at your body. Focus on soft hands so edges drop short of slip.",
          vote: 15,
          teacherId: coachRahul._id,
          role: "teacher",
          createdAt: new Date(),
        }
      ]
    },
    {
      question: "How to maintain high elbow catch in freestyle swimming during the last 200m of a 800m set?",
      description: "My form starts crisp, but as fatigue sets in my elbow drops and I start slipping through the water instead of gripping it. Are there dryland exercises that help maintain this specific endurance?",
      tags: ["Swimming", "Freestyle", "Endurance", "Technique"],
      role: "student",
      studentId: athlete._id,
      vote: 8,
      answers: [
        {
          answer: "Dropping the elbow late in an interval set is a sign of lat and serratus anterior fatigue. Incorporate resistance band internal rotations with high elbow positioning on dryland. In the pool, use a pull buoy with finger paddles to give tactile feedback on whether you are catching water early.",
          vote: 6,
          teacherId: coachSarah._id,
          role: "teacher",
          createdAt: new Date(),
        }
      ]
    }
  ];

  await ForumModel.insertMany(forumQuestions);
  console.log("Seeded Forum Questions with verified coach answers!");

  console.log("==================================================");
  console.log("✅ Seed completed successfully!");
  console.log("Demo Accounts:");
  console.log("  Athlete: student@learn2play.com  / password123");
  console.log("  Coach 1: coach.alex@learn2play.com / password123");
  console.log("  Coach 2: coach.rahul@learn2play.com / password123");
  console.log("  Admin:   admin@learn2play.com / password123");
  console.log("==================================================");
  process.exit(0);
}

seed().catch(err => {
  console.error("Seeding error:", err);
  process.exit(1);
});
