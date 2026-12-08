import { z } from "zod";

export const calendarsTaskSchema = z.object({
  userId: z.number(),
});

type WithVoidReturns<T> = {
  [K in keyof T]: T[K] extends (...args: infer P) => unknown ? (...args: P) => void : T[K];
};

export type CalendarsTaskPayload = z.infer<typeof calendarsTaskSchema>;

export interface ICalendarsTasker {
  ensureDefaultCalendars(payload: CalendarsTaskPayload): Promise<{ runId: string }>;
}

export type CalendarsTasks = WithVoidReturns<Pick<ICalendarsTasker, "ensureDefaultCalendars">>;
