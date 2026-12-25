/**
 * Zero-dependency typed TypeScript client for the FAIR Appraisers public
 * directory API, generated from `https://fairappraisers.org/openapi.json`
 * (OpenAPI 3.1.0, API v1.1.0).
 *
 * Free, read-only JSON access to public US appraiser profiles — no API key is
 * required.
 *
 * @module
 */

/** Default base origin for FAIR Appraisers endpoints. */
export const DEFAULT_BASE_URL = "https://fairappraisers.org";

/** Registry status filter values accepted by `GET /api/fair/directory`. */
export type RegistryStatus = "listed" | "verified";

/** Claim status for an appraiser profile. */
export type ProfileStatus = "claimed" | "unclaimed";

/** Per-state profile count entry in {@link DirectoryStats}. */
export interface StateProfileCount {
  /** Two-letter US state or jurisdiction code. */
  state?: string;
  /** Number of public profiles in this jurisdiction. */
  profiles?: number;
}

/** Current public directory summary counts. */
export interface DirectoryStats {
  totalProfiles?: number;
  /** Profiles with a website address on record; not a test that each site is online. */
  profilesWithWebsite?: number;
  /** Current profiles whose own website stated a fee when FAIR checked it. */
  profilesPublishingFee?: number;
  /** US states and districts with at least one profile. */
  jurisdictionsRepresented?: number;
  profilesWithoutState?: number;
  profilesByState?: StateProfileCount[];
}

/** Hourly median fee breakdown item in the 2026 fee report. */
export interface HourlyMedian {
  key?: string;
  label?: string;
  websites?: number;
  median?: number;
  low?: number;
  high?: number;
}

/** Dated 2026 fee report summary statistics. */
export interface FeeReport2026Stats {
  capturedAt?: string;
  websiteFeesCheckedOn?: string;
  totalProfiles?: number;
  profilesWithWebsite?: number;
  profilesPublishingFee?: number;
  hourlyUnit?: string;
  hourlyMedians?: HourlyMedian[];
}

/** Response payload for `GET /data/stats-summary.json`. */
export interface StatsSummary {
  schemaVersion: string;
  /** ISO 8601 date-time when the directory was read for these counts. */
  capturedAt: string;
  directory: DirectoryStats;
  feeReport2026: FeeReport2026Stats;
}

/** One public profile row in {@link FeePublishingProfiles}. */
export interface FeePublishingProfile {
  name: string;
  city?: string | null;
  state?: string | null;
  associations?: string[];
  specialties?: string[];
  profileUrl: string;
  publishesFeeOnOwnWebsite: boolean;
}

/** Response payload for `GET /data/fair-transparent-fee-profiles.json`. */
export interface FeePublishingProfiles {
  schemaVersion: string;
  capturedAt: string;
  feesCheckedOn?: string;
  count: number;
  profiles: FeePublishingProfile[];
}

/** Public association listing reference for an appraiser. */
export interface AssociationMembership {
  organization?: string;
  credentialLabel?: string | null;
  listingUrl?: string;
  checkedAt?: string;
  importedAt?: string;
}

/** Geographic coordinates for an appraiser office. */
export interface GeoCoordinates {
  latitude?: number;
  longitude?: number;
}

/**
 * One public appraiser profile. Fields not supplied by upstream sources are
 * omitted.
 */
export interface Appraiser {
  id: string;
  displayName: string;
  businessName?: string;
  /** Office city. It does not establish a service area. */
  city?: string;
  /** Two-letter US state code, or `null` if unavailable. */
  state: string | null;
  /** Specialty labels as listed by the source. */
  specialties: string[];
  /** Grouped categories derived by FAIR from the listing. */
  serviceCategories?: string[];
  /** Registry status. */
  tier: string;
  /** Whether the appraiser has claimed the profile. */
  profileStatus: ProfileStatus;
  website?: string;
  /** Page the profile data was taken from. */
  sourceEvidenceUrl?: string;
  sourceConfidence?: string;
  /** Association whose public member listing the profile came from (ASA, ISA or NAJA). */
  sourceOrganization?: string;
  sourceProfileUrl?: string;
  sourceCheckedAt?: string;
  sourceImportedAt?: string;
  /** Public association listings for this appraiser. */
  associationMemberships?: AssociationMembership[];
  /** Fee terms the appraiser published or supplied, when available. */
  feeModelStatement?: string;
  googleMapsUrl?: string;
  geo?: GeoCoordinates;
  joinedAt?: string;
  updatedAt?: string;
}

