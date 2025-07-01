'use server';
/**
 * @fileOverview An AI flow to suggest colors for a QR code.
 *
 * - suggestColors - A function that handles the color suggestion process.
 * - SuggestColorsInput - The input type for the suggestColors function.
 * - SuggestColorsOutput - The return type for the suggestColors function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const SuggestColorsInputSchema = z.object({
  prompt: z.string().describe('A prompt to generate QR code colors from, like "ocean theme" or "sunset colors".'),
});
export type SuggestColorsInput = z.infer<typeof SuggestColorsInputSchema>;

const SuggestColorsOutputSchema = z.object({
    fgColor: z.string().describe("The suggested foreground color as a hex code, e.g., #000000."),
    bgColor: z.string().describe("The suggested background color as a hex code, e.g., #FFFFFF."),
});
export type SuggestColorsOutput = z.infer<typeof SuggestColorsOutputSchema>;

export async function suggestColors(input: SuggestColorsInput): Promise<SuggestColorsOutput> {
  return suggestColorsFlow(input);
}

const suggestColorsPrompt = ai.definePrompt(
    {
        name: 'suggestColorsPrompt',
        input: {schema: SuggestColorsInputSchema},
        output: {schema: SuggestColorsOutputSchema},
        prompt: `You are a design assistant that helps users generate a color palette for their QR codes.
The user will provide a prompt describing a theme. You should suggest a foreground and a background color that are visually appealing, have high contrast for scannability, and are relevant to the theme.
Provide the colors as hex codes.

For example, if the prompt is "ocean theme", you might suggest a dark blue foreground and a light cyan background.

User prompt: {{{prompt}}}
`,
    }
);

const suggestColorsFlow = ai.defineFlow(
  {
    name: 'suggestColorsFlow',
    inputSchema: SuggestColorsInputSchema,
    outputSchema: SuggestColorsOutputSchema,
  },
  async (input) => {
    const {output} = await suggestColorsPrompt(input);
    return output!;
  }
);
