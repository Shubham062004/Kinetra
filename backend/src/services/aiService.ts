import { env } from '../config/env';
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY || "");
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

export const generateChatResponse = async (message: string) => {
  const prompt = `You are an AI Fitness Coach for AstraFit. Respond to the user's message: "${message}". 
  If they ask for a workout plan, return it in a structured JSON format like this:
  {
    "type": "workout_plan",
    "plan": [
      {"exercise": "Pushups", "sets": 3, "reps": 15},
      ...
    ]
  }
  Otherwise, just provide a helpful, encouraging fitness tip or answer.`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text();
};

export const generateDietPlanBody = async (profile: {
  age: number; weight: number; height: number; goal: string;
  preferences: import('../shared/data').DietPreferences;
}) => {
  const prompt = 'Suggest a daily meal plan based on this profile and preferences, including allergies: '
    + JSON.stringify(profile)
    + '. Return JSON only. Include calories, protein, carbs and fats as numbers, and a meals array '
    + 'with name, description, calories and protein for each meal.';
  return (await model.generateContent(prompt)).response.text();
};
