import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Shimmer } from "@/components/Shimmer";

describe("Shimmer", () => {
  it("renders an element when only the required height prop is supplied", () => {
    const { container } = render(<Shimmer height={40} />);

    expect(container.firstChild).not.toBeNull();
  });

  it("applies numeric width and height as pixel values on the inline style", () => {
    const { container } = render(<Shimmer width={200} height={40} />);
    const root = container.firstChild as HTMLElement;

    expect(root.style.width).toBe("200px");
    expect(root.style.height).toBe("40px");
  });

  it("applies string width and height verbatim on the inline style", () => {
    const { container } = render(<Shimmer width="100%" height="50vh" />);
    const root = container.firstChild as HTMLElement;

    expect(root.style.width).toBe("100%");
    expect(root.style.height).toBe("50vh");
  });

  it("defaults to rounded-lg when no rounded prop is provided", () => {
    const { container } = render(<Shimmer height={40} />);
    const root = container.firstChild as HTMLElement;

    expect(root.className).toContain("rounded-lg");
  });

  it("maps rounded='sm' to the rounded-sm class", () => {
    const { container } = render(<Shimmer height={40} rounded="sm" />);
    const root = container.firstChild as HTMLElement;

    expect(root.className).toContain("rounded-sm");
  });

  it("maps rounded='md' to the rounded-md class", () => {
    const { container } = render(<Shimmer height={40} rounded="md" />);
    const root = container.firstChild as HTMLElement;

    expect(root.className).toContain("rounded-md");
  });

  it("maps rounded='lg' to the rounded-lg class", () => {
    const { container } = render(<Shimmer height={40} rounded="lg" />);
    const root = container.firstChild as HTMLElement;

    expect(root.className).toContain("rounded-lg");
  });

  it("maps rounded='full' to the rounded-full class", () => {
    const { container } = render(<Shimmer height={40} rounded="full" />);
    const root = container.firstChild as HTMLElement;

    expect(root.className).toContain("rounded-full");
  });

  it("maps rounded='none' to the rounded-none class", () => {
    const { container } = render(<Shimmer height={40} rounded="none" />);
    const root = container.firstChild as HTMLElement;

    expect(root.className).toContain("rounded-none");
  });

  it("merges a custom className onto the outer element", () => {
    const { container } = render(
      <Shimmer height={40} className="my-custom-class" />,
    );
    const root = container.firstChild as HTMLElement;

    expect(root.className).toContain("my-custom-class");
  });
});
