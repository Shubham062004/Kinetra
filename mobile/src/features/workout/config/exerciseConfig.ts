import catalog from './exercises.json';

export const exercises = catalog;
export const getExerciseById = (id: string) => exercises.find(exercise => exercise.id === id);
