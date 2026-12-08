import { Tasker } from "@calcom/lib/tasker/Tasker";
import type { ILogger } from "@calcom/lib/tasker/types";

import type { WebhookTaskPayload } from "../types/webhookTask";
import type { WebhookSyncTasker } from "./WebhookSyncTasker";
import type { IWebhookTasker, WebhookDeliveryResult } from "./types";

/**
 * Dependencies for WebhookTasker
 */
export interface WebhookTaskerDependencies {
  asyncTasker: WebhookSyncTasker;
  syncTasker: WebhookSyncTasker;
  logger: ILogger;
}

/**
 * Webhook Tasker with Async/Sync Fallback
 *
 * This tasker automatically selects the appropriate execution mode:
 * New Cal always delivers webhooks in-process: there is no external queue or
 * third-party runner. The async tasker slot exists only because the generic
 * Tasker base class keeps both slots.
 */
export class WebhookTasker extends Tasker<IWebhookTasker> {
  constructor(dependencies: WebhookTaskerDependencies) {
    super(dependencies);
  }

  async deliverWebhook(payload: WebhookTaskPayload): Promise<WebhookDeliveryResult> {
    return await this.dispatch("deliverWebhook", payload);
  }
}
