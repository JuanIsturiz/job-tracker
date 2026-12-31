import {
  countApplicationsThisWeek,
  formatResponseRate,
  getResponseRate,
  getSourceCounts,
} from "@/lib/applications/stats";
import { describe, expect, it } from "vitest";

describe("getResponseRate", () => {
  it("is null when there are no applications", () => {
    expect(getResponseRate([])).toBe(null);
  });

  it("is 0 when no application has a response", () => {
    const applications = [
      { application_events: [] },
      { application_events: [] },
    ];

    expect(getResponseRate(applications)).toBe(0);
  });

  it.each(["replied", "interview", "offer", "rejected"])(
    "counts %s as a response",
    (type) => {
      const applications = [
        { application_events: [{ type }] },
        { application_events: [] },
      ];

      expect(getResponseRate(applications)).toBe(0.5);
    },
  );

  it.each(["withdrawn", "follow_up", "note"])(
    "does not count %s as a response",
    (type) => {
      const applications = [{ application_events: [{ type }] }];

      expect(getResponseRate(applications)).toBe(0);
    },
  );

  it("counts an application once, even with several responses", () => {
    const applications = [
      { application_events: [{ type: "replied" }, { type: "interview" }] },
      { application_events: [] },
    ];

    expect(getResponseRate(applications)).toBe(0.5);
  });

  it("still counts a reply after the user withdraws", () => {
    const applications = [
      { application_events: [{ type: "replied" }, { type: "withdrawn" }] },
    ];

    expect(getResponseRate(applications)).toBe(1);
  });
});

describe("formatResponseRate", () => {
  it("shows a dash when there is no rate", () => {
    expect(formatResponseRate(null)).toBe("—");
  });

  it("shows 0% when nobody has answered", () => {
    expect(formatResponseRate(0)).toBe("0%");
  });

  it("rounds to a whole percentage", () => {
    expect(formatResponseRate(8 / 13)).toBe("62%");
  });
});

describe("getSourceCounts", () => {
  it("lists the most used source first", () => {
    const applications = [
      { source: "linkedin" },
      { source: "indeed" },
      { source: "indeed" },
    ];
    expect(getSourceCounts(applications)).toStrictEqual([
      { source: "indeed", count: 2 },
      { source: "linkedin", count: 1 },
    ]);
  });

  it("keeps the order of the sources list when counts are equal", () => {
    const applications = [
      { source: "referral" },
      { source: "indeed" },
      { source: "linkedin" },
    ];

    expect(getSourceCounts(applications)).toStrictEqual([
      { source: "linkedin", count: 1 },
      { source: "indeed", count: 1 },
      { source: "referral", count: 1 },
    ]);
  });

  it("is empty when there are no applications", () => {
    expect(getSourceCounts([])).toStrictEqual([]);
  });
});

describe("countApplicationsThisWeek", () => {
  it("counts applications within range", () => {
    const applications = [
      {
        applied_at: "2026-12-30",
      },
      {
        applied_at: "2026-12-29",
      },
      {
        applied_at: "2026-12-28",
      },
      {
        applied_at: "2026-12-27",
      },
    ];
    expect(countApplicationsThisWeek(applications, "2026-12-30")).toBe(3);
  });

  it("leaves out an application dated later this week", () => {
    const applications = [
      { applied_at: "2026-12-30" },
      { applied_at: "2026-12-31" },
    ];

    expect(countApplicationsThisWeek(applications, "2026-12-30")).toBe(1);
  });

  it("is 0 when there are no applications", () => {
    expect(countApplicationsThisWeek([], "2026-12-30")).toBe(0);
  });
});
