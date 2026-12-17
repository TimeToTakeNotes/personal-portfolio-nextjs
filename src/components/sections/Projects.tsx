"use client"

import * as React from "react"
import Image from "next/image"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowLeft, ArrowRight, Lock, Plus } from "lucide-react"
import { Section } from "@arno/components/layout/Section"
import { FadeIn, RevealText } from "@arno/components/ui/Reveal"
import { TextLink } from "@arno/components/ui/TextLink"
import { siteData } from "@arno/assets/site"
import type { Project, ProjectImage } from "@arno/assets/site"
import { cn } from "@arno/lib/utils"
import { projectId, shortTitle, wrapIndex } from "@arno/lib/projects"
import { easings, durations } from "@arno/lib/animations"

const copy = siteData.sections.projects
const featured = siteData.projects.filter((p) => p.featured)
const others = siteData.projects.filter((p) => !p.featured)

const pad = (n: number) => String(n).padStart(2, "0")

/** Splits "Name – Context" titles so the context can render as a subtitle. */
const splitTitle = (title: string) => {
  const [name, ...rest] = title.split(" – ")
  return { name, context: rest.join(" – ") }
}

/** Line below a project title: the achievement and, for client work, the employer. */
function projectLabel(project: Project) {
  const client = project.client ? `${copy.clientLabel}, ${project.client}` : null
  return [project.achievement, client].filter(Boolean).join("  ·  ")
}

function ProjectLinks({ project }: { project: Project }) {
  if (!project.github && !project.live && !project.privateRepo) return null

  return (
    <ul className="flex flex-wrap items-baseline gap-x-6 gap-y-2 text-sm font-medium">
      {project.github && !project.privateRepo && (
        <li>
          <TextLink href={project.github} arrow="up-right" external underline="underline">
            {copy.sourceLabel}
            {/* Each link has a unique accessible name: identical labels must have the same target. */}
            <span className="visually-hidden"> code for {shortTitle(project.title)}</span>
          </TextLink>
        </li>
      )}
      {project.live && (
        <li>
          <TextLink href={project.live} arrow="up-right" external underline="underline">
            {project.client ? copy.liveSiteLabel : copy.liveDemoLabel}
            <span className="visually-hidden"> of {shortTitle(project.title)}</span>
          </TextLink>
        </li>
      )}
      {project.privateRepo && (
        <li className="eyebrow inline-flex items-center gap-1.5">
          <Lock aria-hidden="true" className="h-3 w-3" />
          {copy.privateRepoLabel}
        </li>
      )}
    </ul>
  )
}

// ── Thumbnail ──────────────────────────────────────────────────────────────

/**
 * Small preview in the closed row. It is decorative: the title is next to it
 * and the full image in the open panel has the alt text.
 */
function Thumbnail({ image }: { image: ProjectImage }) {
  return (
    <span
      aria-hidden="true"
      className="relative block aspect-[16/10] w-16 shrink-0 overflow-hidden border border-border bg-muted md:w-24"
    >
      <Image src={image.src} alt="" fill sizes="96px" className="object-cover" />
    </span>
  )
}

// ── Gallery ────────────────────────────────────────────────────────────────

const galleryButton =
  "inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-border transition-colors hover:border-primary hover:text-primary"

/**
 * Large image in the open panel. Two or more images make a slideshow with
 * previous and next buttons. Render it only when the project has images.
 */
function Gallery({ images, title }: { images: ProjectImage[]; title: string }) {
  const [index, setIndex] = React.useState(0)
  const frame = "relative aspect-[16/9] overflow-hidden border border-border bg-muted"

  const current = images[wrapIndex(index, 0, images.length)]
  const move = (step: number) => setIndex((i) => wrapIndex(i, step, images.length))

  return (
    <div role="group" aria-roledescription="carousel" aria-label={`${title}: ${copy.slideshowLabel}`}>
      <div className={frame}>
        <Image
          key={current.src}
          src={current.src}
          alt={current.alt}
          fill
          sizes="(min-width: 768px) 80vw, 100vw"
          className="object-contain"
        />
      </div>

      {images.length > 1 && (
        <div className="mt-4 flex items-center gap-4">
          <button type="button" onClick={() => move(-1)} aria-label={copy.previousImageLabel} className={galleryButton}>
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => move(1)} aria-label={copy.nextImageLabel} className={galleryButton}>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </button>
          <p className="eyebrow figures" aria-live="polite">
            {pad(wrapIndex(index, 0, images.length) + 1)} / {pad(images.length)}
          </p>
        </div>
      )}
    </div>
  )
}

// ── Project row ────────────────────────────────────────────────────────────

/**
 * One project. Closed, it shows the number, an optional thumbnail, the title
 * and the main technologies. Open, it adds the description, all technologies,
 * the links and the gallery.
 */
