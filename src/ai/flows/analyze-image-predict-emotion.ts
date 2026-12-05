'use server';

/**
 * @fileOverview Analyzes an image to predict age and emotion, then recommends an activity.
 *
 * - analyzeImageAndPredictEmotion - The main function to analyze image and predict emotion.
 * - AnalyzeImageAndPredictEmotionInput - The input type for analyzeImageAndPredictEmotion.
 * - AnalyzeImageAndPredictEmotionOutput - The return type for analyzeImageAndPredictEmotion.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeImageAndPredictEmotionInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a person, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'" // Ensure correct format
    ),
});
export type AnalyzeImageAndPredictEmotionInput = z.infer<
  typeof AnalyzeImageAndPredictEmotionInputSchema
>;

const AnalyzeImageAndPredictEmotionOutputSchema = z.object({
  age: z.number().describe('The estimated age of the person in the image.'),
  emotion: z
    .string()
    .describe('The predicted emotion of the person in the image.'),
  confidence: z
    .number()
    .describe('The confidence score of the predicted emotion.'),
  recommendedActivities: z
    .array(z.string())
    .describe('A list of recommended activities based on the predicted emotion.'),
});
export type AnalyzeImageAndPredictEmotionOutput = z.infer<
  typeof AnalyzeImageAndPredictEmotionOutputSchema
>;

export async function analyzeImageAndPredictEmotion(
  input: AnalyzeImageAndPredictEmotionInput
): Promise<AnalyzeImageAndPredictEmotionOutput> {
  const result = await analyzeImageAndPredictEmotionFlow(input);
  if (result.age > 14) {
    throw new Error('Age should be less than 14.');
  }
  return result;
}

const analyzeImageAndPredictEmotionPrompt = ai.definePrompt({
  name: 'analyzeImageAndPredictEmotionPrompt',
  input: {schema: AnalyzeImageAndPredictEmotionInputSchema},
  output: {schema: AnalyzeImageAndPredictEmotionOutputSchema},
  prompt: `You are an AI assistant that analyzes an image of a person and predicts their age and emotion.

  Analyze the provided image and respond with the estimated age, the predicted emotion (happy, sad, angry, or fear), and a confidence score.

  Based on the emotion:
  - If happy, recommend "Drawing", "Tic-Tac-Toe Game", and "Memory Game".
  - If sad, recommend "Puzzle Game" and "Missing Letter Game".
  - If angry, recommend "Breathing Exercise", "Puzzle Game", and "Matching Shapes Game".
  - If fear, recommend "Breathing Exercise", "Matching Shapes Game", and "Memory Game".

  Return the results in the specified JSON format, with the recommendations in the 'recommendedActivities' array.

  Use the following image as input: {{media url=photoDataUri}}`,
});

const analyzeImageAndPredictEmotionFlow = ai.defineFlow(
  {
    name: 'analyzeImageAndPredictEmotionFlow',
    inputSchema: AnalyzeImageAndPredictEmotionInputSchema,
    outputSchema: AnalyzeImageAndPredictEmotionOutputSchema,
  },
  async input => {
    const {output} = await analyzeImageAndPredictEmotionPrompt(input);
    return output!;
  }
);
