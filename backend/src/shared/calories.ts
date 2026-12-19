export function estimateCalories(met: number, seconds: number, weight?: number | null) {
    return Math.round(met * 3.5 * (weight && weight > 0 ? weight : 70) / 200 * seconds / 60);
}
