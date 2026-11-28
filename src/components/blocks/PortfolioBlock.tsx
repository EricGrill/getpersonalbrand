"use client"

import { PortfolioBlock as PortfolioBlockType, PortfolioItem } from "@/types/blocks"
import { resolveTemplate } from "@/lib/templates"
import { ImageField } from "@/components/ui/ImageField"
import { Image as ImageIcon, Plus, Trash2, ExternalLink } from "lucide-react"
import { externalLinkProps, focusRing, inkStyle, safeImageSrc, safeOutboundHref } from "./safe-href"

interface Props {
  block: PortfolioBlockType
  isEditing?: boolean
  onUpdate?: (data: PortfolioBlockType["data"]) => void
  primaryColor?: string
  template?: string
}

export function PortfolioBlock({
  block,
  isEditing,
  onUpdate,
  primaryColor = "#2563eb",
  template,
}: Props) {
  const templateId = resolveTemplate(template)
  const { title, projects } = block.data

  const update = (patch: Partial<PortfolioBlockType["data"]>) => {
    onUpdate?.({ ...block.data, ...patch })
  }

  const handleProjectChange = (
    projectId: string,
    field: keyof PortfolioItem,
    value: string | null,
  ) => {
    update({
      projects: projects.map((project) =>
        project.id === projectId ? { ...project, [field]: value } : project,
      ),
    })
  }

  const addProject = () => {
    update({
      projects: [
        ...projects,
        {
          id: crypto.randomUUID(),
          title: "New Project",
          description: "Project description...",
          imageUrl: null,
          url: null,
        },
      ],
    })
  }

  const removeProject = (projectId: string) => {
    update({ projects: projects.filter((project) => project.id !== projectId) })
  }

  const titleClass =
    templateId === "bold"
      ? "mb-8 font-bold uppercase tracking-tight"
      : templateId === "classic"
        ? "mb-2 font-normal"
        : "mb-8 text-center font-medium tracking-wide"

  const listClass =
    templateId === "modern"
      ? "grid grid-cols-1 gap-8 md:grid-cols-2"
      : "flex flex-col"

  return (
    <section data-portfolio-layout={templateId} className="w-full min-w-0 py-12" style={inkStyle(primaryColor)}>
      {isEditing ? (
        <input
          type="text"
          value={title}
          aria-label="Portfolio title"
          onChange={(event) => update({ title: event.target.value })}
          className={`${titleClass} w-full max-w-full border-b-2 border-dashed border-gray-300 bg-transparent text-inherit ${focusRing}`}
          style={{ fontSize: "var(--gpb-section-size, 1.5rem)" }}
          placeholder="Section Title"
        />
      ) : (
        <h2 className={titleClass} style={{ fontSize: "var(--gpb-section-size, 1.5rem)" }}>
          {title}
        </h2>
      )}

      <div className={listClass}>
        {projects.map((project) => {
          const photo = safeImageSrc(project.imageUrl)
          const href = safeOutboundHref(project.url)
          const cardClass =
            templateId === "modern"
              ? "min-w-0 overflow-hidden rounded-3xl border"
              : templateId === "classic"
                ? "flex min-w-0 flex-col gap-4 border-b py-6 sm:flex-row"
                : "min-w-0 border-b py-8"
          return (
            <article
              key={project.id}
              className={`${cardClass} ${isEditing ? "relative" : ""}`}
              style={{
                background: templateId === "modern" ? "var(--gpb-surface, #ffffff)" : "transparent",
                borderColor: "var(--gpb-line, #e2e8f0)",
              }}
            >
              <div className={templateId === "classic" ? "h-24 w-24 shrink-0" : "aspect-video w-full"}>
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photo}
                    alt={project.title || "Project image"}
                    className="h-full w-full max-w-full object-cover"
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center"
                    style={{ background: "var(--gpb-surface, #f1f5f9)" }}
                  >
                    <ImageIcon className="h-10 w-10" style={{ color: "var(--gpb-muted, #94a3b8)" }} aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className={`min-w-0 ${templateId === "modern" ? "p-5" : "flex-1"}`}>
                {isEditing ? (
                  <>
                    <input
                      type="text"
                      value={project.title}
                      aria-label="Project title"
                      onChange={(event) => handleProjectChange(project.id, "title", event.target.value)}
                      className={`mb-2 w-full border-b border-gray-300 bg-transparent font-semibold ${focusRing}`}
                      placeholder="Project Title"
                    />
                    <textarea
                      value={project.description}
                      aria-label="Project description"
                      onChange={(event) => handleProjectChange(project.id, "description", event.target.value)}
                      className={`w-full resize-none rounded border border-gray-300 bg-transparent p-1 text-sm ${focusRing}`}
                      placeholder="Description"
                      rows={2}
                    />
                    <input
                      type="text"
                      value={project.url || ""}
                      aria-label="Project URL"
                      onChange={(event) => handleProjectChange(project.id, "url", event.target.value || null)}
                      className={`mt-2 w-full border-b border-gray-300 bg-transparent text-sm ${focusRing}`}
                      placeholder="Project URL (optional)"
                    />
                    <div className="mt-3">
                      <ImageField
                        label="Project image"
                        value={project.imageUrl}
                        onChange={(url) => handleProjectChange(project.id, "imageUrl", url)}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <h3
                      className={`break-words font-semibold ${templateId === "bold" ? "text-3xl uppercase leading-none" : "text-lg"}`}
                    >
                      {project.title}
                    </h3>
                    <p className="mt-2 break-words text-base" style={{ color: "var(--gpb-muted, #475569)" }}>
                      {project.description}
                    </p>
                    {href ? (
                      <a
                        href={href}
                        className={`mt-3 inline-flex max-w-full items-center gap-1 break-words font-medium underline-offset-4 hover:underline ${focusRing}`}
                        style={{ color: "var(--gpb-fg, #0f172a)", outlineColor: `var(--gpb-primary, ${primaryColor})` }}
                        {...externalLinkProps(href)}
                      >
                        View {project.title}
                        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                      </a>
                    ) : null}
                  </>
                )}
              </div>

              {isEditing && (
                <button
                  type="button"
                  onClick={() => removeProject(project.id)}
                  aria-label={`Remove ${project.title || "project"}`}
                  className={`absolute right-2 top-2 rounded-full bg-red-500 p-1 text-white ${focusRing}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </article>
          )
        })}

        {isEditing && (
          <button
            type="button"
            onClick={addProject}
            className={`flex min-h-32 flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 text-gray-500 hover:border-gray-400 hover:text-gray-600 ${focusRing}`}
          >
            <Plus className="mb-2 h-8 w-8" aria-hidden="true" />
            Add Project
          </button>
        )}
      </div>
    </section>
  )
}
