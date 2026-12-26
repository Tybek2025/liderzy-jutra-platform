import { describe, expect, it } from "vitest";

import { makeRegisterSchema } from "./register.schema";

import type i18next from "i18next";

const t = ((key: string) => key) as unknown as typeof i18next.t;

const validBaseData = {
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  password: "StrongPass123!",
  language: "en",
  birthday: "",
  ageConfirmed16Plus: true,
  acceptedTermsAndPrivacy: true,
};

describe("makeRegisterSchema", () => {
  it.each(["firstName", "lastName"])("limits %s to 64 characters", (field) => {
    const schema = makeRegisterSchema(t, undefined, []);
    expect(schema.safeParse({ ...validBaseData, [field]: "é".repeat(64) }).success).toBe(true);
    expect(schema.safeParse({ ...validBaseData, [field]: "é".repeat(65) }).success).toBe(false);
  });

  it("validates required checkboxes even when age limit is not configured", () => {
    const schema = makeRegisterSchema(t, undefined, ["consent-1"]);

    const result = schema.safeParse({
      ...validBaseData,
      formAnswers: {
        "consent-1": false,
      },
    });

    expect(result.success).toBe(false);

    if (result.success) return;

    expect(result.error.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ["formAnswers", "consent-1"],
          message: "registerView.validation.requiredCheckbox",
        }),
      ]),
    );
  });

  it("requires 16+ age confirmation and terms/privacy acceptance", () => {
    const schema = makeRegisterSchema(t, undefined, []);

    const result = schema.safeParse({
      ...validBaseData,
      ageConfirmed16Plus: false,
      acceptedTermsAndPrivacy: false,
    });

    expect(result.success).toBe(false);

    if (result.success) return;

    expect(result.error.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ["ageConfirmed16Plus"],
          message: "registerView.validation.age16Required",
        }),
        expect.objectContaining({
          path: ["acceptedTermsAndPrivacy"],
          message: "registerView.validation.termsRequired",
        }),
      ]),
    );
  });
});
