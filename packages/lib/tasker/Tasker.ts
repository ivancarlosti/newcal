/* eslint-disable @typescript-eslint/no-explicit-any */

import { redactError } from "../redactError";
import type { ILogger } from "./types";

/**
 * Small in-process tasker base.
 *
 * New Cal has no external runner (Trigger.dev, SQS, Temporal, ...): the sync
 * implementation is the only implementation. The two dependency slots are
 * kept so callers can keep passing a single object without branching.
 */
export abstract class Tasker<T> {
  protected readonly tasker: T;
  protected readonly logger: ILogger;

  constructor(dependencies: {
    asyncTasker?: T;
    syncTasker: T;
    logger: ILogger;
  }) {
    this.logger = dependencies.logger;
    this.tasker = dependencies.syncTasker;
  }

  public async dispatch<K extends keyof T>(
    taskName: K,
    ...args: T[K] extends (...args: any[]) => any ? Parameters<T[K]> : never
  ): Promise<T[K] extends (...args: any[]) => any ? Awaited<ReturnType<T[K]>> : never> {
    this.logger.info(`Dispatching task '${String(taskName)}'`, { args });
    try {
      const method = this.tasker[taskName] as (...args: any[]) => any;
      return await method.apply(this.tasker, args);
    } catch (err) {
      this.logger.error(`Task '${String(taskName)}' failed.`, this.getErrorDetails(err));
      throw err;
    }
  }

  private getErrorDetails(err: unknown) {
    const redactedError = redactError(err);
    if (redactedError instanceof Error) {
      return {
        name: redactedError.name,
        message: redactedError.message,
        stack: redactedError.stack,
      };
    }

    return { message: String(redactedError) };
  }
}
