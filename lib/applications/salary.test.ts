import { formatSalary } from "@/lib/applications/salary";
import { describe, expect, it } from "vitest";

describe("formatSalary", () => {
  it("shows the salary with its currency", () => {
    const salary = {
      salary_currency: "USD",
      salary_max: 4000,
      salary_min: 3000,
    };

    expect(formatSalary(salary)).toBe("USD\u00a03,000\u20134,000");
  });

  it("throws when there is a salary without a currency", () => {
    const salary = {
      salary_currency: null,
      salary_max: null,
      salary_min: 3000,
    };

    expect(() => formatSalary(salary)).toThrow(
      "Salary amount without currency",
    );
  });

  it("shows a dash when there is no salary", () => {
    const salary = {
      salary_currency: null,
      salary_max: null,
      salary_min: null,
    };

    expect(formatSalary(salary)).toBe("—");
  });

  it("shows one amount when min and max are equal", () => {
    const salary = {
      salary_currency: "USD",
      salary_max: 3000,
      salary_min: 3000,
    };

    expect(formatSalary(salary)).toBe("USD\u00a03,000");
  });

  it("shows only the minimum when there is no maximum", () => {
    const salary = {
      salary_currency: "USD",
      salary_max: null,
      salary_min: 3000,
    };

    expect(formatSalary(salary)).toBe("From\u00a0USD\u00a03,000");
  });

  it("shows only the maximum when there is no minimum", () => {
    const salary = {
      salary_currency: "USD",
      salary_max: 4000,
      salary_min: null,
    };

    expect(formatSalary(salary)).toBe("Up\u00a0to\u00a0USD\u00a04,000");
  });

  it("treats 0 as an amount, not as empty", () => {
    const salary = {
      salary_currency: "USD",
      salary_max: null,
      salary_min: 0,
    };

    expect(formatSalary(salary)).toBe("From\u00a0USD\u00a00");
  });
});
