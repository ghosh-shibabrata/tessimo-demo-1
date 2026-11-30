import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CAROUSEL_CATEGORIES } from "@/components/PremiumCategoryCarousel3D";
import {
  OnItemAddedProvider,
  PremiumDeliveryDrone3D,
  onItemAdded,
} from "@/components/PremiumDeliveryDrone3D";
import { Tilt3D } from "@/components/Tilt3D";

describe("3D components", () => {
  it("defines 5 Tessimo category panes for the 3D carousel", () => {
    expect(CAROUSEL_CATEGORIES).toHaveLength(5);
    const labels = CAROUSEL_CATEGORIES.map((c) => c.label);
    expect(labels).toEqual([
      "Fresh Fruits",
      "Snacks & Drinks",
      "Instant Meals",
      "Bakery",
      "Dairy & Eggs",
    ]);
  });

  it("renders PremiumDeliveryDrone3D safely with onItemAdded prop and context", () => {
    render(
      <OnItemAddedProvider>
        <PremiumDeliveryDrone3D onItemAdded={1} />
      </OnItemAddedProvider>,
    );
    expect(screen.getByLabelText("3D Delivery Drone")).toBeInTheDocument();
    expect(onItemAdded).toBeDefined();
  });

  it("renders Tilt3D children cleanly", () => {
    render(
      <Tilt3D>
        <span>3D Card Content</span>
      </Tilt3D>,
    );
    expect(screen.getByText("3D Card Content")).toBeInTheDocument();
  });
});
