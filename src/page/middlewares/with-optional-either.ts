import { Result } from 'effect';

export const withOptionalEither =
  <TKey extends string, TContext, TData>(key: TKey, fetcher: (ctx: TContext) => Promise<Result.Result<TData, unknown>>) =>
  async (ctx: TContext, _props: unknown): Promise<{ ctx: { [K in TKey]: TData | null } }> => {
    const result = await fetcher(ctx);
    return { ctx: { [key]: Result.isSuccess(result) ? result.success : null } as { [K in TKey]: TData | null } };
  };
