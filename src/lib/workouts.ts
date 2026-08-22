// Weekly workout split generator. Location + level select which exercise
// pool and volume to use; the weekly structure itself stays constant so the
// program is easy to follow.

export type WorkoutLocation = "gym" | "home" | "mma" | "running";
export type WorkoutLevel = "beginner" | "intermediate" | "advanced";

export interface ExercisePrescription {
  name: string;
  sets: number;
  reps: string;
}

export interface DaySplit {
  weekday: number; // 0 = Sunday .. 6 = Saturday
  label: string;
  isRecovery: boolean;
  exercises: ExercisePrescription[];
}

const LEVEL_MULTIPLIER: Record<WorkoutLevel, number> = {
  beginner: 0.8,
  intermediate: 1,
  advanced: 1.15,
};

function scaleSets(base: number, level: WorkoutLevel) {
  return Math.max(2, Math.round(base * LEVEL_MULTIPLIER[level]));
}

const GYM_POOL: Record<string, ExercisePrescription[]> = {
  upper: [
    { name: "Bench press", sets: 4, reps: "6-8" },
    { name: "Rows", sets: 4, reps: "6-8" },
    { name: "Shoulder press", sets: 3, reps: "8" },
    { name: "Pull-ups", sets: 3, reps: "AMRAP" },
    { name: "Biceps curls", sets: 3, reps: "10" },
    { name: "Triceps extensions", sets: 3, reps: "10" },
  ],
  upperHypertrophy: [
    { name: "Incline dumbbell press", sets: 4, reps: "8-10" },
    { name: "Lat pulldown", sets: 4, reps: "8-10" },
    { name: "Lateral raises", sets: 3, reps: "12-15" },
    { name: "Cable rows", sets: 3, reps: "10-12" },
    { name: "Hammer curls", sets: 3, reps: "12" },
    { name: "Rope pushdowns", sets: 3, reps: "12" },
  ],
  lower: [
    { name: "Squat", sets: 4, reps: "6-8" },
    { name: "Romanian deadlift", sets: 3, reps: "8" },
    { name: "Lunges", sets: 3, reps: "10" },
    { name: "Calf raises", sets: 3, reps: "15" },
    { name: "Core circuit", sets: 3, reps: "45s" },
  ],
};

const HOME_POOL: Record<string, ExercisePrescription[]> = {
  upper: [
    { name: "Push-ups", sets: 4, reps: "12-15" },
    { name: "Inverted rows / doorway rows", sets: 4, reps: "10-12" },
    { name: "Pike push-ups", sets: 3, reps: "8-10" },
    { name: "Backpack rows", sets: 3, reps: "12" },
    { name: "Diamond push-ups", sets: 3, reps: "10" },
    { name: "Chair dips", sets: 3, reps: "12" },
  ],
  upperHypertrophy: [
    { name: "Decline push-ups", sets: 4, reps: "10-12" },
    { name: "Resistance band rows", sets: 4, reps: "12-15" },
    { name: "Lateral raises (bands)", sets: 3, reps: "15" },
    { name: "Superman rows", sets: 3, reps: "12" },
    { name: "Band curls", sets: 3, reps: "15" },
    { name: "Bench dips", sets: 3, reps: "12" },
  ],
  lower: [
    { name: "Bodyweight squats", sets: 4, reps: "15-20" },
    { name: "Single-leg RDL", sets: 3, reps: "10" },
    { name: "Walking lunges", sets: 3, reps: "12" },
    { name: "Calf raises", sets: 3, reps: "20" },
    { name: "Core circuit", sets: 3, reps: "45s" },
  ],
};

const MMA_BLOCK: ExercisePrescription[] = [
  { name: "Warm-up", sets: 1, reps: "10 min" },
  { name: "Shadowboxing", sets: 3, reps: "3 min" },
  { name: "Bag work", sets: 5, reps: "3 min" },
  { name: "Footwork drills", sets: 1, reps: "15 min" },
  { name: "Core finisher", sets: 1, reps: "10 min" },
];

