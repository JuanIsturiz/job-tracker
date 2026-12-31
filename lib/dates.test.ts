import { getWeekStart } from "@/lib/dates";
import { describe, expect, it } from "vitest";

describe("getWeekStart", () => {
  it("returns Monday for a Wednesday", () => {
    expect(getWeekStart("2026-12-30")).toBe("2026-12-28");
  });

  it("returns the same day for a Monday", () => {
    expect(getWeekStart("2026-12-28")).toBe("2026-12-28");
  });

  it("returns the Monday before for a Sunday, not the next day", () => {
    expect(getWeekStart("2026-12-27")).toBe("2026-12-21");
  });

  it("goes back to the previous year when the week crosses it", () => {
    expect(getWeekStart("2027-01-01")).toBe("2026-12-28");
  });
});
