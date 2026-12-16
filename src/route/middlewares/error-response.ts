export type ErrorMapping = { [statusCode: number]: string };

type ResponseError = Error & { response: Response };

const isResponseError = (error: unknown): error is ResponseError =>
  error instanceof Error && 'response' in error && error.response instanceof Response;

export const toErrorResponse =
  (errorMapping: ErrorMapping, defaultMessage: string) =>
  (error: unknown): Response => {
    if (isResponseError(error)) {
      const message = errorMapping[error.response.status] ?? defaultMessage;
      return new Response(message, { status: error.response.status });
    }
    return new Response(defaultMessage, { status: 500 });
  };
