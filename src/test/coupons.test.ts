import { describe, expect, it } from "vitest";
import { billFor, findCoupon } from "@/lib/catalog";
describe("bill and coupons", () => {
  it("charges ₹25 delivery below ₹199, free at or above", () => {
    expect(billFor(198).delivery).toBe(25);
    expect(billFor(199).delivery).toBe(0);
  });
  it("TESSIMO50 needs ₹299", () => {
    expect(billFor(298, 298, findCoupon("tessimo50")).couponOff).toBe(0);
    expect(billFor(300, 300, findCoupon("TESSIMO50")).total).toBe(300 - 50 + 4);
  });
  it("FIRST20 caps at ₹100", () => {
    expect(billFor(200, 200, findCoupon("FIRST20")).couponOff).toBe(40);
    expect(billFor(1000, 1000, findCoupon("FIRST20")).couponOff).toBe(100);
  });
  it("FREEDEL waives delivery", () => {
    expect(billFor(100, 100, findCoupon("FREEDEL")).delivery).toBe(0);
  });
});
