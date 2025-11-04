
'use server';
/**
 * @fileOverview Simulates sending various transactional emails like welcome messages and profile updates.
 *
 * - sendNotificationEmail - A function that dispatches different notification types.
 * - SendNotificationEmailInput - The input type for the function.
 * - SendNotificationEmailOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const NotificationTypeSchema = z.enum(['welcome', 'profileUpdate']);
export type NotificationType = z.infer<typeof NotificationTypeSchema>;

const SendNotificationEmailInputSchema = z.object({
  email: z.string().email().describe("The user's email address to send the notification to."),
  name: z.string().describe("The user's name for personalization."),
  notificationType: NotificationTypeSchema.describe("The type of notification to send."),
});
export type SendNotificationEmailInput = z.infer<typeof SendNotificationEmailInputSchema>;

const SendNotificationEmailOutputSchema = z.object({
  success: z.boolean().describe('Whether the operation was successful.'),
  message: z.string().describe('A message detailing the result.'),
});
export type SendNotificationEmailOutput = z.infer<typeof SendNotificationEmailOutputSchema>;

export async function sendNotificationEmail(input: SendNotificationEmailInput): Promise<SendNotificationEmailOutput> {
  return sendNotificationEmailFlow(input);
}

const sendNotificationEmailFlow = ai.defineFlow(
  {
    name: 'sendNotificationEmailFlow',
    inputSchema: SendNotificationEmailInputSchema,
    outputSchema: SendNotificationEmailOutputSchema,
  },
  async ({ email, name, notificationType }): Promise<SendNotificationEmailOutput> => {
    // In a real app, you would integrate with an email service provider here.
    // For this demo, we simulate the process by logging to the console.
    console.log(`[Flow] Initiating '${notificationType}' notification for: ${email}`);

    let subject = '';
    let body = '';

    switch (notificationType) {
      case 'welcome':
        subject = 'Welcome to MeloPlayer!';
        body = `Hi ${name},\n\nWelcome to MeloPlayer! We're thrilled to have you join our community. You can now upload your own songs, create playlists, and use our AI DJ to explore music.\n\nHappy listening!\n\nThe MeloPlayer Team`;
        break;
      case 'profileUpdate':
        subject = 'Your MeloPlayer Profile Has Been Updated';
        body = `Hi ${name},\n\nThis is a confirmation that your profile details on MeloPlayer were successfully updated.\n\nIf you did not make this change, please contact our support team immediately or secure your account.\n\nThe MeloPlayer Team`;
        break;
      default:
        // This case should not be reachable if using TypeScript correctly
        return { success: false, message: 'Invalid notification type specified.' };
    }

    // Log the simulated email to the server console. This is where you can see the "sent" email.
    console.log('\n--- SIMULATED TRANSACTIONAL EMAIL ---');
    console.log(`To: ${email}`);
    console.log('From: no-reply@meloplayer.app');
    console.log(`Subject: ${subject}`);
    console.log('\n' + body);
    console.log('--- END OF SIMULATED EMAIL ---\n');

    return {
      success: true,
      message: `Simulated '${notificationType}' email sent successfully to the console.`,
    };
  }
);
