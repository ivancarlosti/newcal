import { Logger } from "@/lib/logger.bridge";
import { BookingEmailAndSmsSyncTaskerService } from "@/lib/services/tasker/booking-emails-sms-sync-tasker.service";
import { Injectable } from "@nestjs/common";

import { BookingEmailAndSmsTasker as BaseBookingEmailAndSmsTasker } from "@calcom/platform-libraries/bookings";

@Injectable()
export class BookingEmailAndSmsTasker extends BaseBookingEmailAndSmsTasker {
  constructor(syncTasker: BookingEmailAndSmsSyncTaskerService, logger: Logger) {
    super({
      logger,
      asyncTasker: syncTasker,
      syncTasker: syncTasker,
    });
  }
}
