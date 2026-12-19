import { model, Schema } from 'mongoose';

const schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    exerciseId: { type: String, default: null },
    requestId: String,
    totalReps: { type: Number, required: true },
    durationSeconds: { type: Number, required: true },
    calories: { type: Number, default: null },
    formScore: { type: Number, default: null },
    completedAt: { type: Date, default: Date.now, required: true },
});

schema.index({ userId: 1, completedAt: -1, _id: -1 });
schema.index({ userId: 1, requestId: 1 }, {
    unique: true, partialFilterExpression: { requestId: { $type: 'string' } },
});

export default model('WorkoutSession', schema);
