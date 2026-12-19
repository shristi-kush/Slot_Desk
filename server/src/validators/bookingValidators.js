import { z } from "zod";

const objectId = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid id");

export const createBookingSchema = z.object({
  body: z.object({
    driveId: objectId,
    slotId: objectId,
  }),
});

export const bookingIdSchema = z.object({
  params: z.object({
    id: objectId,
  }),
});

export const listByDriveSchema = z.object({
  query: z.object({
    driveId: objectId,
    status: z.enum(["open", "booked"]).optional(),
  }),
});
