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
    dietType?: string;
    allergies: string[];
    intermittentFasting: boolean;
}

export interface DietPlan {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    meals: { name: string; description: string; calories: number; protein: number }[];
}
