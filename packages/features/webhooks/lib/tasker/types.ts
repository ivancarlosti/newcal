import type { WebhookTaskPayload } from "../types/webhookTask";

/**
 * Result of delivering a webhook task
 */
export type WebhookDeliveryResult = {
  taskId: string;
};

/**
 * Interface for webhook taskers.
 *
 * The only implementation is WebhookSyncTasker: delivery happens in-process
 * immediately after the booking event.
 */
export interface IWebhookTasker {
  deliverWebhook(payload: WebhookTaskPayload): Promise<WebhookDeliveryResult>;
}
