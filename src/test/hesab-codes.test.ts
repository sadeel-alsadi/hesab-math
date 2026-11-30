import { describe, expect, it } from "vitest";
import { CREDITS_PER_JOD, FREE_LESSONS, isFree, isValidCode, makeCode, WHATSAPP_NUMBER } from "@/hesab/data";

describe("voucher codes", () => {
  it("accepts the HESAB100 test code", () => expect(isValidCode("hesab100")).toBe(true));
  it("accepts generated codes", () => expect(isValidCode(makeCode())).toBe(true));
  it("rejects made-up codes", () => expect(isValidCode("HSB-AAAAAA-ZZ")).toBe(false));
  it("first 4 lessons are free, lesson 5 is locked", () => { expect(FREE_LESSONS).toBe(4); expect(isFree(4)).toBe(true); expect(isFree(5)).toBe(false); });
  it("1 JOD / a voucher gives 4 credits", () => expect(CREDITS_PER_JOD).toBe(4));
  it("directs payment confirmations to the supplied WhatsApp number", () => {
    expect(WHATSAPP_NUMBER).toBe("962795545965");
  });
});
