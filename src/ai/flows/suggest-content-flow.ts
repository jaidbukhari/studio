'use server';
/**
 * @fileOverview An AI flow to suggest content for a QR code.
 *
 * - suggestContent - A function that handles the content suggestion process.
 * - SuggestContentInput - The input type for the suggestContent function.
 * - SuggestContentOutput - The return type for the suggestContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const SuggestContentInputSchema = z.object({
  prompt: z.string().describe('A prompt to generate QR code content from.'),
});
export type SuggestContentInput = z.infer<typeof SuggestContentInputSchema>;

const SuggestContentOutputSchema = z.string().describe('The suggested content for the QR code.');
export type SuggestContentOutput = z.infer<typeof SuggestContentOutputSchema>;

export async function suggestContent(input: SuggestContentInput): Promise<SuggestContentOutput> {
  return suggestContentFlow(input);
}

const suggestContentPrompt = ai.definePrompt(
    {
        name: 'suggestContentPrompt',
        input: {schema: SuggestContentInputSchema},
        output: {schema: SuggestContentOutputSchema},
        prompt: `You are an assistant that helps users generate content for QR codes.
The user will provide a prompt, and you should generate a URL or short text that is relevant to their request.
If the request implies a URL (like "my portfolio"), generate a plausible example URL. For instance, if the prompt is "my cool startup", you could suggest "https://coolstartup.com".
If it's for text, provide that text.
Keep the content concise and directly usable. Only return the suggested content itself, without any extra explanation, formatting or quotation marks.

User prompt: {{{prompt}}}
`,
    }
);

const suggestContentFlow = ai.defineFlow(
  {
    name: 'suggestContentFlow',
    inputSchema: SuggestContentInputSchema,
    outputSchema: SuggestContentOutputSchema,
  },
  async (input) => {
    const {output} = await suggestContentPrompt(input);
    return output!;
  }
);
