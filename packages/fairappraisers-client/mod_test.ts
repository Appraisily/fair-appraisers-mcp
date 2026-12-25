import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createFairAppraisersClient,
  DEFAULT_BASE_URL,
  FairApiError,
  FairAppraisersClient,
  type Appraiser,
  type FeePublishingProfiles,
  type GetAppraiserResponse,
  type ListAppraisersResponse,
  type StatsSummary,
} from "./mod.ts";

interface RecordedRequest {
  url: string;
  method: string;
  headers: Headers;
  signal: AbortSignal | null | undefined;
}

function createMockFetch(
  handler: (req: RecordedRequest) => Response | Promise<Response>,
): {
  fetch: typeof globalThis.fetch;
  requests: RecordedRequest[];
} {
  const requests: RecordedRequest[] = [];
  const fetchMock: typeof globalThis.fetch = async (input, init) => {
    const url = typeof input === "string"
      ? input
      : input instanceof URL
      ? input.toString()
      : input.url;
    const req: RecordedRequest = {
      url,
      method: init?.method ?? "GET",
      headers: new Headers(init?.headers),
      signal: init?.signal,
    };
    requests.push(req);
    return await handler(req);
  };
  return { fetch: fetchMock, requests };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const SAMPLE_APPRAISER: Appraiser = {
  id: "appraiser-123",
  displayName: "Alex Morgan, ASA",
  businessName: "Morgan Fine Art Appraisals",
  city: "Chicago",
  state: "IL",
  specialties: ["Fine Art", "Antiques"],
  serviceCategories: ["Fine Art"],
  tier: "listed",
  profileStatus: "unclaimed",
  website: "https://example.org",
  sourceOrganization: "ASA",
  associationMemberships: [
    {
      organization: "ASA",
      credentialLabel: "Accredited Senior Appraiser",
      listingUrl: "https://example.org/asa/123",
    },
  ],
  geo: { latitude: 41.8781, longitude: -87.6298 },
};

describe("FairAppraisersClient", () => {
  it("defaults baseUrl to https://fairappraisers.org and trims trailing slashes", () => {
    const { fetch } = createMockFetch(() => jsonResponse({}));
    const defaultClient = createFairAppraisersClient({ fetch });
    assert.equal(defaultClient.baseUrl, DEFAULT_BASE_URL);
    assert.equal(defaultClient.baseUrl, "https://fairappraisers.org");

    const customClient = new FairAppraisersClient({
      baseUrl: "https://staging.fairappraisers.org///",
      fetch,
    });
    assert.equal(customClient.baseUrl, "https://staging.fairappraisers.org");
  });

  it("fetches stats summary from /data/stats-summary.json", async () => {
    const payload: StatsSummary = {
      schemaVersion: "1.0.0",
      capturedAt: "2026-12-25T00:00:00Z",
      directory: {
        totalProfiles: 1850,
        profilesWithWebsite: 1420,
        profilesPublishingFee: 310,
        jurisdictionsRepresented: 50,
        profilesWithoutState: 0,
        profilesByState: [{ state: "IL", profiles: 85 }],
      },
      feeReport2026: {
        capturedAt: "2026-04-01T00:00:00Z",
        websiteFeesCheckedOn: "2026-03-31",
        totalProfiles: 1800,
        profilesWithWebsite: 1400,
        profilesPublishingFee: 300,
        hourlyUnit: "USD/hour",
        hourlyMedians: [
          {
            key: "fine-art",
            label: "Fine Art",
            websites: 90,
            median: 250,
            low: 150,
            high: 400,
          },
        ],
      },
    };
    const { fetch, requests } = createMockFetch(() => jsonResponse(payload));
    const client = new FairAppraisersClient({ fetch });

    const result = await client.getStatsSummary();
    assert.deepEqual(result, payload);
    assert.equal(requests.length, 1);
    assert.equal(
      requests[0].url,
      "https://fairappraisers.org/data/stats-summary.json",
    );
    assert.equal(requests[0].method, "GET");
    assert.equal(requests[0].headers.get("accept"), "application/json");
  });

  it("fetches fee-publishing profiles from /data/fair-transparent-fee-profiles.json", async () => {
    const payload: FeePublishingProfiles = {
      schemaVersion: "1.0.0",
      capturedAt: "2026-12-25T00:00:00Z",
      feesCheckedOn: "2026-12-01",
      count: 1,
      profiles: [
        {
          name: "Alex Morgan, ASA",
          city: "Chicago",
          state: "IL",
          associations: ["ASA"],
          specialties: ["Fine Art"],
          profileUrl: "https://fairappraisers.org/appraisers/alex-morgan/",
          publishesFeeOnOwnWebsite: true,
        },
      ],
    };
    const { fetch, requests } = createMockFetch(() => jsonResponse(payload));
    const client = new FairAppraisersClient({ fetch });

    const result = await client.listFeePublishingProfiles();
    assert.deepEqual(result, payload);
    assert.equal(
      requests[0].url,
      "https://fairappraisers.org/data/fair-transparent-fee-profiles.json",
    );
  });

  it("lists appraisers with and without query parameters", async () => {
    const page: ListAppraisersResponse = {
      success: true,
      total: 1,
      count: 1,
      nextCursor: null,
      members: [SAMPLE_APPRAISER],
    };
    const { fetch, requests } = createMockFetch(() => jsonResponse(page));
    const client = new FairAppraisersClient({ fetch });

    const unfiltered = await client.listAppraisers();
    assert.deepEqual(unfiltered, page);
    assert.equal(
      requests[0].url,
      "https://fairappraisers.org/api/fair/directory",
    );

    await client.listAppraisers({
      state: "IL",
      specialty: "Fine Art",
      q: "Morgan",
      status: "listed",
      limit: 25,
      cursor: "cur_abc",
    });
    const parsedUrl = new URL(requests[1].url);
    assert.equal(parsedUrl.origin, "https://fairappraisers.org");
    assert.equal(parsedUrl.pathname, "/api/fair/directory");
    assert.equal(parsedUrl.searchParams.get("state"), "IL");
    assert.equal(parsedUrl.searchParams.get("specialty"), "Fine Art");
    assert.equal(parsedUrl.searchParams.get("q"), "Morgan");
    assert.equal(parsedUrl.searchParams.get("status"), "listed");
    assert.equal(parsedUrl.searchParams.get("limit"), "25");
    assert.equal(parsedUrl.searchParams.get("cursor"), "cur_abc");
  });

  it("gets a single appraiser by encoded id and rejects blank id", async () => {
    const payload: GetAppraiserResponse = {
      success: true,
      member: SAMPLE_APPRAISER,
    };
    const { fetch, requests } = createMockFetch(() => jsonResponse(payload));
    const client = new FairAppraisersClient({ fetch });

    const result = await client.getAppraiser("id/with space");
    assert.deepEqual(result, payload);
    assert.equal(
      requests[0].url,
      "https://fairappraisers.org/api/fair/directory/id%2Fwith%20space",
    );

    await assert.rejects(() => client.getAppraiser("   "), RangeError);
  });

  it("paginates through all pages with iterateAppraisers", async () => {
    const page1: ListAppraisersResponse = {
      success: true,
      total: 2,
      count: 1,
      nextCursor: "cursor-2",
      members: [SAMPLE_APPRAISER],
    };
    const secondAppraiser: Appraiser = {
      ...SAMPLE_APPRAISER,
      id: "appraiser-456",
      displayName: "Jordan Lee, ISA",
    };
    const page2: ListAppraisersResponse = {
      success: true,
      total: 2,
      count: 1,
      nextCursor: null,
      members: [secondAppraiser],
    };

    const { fetch, requests } = createMockFetch((req) => {
      const url = new URL(req.url);
      if (url.searchParams.get("cursor") === "cursor-2") {
        return jsonResponse(page2);
      }
      return jsonResponse(page1);
    });
    const client = new FairAppraisersClient({ fetch });

    const collected: Appraiser[] = [];
    for await (
      const appraiser of client.iterateAppraisers({ state: "IL", limit: 1 })
    ) {
      collected.push(appraiser);
    }

    assert.equal(collected.length, 2);
    assert.deepEqual(
      collected.map((a) => a.id),
      ["appraiser-123", "appraiser-456"],
    );
    assert.equal(requests.length, 2);
    assert.equal(
      requests[0].url,
      "https://fairappraisers.org/api/fair/directory?state=IL&limit=1",
    );
    assert.equal(
      requests[1].url,
      "https://fairappraisers.org/api/fair/directory?state=IL&limit=1&cursor=cursor-2",
    );
  });

  it("forwards custom headers and AbortSignal", async () => {
    const controller = new AbortController();
    const { fetch, requests } = createMockFetch(() =>
      jsonResponse({
        success: true,
        total: 0,
        count: 0,
        nextCursor: null,
        members: [],
      })
    );
    const client = new FairAppraisersClient({
      baseUrl: "https://mirror.example.org",
      fetch,
      headers: { "x-client-name": "unit-test" },
    });

    await client.listAppraisers(
      {},
      {
        signal: controller.signal,
        headers: { "x-request-id": "req-42" },
      },
    );

    assert.equal(
      requests[0].url,
      "https://mirror.example.org/api/fair/directory",
    );
    assert.equal(requests[0].headers.get("x-client-name"), "unit-test");
    assert.equal(requests[0].headers.get("x-request-id"), "req-42");
    assert.equal(requests[0].signal, controller.signal);
  });

  it("throws FairApiError with structured metadata on 4xx/5xx responses", async () => {
    const { fetch } = createMockFetch((req) => {
      if (req.url.endsWith("/missing")) {
        return jsonResponse(
          {
            success: false,
            code: "NOT_FOUND",
            message: "No public profile with that id.",
          },
          404,
        );
      }
      return new Response("Internal Server Error", {
        status: 500,
        statusText: "Internal Server Error",
      });
    });
    const client = new FairAppraisersClient({ fetch });

    await assert.rejects(
      () => client.getAppraiser("missing"),
      (err: unknown) => {
        assert.ok(err instanceof FairApiError);
        assert.equal(err.status, 404);
        assert.equal(err.code, "NOT_FOUND");
        assert.equal(err.message, "No public profile with that id.");
        assert.equal(
          err.url,
          "https://fairappraisers.org/api/fair/directory/missing",
        );
        assert.equal(err.body?.success, false);
        return true;
      },
    );

    await assert.rejects(
      () => client.getStatsSummary(),
      (err: unknown) => {
        assert.ok(err instanceof FairApiError);
        assert.equal(err.status, 500);
        assert.equal(err.code, undefined);
        assert.equal(err.body, undefined);
        assert.match(err.message, /HTTP 500/);
        return true;
      },
    );
  });
});
