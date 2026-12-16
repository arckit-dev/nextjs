import { type ErrorMapping, toErrorResponse } from './error-response';

export const withErrorHandler =
  (errorMapping: ErrorMapping, defaultMessage: string) =>
  <TCtx extends object>(handler: (ctx: TCtx) => Promise<Response>) =>
  async (ctx: TCtx): Promise<Response> => {
    try {
      return await handler(ctx);
    } catch (error) {
      return toErrorResponse(errorMapping, defaultMessage)(error);
    }
  };
