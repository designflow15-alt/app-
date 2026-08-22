import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { ensureDailyTasks } from "../src/lib/ensure-day";
import { recomputeDailyScore } from "../src/lib/daily-score";
import { dateForDay } from "../src/lib/program";
import { DEFAULT_NOTIFICATION_PREFS } from "../src/lib/notifications";

const prisma = new PrismaClient();

const DEMO_EMAIL = "designflow15@gmail.com";

// [workout, reading, business, social, grooming] completion per day, 1-16.
// Day 16 is deliberately low to demo the "Never Miss Twice" flow; day 17
// (today) is left partially complete so the live dashboard shows 4/5,
// matching the product spec's own example.
const DAY_PLANS: [boolean, boolean, boolean, boolean, boolean][] = [
  [true, true, true, true, true], // 1
  [true, true, true, false, true], // 2
  [true, true, true, true, true], // 3
  [true, false, true, true, true], // 4
  [true, true, true, true, true], // 5
  [true, true, false, true, false], // 6
  [true, true, true, true, true], // 7
  [true, true, true, true, true], // 8
  [true, true, true, true, true], // 9
  [true, true, false, true, true], // 10
  [true, true, true, true, true], // 11
  [true, true, true, true, true], // 12
  [true, false, true, true, true], // 13
  [true, true, true, true, true], // 14
  [true, true, true, true, true], // 15
  [false, false, true, false, true], // 16
];

const WORKOUT_DAYS = new Set([1, 3, 5, 7, 9, 11, 13, 15, 17]);
const EXERCISES = ["Bench press", "Rows", "Squat", "Pull-ups"];

