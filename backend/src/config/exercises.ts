import catalog from '../../../mobile/src/features/workout/config/exercises.json';

export const exerciseCatalog = catalog;
export const getExercise = (id: string) => catalog.find(exercise => exercise.id === id);
