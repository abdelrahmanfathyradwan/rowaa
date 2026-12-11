import 'server-only';

const DEFAULT_ENDPOINT = 'https://graphql.wuilt.com/';
const DEFAULT_TIMEOUT_MS = 15_000;

type GraphQLErrorItem = {
  message?: string;
  extensions?: {
    code?: string;
  };
};

type GraphQLResponse<T> = {
  data?: T;
  errors?: GraphQLErrorItem[];
};

export type WuiltGraphQLOptions = {
  timeoutMs?: number;
  headers?: Record<string, string>;
  revalidate?: number;
};

export class WuiltApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 502,
    public readonly graphqlErrors?: Array<{ message: string; code?: string }>
  ) {
    super(message);
    this.name = 'WuiltApiError';
  }
}

function getWuiltEndpoint(): string {
  return process.env.WUILT_GRAPHQL_ENDPOINT?.trim() || DEFAULT_ENDPOINT;
}

function getWuiltApiKey(): string {
  const apiKey = process.env.WUILT_API_KEY?.trim();
  if (!apiKey) {
    throw new WuiltApiError(
      'WUILT_API_KEY is missing. Add a valid key to .env.local.',
      500
    );
  }
  return apiKey;
}

export function getWuiltStoreId(): string {
  const storeId = process.env.WUILT_STORE_ID?.trim();
  if (!storeId) {
    throw new WuiltApiError(
      'WUILT_STORE_ID is missing from .env.local.',
      500
    );
  }
  return storeId;
}

function sanitizeGraphQLErrors(
  errors: GraphQLErrorItem[]
): Array<{ message: string; code?: string }> {
  return errors.map((err) => ({
    message: err.message || 'Unknown GraphQL error',
    ...(err.extensions?.code ? { code: err.extensions.code } : {}),
  }));
}

export async function wuiltGraphQL<T>(
  query: string,
  variables: Record<string, unknown> = {},
  options: WuiltGraphQLOptions = {}
): Promise<T> {
  const endpoint = getWuiltEndpoint();
  const apiKey = getWuiltApiKey();
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': apiKey,
        ...options.headers,
      },
      body: JSON.stringify({ query, variables }),
      ...(typeof options.revalidate === 'number'
        ? { next: { revalidate: options.revalidate } }
        : { cache: 'no-store' as const }),
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new WuiltApiError(
        `Wuilt API request timed out after ${timeoutMs}ms.`,
        504
      );
    }
    throw new WuiltApiError('Failed to reach Wuilt API.', 502);
  } finally {
    clearTimeout(timer);
  }

  const payload = (await response.json().catch(() => null)) as GraphQLResponse<T> | null;

  if (payload?.errors?.length) {
    const safeErrors = sanitizeGraphQLErrors(payload.errors);
    const summary = safeErrors.map((e) => e.message).join('; ');
    throw new WuiltApiError(
      `Wuilt GraphQL error (HTTP ${response.status}): ${summary}`,
      response.ok ? 502 : response.status,
      safeErrors
    );
  }

  if (!response.ok) {
    throw new WuiltApiError(
      `Wuilt API returned HTTP ${response.status}.`,
      response.status
    );
  }

  if (!payload?.data) {
    throw new WuiltApiError('Wuilt API response did not contain data.', 502);
  }

  return payload.data;
}
