import { z } from 'zod';

export const PersonalDetailsSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  pan: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Enter a valid PAN (e.g. ABCDE1234F)'),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter date as YYYY-MM-DD'),
});

export const AddressSchema = z.object({
  line1: z.string().min(5, 'Address must be at least 5 characters'),
  city: z.string().min(2, 'Enter a valid city'),
  pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
});

export type PersonalDetailsInput = z.infer<typeof PersonalDetailsSchema>;
export type AddressInput = z.infer<typeof AddressSchema>;
