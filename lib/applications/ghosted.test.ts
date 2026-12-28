import { getApplicationStatusLabel } from "@/lib/applications/ghosted";
import { describe, expect, it } from "vitest";

const today = "2026-12-25";

describe("getApplicationStatusLabel", () => {
  it("is still applied after exactly 14 days", () => {
    const application = {
      status: "applied",
      applied_at: "2026-12-11",
      lastFollowUpAt: null,
    };

    expect(getApplicationStatusLabel(application, today)).toBe("Applied");
  });

  it("is ghosted after 15 days", () => {
    const application = {
      status: "applied",
      applied_at: "2026-12-10",
      lastFollowUpAt: null,
    };

    expect(getApplicationStatusLabel(application, today)).toBe(
      "Applied (Ghosted)",
    );
  });

  it("counts from the last follow-up instead of the applied date", () => {
    const application = {
      status: "applied",
      applied_at: "2026-12-01",
      lastFollowUpAt: "2026-12-20",
    };

    expect(getApplicationStatusLabel(application, today)).toBe("Applied");
  });

  it("is ghosted when the last follow-up is also old", () => {
    const application = {
      status: "applied",
      applied_at: "2026-11-01",
      lastFollowUpAt: "2026-12-01",
    };

    expect(getApplicationStatusLabel(application, today)).toBe(
      "Applied (Ghosted)",
    );
  });

  it("is never ghosted once the company has replied", () => {
    const application = {
      status: "replied",
      applied_at: "2026-11-01",
      lastFollowUpAt: null,
    };

    expect(getApplicationStatusLabel(application, today)).toBe("Replied");
  });
});
