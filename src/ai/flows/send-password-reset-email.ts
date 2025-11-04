
'use server';
/**
 * @fileOverview Simulates sending a password reset email.
 *
 * - sendPasswordResetEmail - A function that generates a mock reset link and logs it.
 * - SendPasswordResetEmailInput - The input type for the function.
 * - SendPasswordResetEmailOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const SendPasswordResetEmailInputSchema = z.object({
  email: z.string().describe("The user's email address or phone number to send the reset link to."),
});
export type SendPasswordResetEmailInput = z.infer<typeof SendPasswordResetEmailInputSchema>;

const SendPasswordResetEmailOutputSchema = z.object({
  success: z.boolean().describe('Whether the operation was successful.'),
  message: z.string().describe('A message detailing the result.'),
});
export type SendPasswordResetEmailOutput = z.infer<typeof SendPasswordResetEmailOutputSchema>;

export async function sendPasswordResetEmail(input: SendPasswordResetEmailInput): Promise<SendPasswordResetEmailOutput> {
  return sendPasswordResetEmailFlow(input);
}

const sendPasswordResetEmailFlow = ai.defineFlow(
  {
    name: 'sendPasswordResetEmailFlow',
    inputSchema: SendPasswordResetEmailInputSchema,
    outputSchema: SendPasswordResetEmailOutputSchema,
  },
  async ({ email }): Promise<SendPasswordResetEmailOutput> => {
    // In a real app, you would:
    // 1. Verify the user exists in your database.
    // 2. Generate a cryptographically secure, single-use token.
    // 3. Store the token's hash and expiry date in the database, associated with the user.
    // 4. Construct a password reset URL with the token.
    // 5. Use an email service (e.g., SendGrid, Mailgun) to send the email.

    // For this demo, we simulate the process.
    console.log(`[Flow] Initiating password reset for: ${email}`);

    const mockToken = `${Date.now().toString(36)}-${Math.random().toString(36).substring(2)}`;
    const mockResetLink = `http://localhost:9002/reset-password?token=${mockToken}`;

    // Log the simulated email to the server console. This is where you can find the "sent" email.
    console.log('\n--- SIMULATED PASSWORD RESET EMAIL ---');
    console.log(`To: ${email}`);
    console.log('From: no-reply@meloplayer.app');
    console.log('Subject: Reset Your MeloPlayer Password');
    console.log('\nHello,');
    console.log('You requested a password reset. Please click the link below to set a new password:');
    console.log(mockResetLink);
    console.log('\nIf you did not request this, you can safely ignore this email.');
    console.log('--- END OF SIMULATED EMAIL ---\n');

    return {
      success: true,
      message: 'Password reset email has been simulated successfully.',
    };
  }
);
