import type { Block, SiteTheme } from "@/types/blocks"

export function getSearchDefaults(blocks: Block[], siteName: string | null, username: string) {
  const hero = blocks.find((block) => block.type === "hero")
  const heroData = hero?.type === "hero" ? hero.data : null
  const name = heroData?.name.trim() || siteName?.trim() || username
  const headline = heroData?.headline.trim() || ""
  const description = heroData?.bio.trim() || headline || `${name} on GetPersonalBrand`

  return {
    name,
    headline,
    title: headline ? `${name} | ${headline}` : name,
    description: description.slice(0, 160),
  }
}

export function resolveSearchSettings(
  theme: SiteTheme,
  blocks: Block[],
  siteName: string | null,
  username: string,
) {
  const defaults = getSearchDefaults(blocks, siteName, username)

  return {
    title: theme.search?.title.trim() || defaults.title,
    description: theme.search?.description.trim() || defaults.description,
    showInSearch: theme.search?.showInSearch !== false,
  }
}

export function showsSiteInSearch(theme: SiteTheme | null | undefined): boolean {
  return theme?.search?.showInSearch !== false
}
