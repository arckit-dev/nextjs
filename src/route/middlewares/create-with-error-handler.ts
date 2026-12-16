import type { ErrorAttributes, ErrorLevel, ErrorReporter } from '@arckit/telemetry';
import { preservingAfter } from '../../telemetry/preserving-after';
import type { Scheduler } from '../../telemetry/scheduler';
import { type ErrorMapping, toErrorResponse } from './error-response';

type AttributesExtractor<TCtx> = (ctx: TCtx) => ErrorAttributes;

type ReportedErrorHandlerOptions<TCtx> = {
  readonly level?: ErrorLevel;
  readonly extractAttributes?: AttributesExtractor<TCtx>;
};

const toError = (caught: unknown): Error => (caught instanceof Error ? caught : new Error(String(caught)));

export const createWithErrorHandler =
  (reporter: ErrorReporter, schedule: Scheduler = preservingAfter) =>
  (errorMapping: ErrorMapping, defaultMessage: string) =>
  <TCtx extends object>(
    handler: (ctx: TCtx) => Promise<Response>,
    { level = 'error', extractAttributes }: ReportedErrorHandlerOptions<TCtx> = {}
  ) =>
  async (ctx: TCtx): Promise<Response> => {
    try {
      return await handler(ctx);
    } catch (error) {
      schedule(() => {
        reporter.captureException({
          error: toError(error),
          level,
          ...(extractAttributes ? { attributes: extractAttributes(ctx) } : {})
        });
      });
      return toErrorResponse(errorMapping, defaultMessage)(error);
    }
  };