const RUNNING_BLOCK: ExercisePrescription[] = [
  { name: "Dynamic warm-up", sets: 1, reps: "8 min" },
  { name: "Tempo run", sets: 1, reps: "25-35 min" },
  { name: "Strides", sets: 6, reps: "20s" },
  { name: "Core circuit", sets: 3, reps: "45s" },
];

const RECOVERY_BLOCK: ExercisePrescription[] = [
  { name: "Walking", sets: 1, reps: "20-30 min" },
  { name: "Mobility flow", sets: 1, reps: "10 min" },
  { name: "Stretching", sets: 1, reps: "10 min" },
];

function scaleBlock(pool: ExercisePrescription[], level: WorkoutLevel) {
  return pool.map((e) => ({ ...e, sets: scaleSets(e.sets, level) }));
}

export function weeklySplit(location: WorkoutLocation, level: WorkoutLevel): DaySplit[] {
  const strength = location === "home" ? HOME_POOL : GYM_POOL;

  if (location === "running") {
    return [
      { weekday: 1, label: "Tempo Run", isRecovery: false, exercises: scaleBlock(RUNNING_BLOCK, level) },
      { weekday: 2, label: "Cross-training / Core", isRecovery: false, exercises: scaleBlock(strength.lower, level) },
      { weekday: 3, label: "Intervals", isRecovery: false, exercises: scaleBlock(RUNNING_BLOCK, level) },
      { weekday: 4, label: "Recovery", isRecovery: true, exercises: RECOVERY_BLOCK },
      { weekday: 5, label: "Long Run", isRecovery: false, exercises: scaleBlock(RUNNING_BLOCK, level) },
      { weekday: 6, label: "Strength / Core", isRecovery: false, exercises: scaleBlock(strength.upper, level) },
      { weekday: 0, label: "Recovery", isRecovery: true, exercises: RECOVERY_BLOCK },
    ];
  }

  if (location === "mma") {
    return [
      { weekday: 1, label: "Upper Body", isRecovery: false, exercises: scaleBlock(strength.upper, level) },
      { weekday: 2, label: "MMA / Conditioning", isRecovery: false, exercises: scaleBlock(MMA_BLOCK, level) },
      { weekday: 3, label: "Lower Body", isRecovery: false, exercises: scaleBlock(strength.lower, level) },
      { weekday: 4, label: "Recovery", isRecovery: true, exercises: RECOVERY_BLOCK },
      { weekday: 5, label: "MMA / Conditioning", isRecovery: false, exercises: scaleBlock(MMA_BLOCK, level) },
      { weekday: 6, label: "MMA / Conditioning", isRecovery: false, exercises: scaleBlock(MMA_BLOCK, level) },
      { weekday: 0, label: "Recovery", isRecovery: true, exercises: RECOVERY_BLOCK },
    ];
  }

  // gym or home: classic upper/lower/conditioning split
  return [
    { weekday: 1, label: "Upper Body", isRecovery: false, exercises: scaleBlock(strength.upper, level) },
    { weekday: 2, label: "MMA / Conditioning", isRecovery: false, exercises: scaleBlock(MMA_BLOCK, level) },
    { weekday: 3, label: "Lower Body", isRecovery: false, exercises: scaleBlock(strength.lower, level) },
    { weekday: 4, label: "Recovery", isRecovery: true, exercises: RECOVERY_BLOCK },
    { weekday: 5, label: "Upper Body (Hypertrophy)", isRecovery: false, exercises: scaleBlock(strength.upperHypertrophy, level) },
    { weekday: 6, label: "MMA / Conditioning", isRecovery: false, exercises: scaleBlock(MMA_BLOCK, level) },
    { weekday: 0, label: "Recovery", isRecovery: true, exercises: RECOVERY_BLOCK },
  ];
}

export function splitForDate(location: WorkoutLocation, level: WorkoutLevel, date: Date): DaySplit {
  const split = weeklySplit(location, level);
  return split.find((d) => d.weekday === date.getDay())!;
}
