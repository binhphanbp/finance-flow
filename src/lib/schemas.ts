import { z } from 'zod';

export const newsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Please provide your email address.')
    .email('The email address you provided is invalid.'),
});

export type NewsletterInput = z.infer<typeof newsletterSchema>;

export const contactSchema = z.object({
  fullname: z
    .string()
    .trim()
    .min(2, 'Please provide your full name (at least 2 characters).')
    .max(100, 'Name must be under 100 characters.'),
  email: z
    .string()
    .trim()
    .min(1, 'Please provide your email address.')
    .email('The email address you provided is invalid.'),
  company: z
    .string()
    .trim()
    .max(100, 'Company name must be under 100 characters.')
    .optional()
    .or(z.literal('')),
  subject: z
    .string()
    .trim()
    .min(3, 'Please tell us how we can help.')
    .max(150, 'Subject must be under 150 characters.'),
  message: z
    .string()
    .trim()
    .min(10, 'Please enter a message of at least 10 characters.')
    .max(2000, 'Message must be under 2,000 characters.'),
});

export type ContactInput = z.infer<typeof contactSchema>;