/** Error payload returned by FAIR API endpoints on 4xx/5xx responses. */
export interface FairApiErrorBody {
  success?: boolean;
  code?: string;
  message?: string;
}

/** Query parameters for `GET /api/fair/directory`. */
export interface ListAppraisersParams {
  /** Two-letter US state code, for example `"IL"`. */
  state?: string;
  /** One specialty label exactly as listed (case-insensitive), e.g. `"Fine Art"`. */
  specialty?: string;
  /** Partial text matched against name, business name, city, state, website, fee statement and specialties. */
  q?: string;
  /** Registry status filter (`"listed"` or `"verified"`). */
  status?: RegistryStatus;
  /** Profiles per page (default 50, maximum 100). */
  limit?: number;
  /** The `nextCursor` value from the previous page. */
  cursor?: string;
}

/** Response payload for `GET /api/fair/directory`. */
export interface ListAppraisersResponse {
  success: boolean;
  /** Total profiles matching the filters. */
  total: number;
  /** Number of profiles in this page. */
  count: number;
  /** Pass as `cursor` to read the next page; `null` on the last page. */
  nextCursor?: string | null;
  members: Appraiser[];
}

/** Response payload for `GET /api/fair/directory/{id}`. */
export interface GetAppraiserResponse {
  success: boolean;
  member: Appraiser;
}

/** Per-request options supported by all client methods. */
export interface RequestOptions {
  /** Optional `AbortSignal` to cancel the underlying `fetch` call. */
  signal?: AbortSignal;
  /** Additional HTTP headers merged into the request. */
  headers?: HeadersInit;
}

/** Configuration options for {@link FairAppraisersClient}. */
export interface FairAppraisersClientOptions {
  /**
   * Base origin URL for FAIR Appraisers.
   * @default "https://fairappraisers.org"
   */
  baseUrl?: string;
  /** Custom `fetch` implementation (useful for testing or custom runtimes). */
  fetch?: typeof globalThis.fetch;
  /** Default HTTP headers sent on every request. */
  headers?: HeadersInit;
}

/** Error thrown when a FAIR Appraisers endpoint returns a non-2xx status. */
export class FairApiError extends Error {
  /** HTTP status code returned by the server. */
  readonly status: number;
  /** Machine-readable error code from the JSON error body, if present. */
  readonly code?: string;
  /** Full request URL that failed. */
  readonly url: string;
  /** Parsed error payload, if the response body was valid JSON. */
  readonly body?: FairApiErrorBody;

  constructor(
    message: string,
    status: number,
    url: string,
    body?: FairApiErrorBody,
  ) {
    super(message);
    this.name = "FairApiError";
    this.status = status;
    this.url = url;
    this.body = body;
    this.code = body?.code;
  }
}

/**
 * Typed read-only client for the FAIR Appraisers public directory API.
 *
 * Covers all read-only endpoints documented in
 * `https://fairappraisers.org/openapi.json`:
 * - `getStatsSummary` (`GET /data/stats-summary.json`)
 * - `listFeePublishingProfiles` (`GET /data/fair-transparent-fee-profiles.json`)
 * - `listAppraisers` (`GET /api/fair/directory`)
 * - `getAppraiser` (`GET /api/fair/directory/{id}`)
 */
export class FairAppraisersClient {
  /** Normalized base origin URL (without trailing slash). */
  readonly baseUrl: string;
  readonly #fetch: typeof globalThis.fetch;
  readonly #defaultHeaders: HeadersInit | undefined;

  constructor(options: FairAppraisersClientOptions = {}) {
    const rawBaseUrl = options.baseUrl ?? DEFAULT_BASE_URL;
    this.baseUrl = rawBaseUrl.replace(/\/+$/, "");
    const fetchImpl = options.fetch ?? globalThis.fetch;
    if (typeof fetchImpl !== "function") {
      throw new Error(
        "No fetch implementation available. Pass options.fetch or run in a runtime with global fetch.",
      );
    }
    this.#fetch = fetchImpl;
    this.#defaultHeaders = options.headers;
  }