function ProjectRow({ project, index, thumbnail }: { project: Project; index: number; thumbnail: boolean }) {
  const [open, setOpen] = React.useState(false)
  const panelId = React.useId()
  const id = projectId(project)
  const { name, context } = splitTitle(project.title)
  const label = projectLabel(project)
  const images = project.images ?? []

  // Opens the row when a link on the page points to it, for example from Experience.
  React.useEffect(() => {
    const openIfTarget = () => {
      if (window.location.hash === `#${id}`) setOpen(true)
    }
    openIfTarget()
    window.addEventListener("hashchange", openIfTarget)
    return () => window.removeEventListener("hashchange", openIfTarget)
  }, [id])

  return (
    <li id={id} className="scroll-mt-20 border-t border-border">
      <h3 className="font-sans text-base">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className={cn(
            // One line of flex items on small screens, the 12-column page grid from md
            "group relative flex w-full cursor-pointer items-center gap-x-4 py-5 text-left md:grid md:grid-cols-12 md:gap-x-10",
            // Muted fill wipes in from the left on hover
            "before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-muted",
            "before:transition-transform before:duration-500 before:ease-[cubic-bezier(0.16,1,0.3,1)] hover:before:scale-x-100"
          )}
        >
          <span className="eyebrow figures shrink-0 pl-1 transition-colors group-hover:text-primary md:col-span-1">
            {pad(index)}
          </span>
          <span className="flex min-w-0 flex-1 items-center gap-4 transition-transform duration-500 group-hover:translate-x-2 md:col-span-6 md:gap-6">
            {thumbnail && images.length > 0 && <Thumbnail image={images[0]} />}
            <span className="flex min-w-0 flex-col gap-1">
              <span className="font-serif text-xl leading-tight md:text-3xl">
                {name}
                {context && (
                  <span className="italic text-muted-foreground">
                    <span className="visually-hidden"> – </span> {context}
                  </span>
                )}
              </span>
              {label && <span className="eyebrow text-primary">{label}</span>}
            </span>
          </span>
          <span className="hidden font-mono text-xs text-muted-foreground md:col-span-4 md:block">
            {project.tags.slice(0, 3).join("  /  ")}
          </span>
          <span className="flex shrink-0 justify-end pr-1 md:col-span-1">
            <Plus
              aria-hidden="true"
              className={cn("h-5 w-5 transition-transform duration-500", open && "rotate-45 text-primary")}
            />
          </span>
        </button>
      </h3>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: durations.slow, ease: easings.expo }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-12 gap-x-4 gap-y-8 pb-10 pt-2 md:gap-x-10">
              <div className="col-span-12 flex flex-col gap-4 md:col-span-7 md:col-start-2">
                <p className="text-muted-foreground">{project.description}</p>
                <p className="font-mono text-xs leading-relaxed text-foreground/80">
                  {project.tags.join("  /  ")}
                </p>
                <ProjectLinks project={project} />
              </div>
              {images.length > 0 && (
                <div className="col-span-12 md:col-span-10 md:col-start-2">
                  <Gallery images={images} title={name} />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
}

// ── Section ────────────────────────────────────────────────────────────────

export function ProjectsSection() {
  return (
    <Section
      id="projects"
      index="02"
      label={copy.label}
      aside={<span className="figures">{pad(siteData.projects.length)} entries</span>}
    >
      <div className="grid grid-cols-12 gap-y-6 md:gap-x-10">
        <div className="col-span-12 md:col-span-8">
          <RevealText as="h2" className="text-5xl md:text-7xl">
            {copy.title}
          </RevealText>
        </div>
        <FadeIn delay={0.2} className="col-span-12 md:col-span-4 md:self-end">
          <p className="text-muted-foreground md:text-lg">{copy.intro}</p>
        </FadeIn>
      </div>

      <ol className="relative isolate mt-14 border-b border-border md:mt-20">
        {featured.map((project, i) => (
          <ProjectRow key={project.title} project={project} index={i + 1} thumbnail />
        ))}
      </ol>

      {others.length > 0 && (
        <div className="mt-20 md:mt-24">
          <div className="flex items-baseline justify-between gap-6 pb-4">
            <p className="eyebrow">{copy.moreLabel}</p>
            <TextLink href={siteData.links.github} arrow="up-right" external className="text-sm font-medium">
              {copy.githubCta}
            </TextLink>
          </div>
          <ol className="relative isolate border-b border-border">
            {others.map((project, i) => (
              <ProjectRow
                key={project.title}
                project={project}
                index={featured.length + i + 1}
                thumbnail={false}
              />
            ))}
          </ol>
        </div>
      )}
    </Section>
  )
}