async function main() {
  console.log("Seeding demo data for", DEMO_EMAIL);

  await prisma.user.deleteMany({ where: { email: DEMO_EMAIL } });

  const startDate = new Date();
  startDate.setHours(0, 0, 0, 0);
  startDate.setDate(startDate.getDate() - 16); // today is program day 17
  const passwordHash = await bcrypt.hash("Demo12345!", 10);

  const user = await prisma.user.create({
    data: {
      email: DEMO_EMAIL,
      name: "Alex Carter",
      passwordHash,
      age: 27,
      mainGoal: "Build discipline and become more confident and socially skilled",
      fitnessLevel: "intermediate",
      readingHabit: "occasional",
      workGoal: "Grow my freelance design business to 5 steady clients",
      socialConfidence: "medium",
      datingGoal: "Build confidence talking to people I'm interested in",
      wakeTime: "06:30",
      sleepTime: "23:00",
      workoutLocation: "gym",
      workoutLevel: "intermediate",
      workoutTime: "45-60 min",
      dailyAvailableTime: "2-4 hours",
      readingTime: "Evening",
      startDate,
      onboardingComplete: true,
      revenueGoal: 5000,
      notificationPrefs: JSON.stringify(DEFAULT_NOTIFICATION_PREFS),
    },
  });

  // Books
  const currentBook = await prisma.book.create({
    data: {
      userId: user.id,
      title: "Atomic Habits",
      author: "James Clear",
      category: "Habits",
      totalPages: 320,
      currentPage: 0,
      status: "reading",
      startedAt: dateForDay(startDate, 1),
    },
  });

  await prisma.book.create({
    data: {
      userId: user.id,
      title: "How to Win Friends and Influence People",
      author: "Dale Carnegie",
      category: "Confidence",
      totalPages: 288,
      currentPage: 288,
      status: "completed",
      startedAt: dateForDay(startDate, 1),
      completedAt: dateForDay(startDate, 10),
      isCustom: false,
    },
  });

  let pagesSoFar = 0;
  const confidenceTrend = [2, 2, 3, 3, 3, 3, 4, 3, 4, 4, 4, 5, 4, 5, 4, 3];

  for (let day = 1; day <= 16; day++) {
    const date = dateForDay(startDate, day);
    const [workoutDone, readingDone, businessDone, socialDone, groomingDone] = DAY_PLANS[day - 1];

    const tasks = await ensureDailyTasks(user, day, date);
    for (const task of tasks) {
      const done =
        (task.category === "workout" && workoutDone) ||
        (task.category === "reading" && readingDone) ||
        (task.category === "business" && businessDone) ||
        (task.category === "social" && socialDone) ||
        (task.category === "grooming" && groomingDone);
      if (done) {
        await prisma.dailyTask.update({
          where: { id: task.id },
          data: { completed: true, completedAt: date, notes: task.category === "workout" && day === 14 ? "Felt strong today, hit a new bench PR." : undefined },
        });
      }
    }

    // Workout logging
    if (workoutDone && WORKOUT_DAYS.has(day)) {
      const workout = await prisma.workout.create({
        data: {
          userId: user.id, day, date,
          splitDay: day % 4 === 3 ? "Lower Body" : "Upper Body",
          location: "gym", completed: true, durationSec: 2700 + day * 30,
        },
      });
      for (let i = 0; i < 2; i++) {
        const exercise = EXERCISES[(day + i) % EXERCISES.length];
        const baseWeight = 40 + day * 0.8 + i * 10;
        for (let s = 1; s <= 3; s++) {
          await prisma.workoutSet.create({
            data: {
              workoutId: workout.id, exercise, setNumber: s,
              reps: 8 - s, weightKg: Math.round(baseWeight + s),
              isPR: day === 14 && i === 0 && s === 3,
            },
          });
        }
      }
    }

    // Reading
    if (readingDone) {
      const minutes = 25 + (day % 4) * 5;
      const pages = 8 + (day % 5) * 2;
      pagesSoFar += pages;
      await prisma.readingSession.create({
        data: { userId: user.id, bookId: currentBook.id, day, date, minutes, pagesRead: pages },
      });
      if (day === 5 || day === 12) {
        await prisma.bookNote.create({
          data: {
            userId: user.id, bookId: currentBook.id, day,
            learned: day === 5 ? "Small 1% improvements compound into massive change over time." : "Identity-based habits stick better than outcome-based goals.",
            surprised: day === 5 ? "How much environment design matters more than willpower." : "How fast a habit forms once it's tied to an existing routine.",
            willApply: day === 5 ? "Lay out my gym clothes the night before." : "Stack my reading habit right after my evening shower.",
          },
        });
      }
    }

    // Grooming
    const groomKeys = ["shower", "teeth", "hair", "beard", "face", "fragrance", "clothes", "shoes", "nails"];
    const checklist: Record<string, boolean> = {};
    groomKeys.forEach((k, i) => { checklist[k] = groomingDone ? i < 8 : i < 4; });
    await prisma.groomingLog.create({ data: { userId: user.id, day, date, checklist: JSON.stringify(checklist) } });

    // Social
    const target = 2;
    const convoCount = socialDone ? target : day % 2;
    const contexts = ["gym", "coffee shop", "work", "class", "friend's place"];
    for (let i = 0; i < convoCount; i++) {
      await prisma.conversation.create({
        data: {
          userId: user.id, day, date, started: true, completed: true,
          isNewPerson: i === 0, context: contexts[(day + i) % contexts.length],
          confidenceRating: confidenceTrend[day - 1], notes: undefined,
        },
      });
    }

    // Business
    if (businessDone) {
      const minutes = 160 + (day % 3) * 20;
      await prisma.businessTask.create({
        data: { userId: user.id, day, date, title: "Focus session", completed: true, focusMinutes: minutes },
      });
    }

    // Instagram (every ~3rd day a post, most days a story)
    const pillars = ["fitness", "business", "lifestyle"] as const;
    if (day % 3 === 0) {
      await prisma.instagramPost.create({
        data: {
          userId: user.id, day, date, type: "post", pillar: pillars[day % 3],
          caption: "Progress update", likes: 40 + day * 3, comments: 2 + (day % 5),
          profileVisits: 10 + day, followerCountSnapshot: 118 + day * 2,
        },
      });
    }
    if (day % 2 === 0) {
      await prisma.instagramPost.create({
        data: { userId: user.id, day, date, type: "story", pillar: pillars[(day + 1) % 3] },
      });
    }

    await recomputeDailyScore(user.id, day, date);
  }

  await prisma.book.update({ where: { id: currentBook.id }, data: { currentPage: pagesSoFar } });

  // A couple of social activities and a date journal entry
  await prisma.socialActivity.create({ data: { userId: user.id, day: 6, date: dateForDay(startDate, 6), title: "Study group meetup", type: "meetup" } });
  await prisma.socialActivity.create({ data: { userId: user.id, day: 13, date: dateForDay(startDate, 13), title: "Networking mixer", type: "networking" } });

  await prisma.dateEntry.create({
    data: {
      userId: user.id, day: 14, date: dateForDay(startDate, 14),
      personInitials: "J.", location: "Coffee shop",
      whatWeTalkedAbout: "Travel, favorite hiking trails, and our jobs.",
      howIFelt: "Comfortable and easygoing — conversation flowed naturally.",
      whatILiked: "Good sense of humor and genuinely curious about my week.",
      compatibilityScore: 4, stage: "meetup", nextStep: "Suggest a second coffee next week.",
    },
  });

  // A couple of named business tasks + a revenue update
  await prisma.businessTask.createMany({
    data: [
      { userId: user.id, day: 3, date: dateForDay(startDate, 3), title: "Redesign portfolio site", completed: true },
      { userId: user.id, day: 8, date: dateForDay(startDate, 8), title: "Follow up with 3 leads", completed: true },
      { userId: user.id, day: 8, date: dateForDay(startDate, 8), title: "Business update", completed: true, revenue: 450, leads: 5, clients: 1 },
      { userId: user.id, day: 15, date: dateForDay(startDate, 15), title: "Draft proposal for client X", completed: true },
      { userId: user.id, day: 15, date: dateForDay(startDate, 15), title: "Business update", completed: true, revenue: 900, leads: 8, clients: 2 },
    ],
  });

  // Weekly review for week 1
  await prisma.weeklyReview.create({
    data: {
      userId: user.id, weekNumber: 1, startDay: 1, endDay: 7,
      workoutsCount: 4, readingMinutes: 180, focusHours: 11.5,
      newConversations: 5, meaningfulDates: 0,
      whatImproved: "Stuck to the morning workout routine even on busy days.",
      nextWeekChange: "Be more consistent with the evening reading session.",
      report: "Week 1 (Day 1-7): 4 workouts, 180 min of reading, 11.5h of focused work. 5 new conversations and 0 meaningful dating interactions. Improved: Stuck to the morning workout routine even on busy days. Next week: Be more consistent with the evening reading session.",
    },
  });

  // A sample conversation-coach practice session
  await prisma.coachSession.create({
    data: {
      userId: user.id, scenario: "small_talk",
      transcript: JSON.stringify([
        { role: "npc", text: "Hey, crazy weather today, right?" },
        { role: "user", text: "Right? What have you been up to today?" },
        { role: "npc", text: "Yeah, it's been unpredictable. Are you from around here?" },
      ]),
      feedback: JSON.stringify({
        listening: 4, questions: 4, confidence: 3, flow: 4, respect: 5, authenticity: 5,
        overthinking: "Good pacing — you didn't over-explain or overthink your responses.",
        summary: "Strong use of open-ended questions kept the conversation flowing naturally.",
      }),
    },
  });

  // Today (day 17) — partially complete, matching the product spec example (4/5)
  const today = dateForDay(startDate, 17);
  const todayTasks = await ensureDailyTasks(user, 17, today);
  for (const task of todayTasks) {
    if (task.category !== "social") {
      await prisma.dailyTask.update({ where: { id: task.id }, data: { completed: true, completedAt: today } });
    }
  }
  if (WORKOUT_DAYS.has(17)) {
    const workout = await prisma.workout.create({
      data: { userId: user.id, day: 17, date: today, splitDay: "Upper Body", location: "gym", completed: true, durationSec: 2800 },
    });
    for (let s = 1; s <= 3; s++) {
      await prisma.workoutSet.create({ data: { workoutId: workout.id, exercise: "Bench press", setNumber: s, reps: 8 - s, weightKg: 62 + s } });
    }
  }
  await prisma.readingSession.create({ data: { userId: user.id, bookId: currentBook.id, day: 17, date: today, minutes: 30, pagesRead: 14 } });
  await prisma.book.update({ where: { id: currentBook.id }, data: { currentPage: { increment: 14 } } });
  await prisma.businessTask.create({ data: { userId: user.id, day: 17, date: today, title: "Focus session", completed: true, focusMinutes: 185 } });
  const todayGroom: Record<string, boolean> = {};
  ["shower", "teeth", "hair", "beard", "face", "fragrance", "clothes", "shoes", "nails"].forEach((k, i) => { todayGroom[k] = i < 8; });
  await prisma.groomingLog.create({ data: { userId: user.id, day: 17, date: today, checklist: JSON.stringify(todayGroom) } });
  // One conversation logged today, one short of today's target of 2 — keeps the social mission open.
  await prisma.conversation.create({
    data: { userId: user.id, day: 17, date: today, started: true, completed: true, isNewPerson: true, context: "gym", confidenceRating: 4 },
  });

  await recomputeDailyScore(user.id, 17, today);

  console.log("Seed complete. Demo login: designflow15@gmail.com / Demo12345!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
