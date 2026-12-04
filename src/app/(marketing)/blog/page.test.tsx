// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import BlogPage from "./page"

afterEach(cleanup)

describe("blog index", () => {
  it("links to the link in bio vs personal website guide", () => {
    render(<BlogPage />)

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("A clearer home for your work online.")
    expect(screen.getAllByRole("link", { name: /Link in bio vs. personal website/ })[0].getAttribute("href")).toBe("/blog/link-in-bio-vs-personal-website")
    expect(screen.getByRole("link", { name: "Read the guide" }).getAttribute("href")).toBe("/blog/link-in-bio-vs-personal-website")
  })
})
