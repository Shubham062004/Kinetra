import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IDietPlan extends Document {
  userId: mongoose.Types.ObjectId;
  dailyCalories: number;
  protein: number;
  carbs: number;
  fats: number;
  meals: {
      name: string;
      description: string;
      calories: number;
      protein: number;
      carbs: number;
      fats: number;
  }[];
  supplements: string[];
  dietType: string;
  intermittentFasting: boolean;
  createdAt: Date;
}

const DietPlanSchema = new Schema<IDietPlan>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  dailyCalories: { type: Number, required: true },
  protein: { type: Number, required: true },
  carbs: { type: Number, required: true },
  fats: { type: Number, required: true },
  meals: [
    {
      name: String,
      description: String,
      calories: Number,
      protein: Number,
      carbs: Number,
      fats: Number,
    }
  ],
  supplements: [String],
  dietType: { type: String, default: 'Balanced' },
  intermittentFasting: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

DietPlanSchema.index({ userId: 1, createdAt: -1 });

const DietPlan: Model<IDietPlan> = mongoose.models.DietPlan || mongoose.model<IDietPlan>('DietPlan', DietPlanSchema);
export default DietPlan;
