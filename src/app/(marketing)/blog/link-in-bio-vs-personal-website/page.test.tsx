// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import ArticlePage, { metadata } from "./page"

afterEach(cleanup)

describe("link in bio vs personal website article", () => {
  it("answers the reader question with the four-question test and a registration action", () => {
    render(<ArticlePage />)

    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Link in bio vs. personal website")
    expect(screen.getByRole("heading", { name: "The four-question self-test" })).toBeTruthy()
    expect(screen.getByRole("heading", { name: "Where do your visitors come from?" })).toBeTruthy()
    expect(screen.getByRole("heading", { name: "Do you have work people need to see?" })).toBeTruthy()
    expect(screen.getByRole("heading", { name: "Do people need your story before they hire or trust you?" })).toBeTruthy()
    expect(screen.getByRole("heading", { name: "Do you want your own URL?" })).toBeTruthy()
    expect(screen.getByRole("link", { name: "Build your free site" }).getAttribute("href")).toBe("/register")
    expect(screen.getByRole("link", { name: "your links, about page, and portfolio" }).getAttribute("href")).toBe("/#three-sites-become-one")
  })

  it("renders apostrophes in the work examples instead of HTML entities", () => {
    render(<ArticlePage />)

    expect(screen.getByText("A designer's projects, a photographer's images, a writer's clips, and a consultant's case studies all need more than a row of buttons.")).toBeTruthy()
  })

  it("includes the counterpoint and search metadata", () => {
    render(<ArticlePage />)

    expect(screen.getByRole("heading", { name: "When you should keep a pure link page" })).toBeTruthy()
    expect(screen.getAllByRole("link", { name: /Indie Hackers/ })[0].getAttribute("href")).toContain("indiehackers.com/post/")
    expect(metadata.alternates?.canonical).toBe("/blog/link-in-bio-vs-personal-website")
    expect(metadata.title).toBe("Link in Bio vs. Personal Website: When to Switch")
  })
})
