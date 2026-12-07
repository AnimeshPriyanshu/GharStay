import { z } from 'zod';
import { BookingStatus, StayPurpose } from '@gharstay/shared';

const dateInputSchema = z.string().refine(
  (v) => /^\d{4}-\d{2}-\d{2}(T[\d:.+-Z]+)?$/.test(v) && !Number.isNaN(Date.parse(v)),
  { message: 'Invalid date format (expected YYYY-MM-DD or ISO datetime)' }
);

export const createBookingSchema = z.object({
  body: z.object({
    propertyId: z.string().cuid(),
    checkIn: dateInputSchema,
    checkOut: dateInputSchema,
    guests: z.number().int().positive().max(10),
    stayPurpose: z.nativeEnum(StayPurpose).optional(),
  }).refine(data => new Date(data.checkIn) < new Date(data.checkOut), {
    message: 'Check-in must be before check-out',
    path: ['checkOut'],
  }),
});

export const updateBookingSchema = z.object({
  params: z.object({ id: z.string().cuid() }),
  body: z.object({
    status: z.nativeEnum(BookingStatus).optional(),
    checkIn: dateInputSchema.optional(),
    checkOut: dateInputSchema.optional(),
    guests: z.number().int().positive().max(10).optional(),
  }).partial(),
});

export const bookingFiltersSchema = z.object({
  query: z.object({
    status: z.nativeEnum(BookingStatus).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(10),
  }),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>['body'];
export type UpdateBookingInput = z.infer<typeof updateBookingSchema>['body'];