// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest"
import { cleanup, render } from "@testing-library/react"
import { DEFAULT_THEME } from "@/types/blocks"
import { EditorClient } from "./editor-client"

afterEach(cleanup)

it("fills the space under the menu instead of covering it", () => {
  const { container } = render(
    <EditorClient siteId="s1" username="ada" initialBlocks={[]} initialTheme={DEFAULT_THEME} isPublished={false} />,
  )
  const root = container.firstElementChild!
  expect(root.hasAttribute("data-fill-screen")).toBe(true)
  expect(root.className).not.toMatch(/\b(fixed|absolute|inset-0)\b/)
})