  /**
   * Get directory summary counts (`GET /data/stats-summary.json`).
   */
  async getStatsSummary(options?: RequestOptions): Promise<StatsSummary> {
    return await this.#getJson<StatsSummary>("/data/stats-summary.json", options);
  }

  /**
   * List public profiles whose own website states a fee
   * (`GET /data/fair-transparent-fee-profiles.json`).
   */
  async listFeePublishingProfiles(
    options?: RequestOptions,
  ): Promise<FeePublishingProfiles> {
    return await this.#getJson<FeePublishingProfiles>(
      "/data/fair-transparent-fee-profiles.json",
      options,
    );
  }

  /**
   * List public appraiser profiles (`GET /api/fair/directory`).
   *
   * Returns at most 100 profiles per page. Use `nextCursor` from the response
   * to request subsequent pages, or use {@link iterateAppraisers}.
   */
  async listAppraisers(
    params: ListAppraisersParams = {},
    options?: RequestOptions,
  ): Promise<ListAppraisersResponse> {
    const search = new URLSearchParams();
    if (params.state !== undefined) search.set("state", params.state);
    if (params.specialty !== undefined) search.set("specialty", params.specialty);
    if (params.q !== undefined) search.set("q", params.q);
    if (params.status !== undefined) search.set("status", params.status);
    if (params.limit !== undefined) search.set("limit", String(params.limit));
    if (params.cursor !== undefined) search.set("cursor", params.cursor);

    const query = search.toString();
    const path = query ? `/api/fair/directory?${query}` : "/api/fair/directory";
    return await this.#getJson<ListAppraisersResponse>(path, options);
  }

  /**
   * Get one public appraiser profile by id (`GET /api/fair/directory/{id}`).
   */
  async getAppraiser(
    id: string,
    options?: RequestOptions,
  ): Promise<GetAppraiserResponse> {
    if (!id || id.trim().length === 0) {
      throw new RangeError("Appraiser id must be a non-empty string.");
    }
    return await this.#getJson<GetAppraiserResponse>(
      `/api/fair/directory/${encodeURIComponent(id)}`,
      options,
    );
  }

  /**
   * Iterate over all matching public appraiser profiles across pages using
   * cursor-based pagination (`nextCursor`).
   */
  async *iterateAppraisers(
    params: Omit<ListAppraisersParams, "cursor"> = {},
    options?: RequestOptions,
  ): AsyncGenerator<Appraiser, void, undefined> {
    let cursor: string | undefined = undefined;
    const seenCursors = new Set<string>();

    while (true) {
      const page = await this.listAppraisers(
        cursor === undefined ? params : { ...params, cursor },
        options,
      );
      for (const member of page.members) {
        yield member;
      }
      if (!page.nextCursor || seenCursors.has(page.nextCursor)) {
        break;
      }
      seenCursors.add(page.nextCursor);
      cursor = page.nextCursor;
    }
  }

  async #getJson<T>(path: string, options?: RequestOptions): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers = new Headers(this.#defaultHeaders);
    if (!headers.has("accept")) {
      headers.set("accept", "application/json");
    }
    if (options?.headers) {
      const override = new Headers(options.headers);
      override.forEach((value, key) => {
        headers.set(key, value);
      });
    }

    const response = await this.#fetch(url, {
      method: "GET",
      headers,
      signal: options?.signal,
    });

    if (!response.ok) {
      let body: FairApiErrorBody | undefined;
      try {
        const parsed: unknown = await response.json();
        if (parsed && typeof parsed === "object") {
          body = parsed as FairApiErrorBody;
        }
      } catch {
        // Non-JSON error body; leave body undefined.
      }
      const message =
        body?.message ??
        `FAIR Appraisers API request failed with HTTP ${response.status} ${response.statusText}`.trim();
      throw new FairApiError(message, response.status, url, body);
    }

    return (await response.json()) as T;
  }
}

/**
 * Convenience factory that creates a {@link FairAppraisersClient}.
 */
export function createFairAppraisersClient(
  options?: FairAppraisersClientOptions,
): FairAppraisersClient {
  return new FairAppraisersClient(options);
}
