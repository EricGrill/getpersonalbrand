// @vitest-environment jsdom
import React from "react"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import TemplatesPage from "./page"
import FeaturesPage from "../features/page"
import { DEMO_SITES, isDemoSite } from "@/lib/demo-sites"
import { TEMPLATES } from "@/lib/templates"

vi.stubGlobal("React", React)
afterEach(cleanup)

it("offers a screenshot, audience, real example route, and registration for every template", () => {
  render(<TemplatesPage />)
  expect(DEMO_SITES.map((example) => example.template)).toEqual(TEMPLATES.map((template) => template.id))
  for (const template of TEMPLATES) {
    const example = DEMO_SITES.find((demo) => demo.template === template.id)!
    expect(screen.getByRole("link", { name: `View live example: ${template.name}` }).getAttribute("href")).toBe(`/site/${example.username}`)
    expect(screen.getByRole("link", { name: `Use this template: ${template.name}` }).getAttribute("href")).toBe("/register")
    expect(screen.getByRole("img", { name: `${template.name} template screenshot: ${example.name}, a fictional example` })).toBeTruthy()
    expect(screen.getByText(`${example.audience}.`)).toBeTruthy()
    expect(isDemoSite(example.siteId)).toBe(true)
  }
  expect(screen.getAllByText("Fictional example")).toHaveLength(3)
  expect(isDemoSite("customer-site")).toBe(false)
})

it("links features to the template gallery", () => {
  render(<FeaturesPage />)
  expect(screen.getByRole("link", { name: "Browse templates and live examples" }).getAttribute("href")).toBe("/templates")
})
