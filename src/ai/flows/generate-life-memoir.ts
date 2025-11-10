'use server';

/**
 * @fileOverview Generates a life memoir using the Gemini API based on user records.
 *
 * - generateLifeMemoir - A function that generates the life memoir.
 * - GenerateLifeMemoirInput - The input type for the generateLifeMemoir function.
 * - GenerateLifeMemoirOutput - The return type for the generateLifeMemoir function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLifeMemoirInputSchema = z.object({
  records: z
    .string()
    .describe('A string containing the user records to generate the memoir from.'),
});
export type GenerateLifeMemoirInput = z.infer<typeof GenerateLifeMemoirInputSchema>;

const GenerateLifeMemoirOutputSchema = z.object({
  memoir: z.string().describe('The generated life memoir.'),
});
export type GenerateLifeMemoirOutput = z.infer<typeof GenerateLifeMemoirOutputSchema>;

export async function generateLifeMemoir(input: GenerateLifeMemoirInput): Promise<GenerateLifeMemoirOutput> {
  return generateLifeMemoirFlow(input);
}

const generateLifeMemoirPrompt = ai.definePrompt({
  name: 'generateLifeMemoirPrompt',
  input: {schema: GenerateLifeMemoirInputSchema},
  output: {schema: GenerateLifeMemoirOutputSchema},
  prompt: `You are a skilled memoir writer. Based on the user's life records, create a heartfelt and engaging memoir.

User Records:
{{{records}}}`,
});

const generateLifeMemoirFlow = ai.defineFlow(
  {
    name: 'generateLifeMemoirFlow',
    inputSchema: GenerateLifeMemoirInputSchema,
    outputSchema: GenerateLifeMemoirOutputSchema,
  },
  async input => {
    const {output} = await generateLifeMemoirPrompt(input);
    return output!;
  }
);
