import { model, Schema } from 'mongoose';

const schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    workouts: { type: Number, default: 0 },
    totalReps: { type: Number, default: 0 },
    durationSeconds: { type: Number, default: 0 },
    calories: { type: Number, default: 0 },
});

export default model('UserStats', schema);
