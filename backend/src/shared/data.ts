export type ApiResponse<T> = { success: true; data: T } | {
    success: false; error: { code: string; message: string };
};

export interface WorkoutEntry {
    id: string;
    exerciseId: string | null;
    durationSeconds: number;
    totalReps: number;
    calories: number | null;
    formScore: number | null;
    completedAt: string;
}

export interface WorkoutTotals {
    workouts: number;
    totalReps: number;
    durationSeconds: number;
    calories: number;
}

export interface ActivitySummary {
    today: WorkoutTotals;
    totals: WorkoutTotals;
    week: (WorkoutTotals & { date: string })[];
    averageScore: number | null;
    streak: number;
}

export interface HistoryPage {
    items: WorkoutEntry[];
    nextCursor: string | null;
}

export interface Profile {
    id: string;
    name: string;
    email: string;
    age?: number;
    height?: number;
    weight?: number;
    primaryGoal?: string;
    weeklyCommitment?: number;
    preferences: { notifications: boolean };
}

export interface DietPreferences {
    equationSex?: 'female' | 'male';
    activity?: 'low' | 'light' | 'moderate' | 'high';
    dietType?: string;
    allergies: string[];
    intermittentFasting: boolean;
}

export interface DietPlan {
    supplements: string[];
    generatedAt: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    meals: { name: string; description: string; calories: number; protein: number }[];
}

export type CoachReply =
    | { type: 'text'; message: string }
    | { type: 'workout_plan'; message: string; items: { exerciseId: string; sets: number; reps: number }[] }
    | { type: 'diet_summary'; message: string; targets: Pick<DietPlan, 'calories' | 'protein' | 'carbs' | 'fats'> };
