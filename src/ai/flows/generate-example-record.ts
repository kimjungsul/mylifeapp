'use server';

/**
 * @fileOverview A flow to generate example records for each category.
 *
 * - generateExampleRecord - A function that generates an example record for a given category.
 * - GenerateExampleRecordInput - The input type for the generateExampleRecord function.
 * - GenerateExampleRecordOutput - The return type for the generateExampleRecord function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateExampleRecordInputSchema = z.object({
  category: z.string().describe('The category for which to generate an example record.'),
});
export type GenerateExampleRecordInput = z.infer<typeof GenerateExampleRecordInputSchema>;

const GenerateExampleRecordOutputSchema = z.object({
  title: z.string().describe('The title of the example record.'),
  content: z.string().describe('The content of the example record.'),
  imageUrl: z.string().optional().describe('An optional image URL for the example record.'),
});
export type GenerateExampleRecordOutput = z.infer<typeof GenerateExampleRecordOutputSchema>;

export async function generateExampleRecord(input: GenerateExampleRecordInput): Promise<GenerateExampleRecordOutput> {
  return generateExampleRecordFlow(input);
}

const exampleRecordPrompt = ai.definePrompt({
  name: 'exampleRecordPrompt',
  input: {schema: GenerateExampleRecordInputSchema},
  output: {schema: GenerateExampleRecordOutputSchema},
  prompt: `You are an expert at creating compelling example records for life-logging applications.

  Based on the given category, generate a realistic and engaging example record.

  Category: {{{category}}}
  `,
});

const generateExampleRecordFlow = ai.defineFlow(
  {
    name: 'generateExampleRecordFlow',
    inputSchema: GenerateExampleRecordInputSchema,
    outputSchema: GenerateExampleRecordOutputSchema,
  },
  async input => {
    const {output} = await exampleRecordPrompt(input);
    return output!;
  }
);
