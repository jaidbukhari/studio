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
        prompt: `You are a design assistant specializing in creating visually appealing and highly scannable QR code color palettes.
The user will provide a prompt describing a theme or a style. Your task is to suggest a foreground color and a background color.

Consider the following:
1.  **High Contrast**: The most important factor for scannability. There must be a significant difference in brightness between the foreground and background. Dark foreground on a light background is safest.
2.  **Theme Relevance**: The colors should match the user's prompt, whether it's a concrete theme (e.g., "ocean", "forest") or an abstract style (e.g., "modern", "minimal", "playful", "elegant", "corporate").
3.  **Aesthetics**: The colors should be harmonious and visually pleasing.

Provide the colors as hex codes.

For example:
-   If the prompt is "playful", you might suggest a vibrant color like #FF5733 (vibrant orange) on a light, complementary background like #FFF3E0 (pale orange).
-   If the prompt is "elegant", you might suggest a deep, rich color like #4A235A (deep purple) on a soft, light background like #F5EEF8 (lavender blush).
-   If the prompt is "corporate", you might suggest a professional blue like #004085 on a clean white like #FFFFFF.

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
