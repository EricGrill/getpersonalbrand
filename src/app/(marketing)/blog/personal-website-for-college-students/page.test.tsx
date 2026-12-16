import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import PersonalWebsiteForCollegeStudentsPage, { metadata } from "./page"

describe("college student personal website article", () => {
  it("renders the three sections and explains what counts as a project", () => {
    const html = renderToStaticMarkup(<PersonalWebsiteForCollegeStudentsPage />)

    expect(html).toContain("Personal website for college students")
    expect(html).toContain("The 3-section student website")
    expect(html).toContain("Say who you are, what you are studying or making")
    expect(html).toContain("Give two or three specific examples")
    expect(html).toContain("Tell the right visitor what to contact you about")
    expect(html).toContain("What counts as a project when you have little experience")
    expect(html).toContain("Coursework")
    expect(html).toContain("Club work")
    expect(html).toContain("Part-time jobs")
    expect(html).toContain("Volunteering")
    expect(html).toContain("what it was, who or what it was for, your specific role")
  })

  it("covers privacy, all four link placements, and the semester review", () => {
    const html = renderToStaticMarkup(<PersonalWebsiteForCollegeStudentsPage />)

    expect(html).toContain("Your birthday or full date of birth")
    expect(html).toContain("Your home or dorm address")
    expect(html).toContain('id="leave-off"')
    const privacySection = html.slice(html.indexOf('id="leave-off"'), html.indexOf('id="share-link"'))
    const buildSection = html.slice(html.indexOf('id="one-sitting"'), html.indexOf('id="each-semester"'))
    expect(privacySection).not.toContain('href="#leave-off"')
    expect(buildSection).toContain("Run the privacy check")
    expect(buildSection).toContain('href="#leave-off"')
    expect(buildSection).toContain("What to keep off checklist")
    expect(html).not.toContain('href="/blog/personal-website-privacy-checklist"')
    expect(html).toContain("Resume header")
    expect(html).toContain("LinkedIn")
    expect(html).toContain("Handshake")
    expect(html).toContain("Email signature")
    expect(html).toContain("Build the free site in one 45-minute sitting")
    expect(html).toContain("Update it once each semester")
    expect(html).toContain("Replace the weakest project with a stronger one")
    expect(html).toContain('href="/register"')
  })

  it("includes the primary keyword, canonical URL, and article structured data", () => {
    const html = renderToStaticMarkup(<PersonalWebsiteForCollegeStudentsPage />)

    expect(metadata.title).toEqual({ absolute: "Personal Website for College Students: A Simple 3-Section Guide" })
    expect(metadata.keywords).toContain("personal website for college students")
    expect(metadata.alternates?.canonical).toBe("/blog/personal-website-for-college-students")
    expect(metadata.openGraph).toMatchObject({
      type: "article",
      url: "https://getpersonalbrand.com/blog/personal-website-for-college-students",
      publishedTime: "2026-12-16T00:00:00.000Z",
    })
    expect(html).toContain("application/ld+json")
    expect(html).toContain("BlogPosting")
  })
})
