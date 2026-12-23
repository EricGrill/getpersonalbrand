// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, expect, it } from "vitest"
import { appUrl } from "@/lib/site-url"
import DomainSiteNotFound from "./d/[domain]/not-found"
import SiteNotFound from "./s/[username]/not-found"
import NotFound from "./not-found"

afterEach(cleanup)

it.each([NotFound, SiteNotFound, DomainSiteNotFound])("offers a way back to GetPersonalBrand from %s", (Page) => {
  render(<Page />)
  for (const [name, path] of Object.entries({ Home: "/", Features: "/features", Blog: "/blog" })) {
    expect(screen.getByRole("link", { name }).getAttribute("href")).toBe(Page === NotFound ? path : appUrl(path))
  }
})
