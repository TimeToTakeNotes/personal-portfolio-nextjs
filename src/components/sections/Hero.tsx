"use client"

import * as React from "react"
import {
  AnimatePresence,
  animate,
  motion,
  useScroll,
  useTransform,
} from "framer-motion"
import { Check, Download } from "lucide-react"
import { siteData } from "@arno/assets/site"
import type { MetricItem } from "@arno/assets/site"
import { easings, useReducedMotion, durations, useViewportAnimation } from "@arno/lib/animations"
import { RevealText, Rule } from "@arno/components/ui/Reveal"
import { TextLink } from "@arno/components/ui/TextLink"
import { LocalTime } from "@arno/components/ui/LocalTime"
import { Button } from "@arno/components/ui/Button"

const ROLE_INTERVAL_MS = 2800

/**
 * Start time for a CSS hero entrance class (hero-fade, hero-rise).
 * The hero uses CSS animations, so its content shows at first paint and
 * does not wait for JavaScript.
 */
const entranceDelay = (seconds: number) => ({ "--delay": `${seconds}s` }) as React.CSSProperties

const currentRole = siteData.experience.find((item) => item.period.includes("Present"))

// ── Rotating role ──────────────────────────────────────────────────────────

/**
 * Cycles through siteData.typewriterRoles. Each role slides up from behind
 * a mask. Screen readers get the primary role only, once.
 */
function RotatingRole({ words }: { words: string[] }) {
  const [index, setIndex] = React.useState(0)
  const prefersReduced = useReducedMotion()

  React.useEffect(() => {
    if (prefersReduced || words.length < 2) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % words.length), ROLE_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [prefersReduced, words.length])

  return (
    <>
      <span className="visually-hidden">{siteData.role}</span>
      <span aria-hidden="true" className="inline-grid overflow-hidden pb-[0.1em] align-bottom">
        <AnimatePresence initial={false}>
          <motion.span
            key={words[index]}
            className="col-start-1 row-start-1 whitespace-nowrap"
            initial={{ y: "105%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-105%" }}
            transition={{ duration: durations.xslow, ease: easings.expo }}
          >
            {words[index]}
          </motion.span>
        </AnimatePresence>
      </span>
    </>
  )
}

// ── Count-up figure ────────────────────────────────────────────────────────

const FIGURE_PATTERN = /^([^\d]*)(\d+(?:\.\d+)?)(.*)$/

function CountUp({ value }: { value: string }) {
  const { ref, isInView: inView } = useViewportAnimation({ margin: "0px" })
  const prefersReduced = useReducedMotion()
  const match = value.match(FIGURE_PATTERN)
  const [display, setDisplay] = React.useState(value)

  React.useEffect(() => {
    if (!inView || !match || prefersReduced) return
    const [, prefix, number, suffix] = match
    const decimals = number.includes(".") ? number.split(".")[1].length : 0
    const controls = animate(0, parseFloat(number), {
      duration: durations.crawl,
      ease: easings.expo,
      onUpdate: (latest) => setDisplay(`${prefix}${latest.toFixed(decimals)}${suffix}`),
    })
    return () => controls.stop()
    // match is derived from value; value is the stable dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value, prefersReduced])

  return (
    <span ref={ref} className="figures">
      {display}
    </span>
  )
}

function Figures({ items }: { items: MetricItem[] }) {
  return (
    <dl className="grid grid-cols-2 md:grid-cols-4">
      {items.map((item, i) => (
        <div
          key={item.label}
          className="hero-rise flex flex-col-reverse gap-2 border-l border-border py-1 pl-4 pr-2 md:pl-6"
          style={entranceDelay(0.55 + i * 0.06)}
        >
          <dt className="eyebrow">{item.label}</dt>
          <dd className="font-serif text-4xl leading-none md:text-5xl">
            <CountUp value={item.value} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

// ── CV download ────────────────────────────────────────────────────────────

const CV_FEEDBACK_MS = 2600

/**
 * Primary action of the Hero.
 * Hint: the icon moves down three times after the intro, then stops.
 * Click: the arrow drops out, a check mark takes its place and the label
 * confirms that the download started. The button then goes back to idle.
 * With reduced motion set, the icon and label change without movement.
 */
function CvDownload() {
  const prefersReduced = useReducedMotion()
  const [started, setStarted] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  // The link default is kept, so the browser starts the download itself.
  const handleClick = () => {
    if (timer.current) clearTimeout(timer.current)
    setStarted(true)
    timer.current = setTimeout(() => setStarted(false), CV_FEEDBACK_MS)
  }

  const drop = prefersReduced ? 0 : 18
  const swap = { duration: durations.base, ease: easings.expo }

  return (
    <>
      <Button asChild size="lg" className="group self-start">
        <a href={siteData.cv.href} download={siteData.cv.href.slice(1)} onClick={handleClick}>
          {/* Both labels share one grid cell, so the button keeps its width */}
          <span className="inline-grid overflow-hidden">
            <AnimatePresence initial={false}>
              <motion.span
                key={started ? "started" : "idle"}
                className="col-start-1 row-start-1 text-center"
                initial={{ y: -drop, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: drop, opacity: 0 }}
                transition={swap}
              >
                {started ? siteData.cv.startedLabel : siteData.cv.label}
              </motion.span>
            </AnimatePresence>
            {/* Reserves the width of the longer label */}
            <span aria-hidden="true" className="invisible col-start-1 row-start-1">
              {siteData.cv.startedLabel}
            </span>
          </span>

          <span aria-hidden="true" className="inline-grid h-4 w-4 overflow-hidden">
            <AnimatePresence initial={false}>
              {started ? (
                <motion.span
                  key="check"
                  className="col-start-1 row-start-1"
                  initial={{ y: -drop, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={swap}
                >
                  <Check className="h-4 w-4" />
                </motion.span>
              ) : (
                <motion.span
                  key="arrow"
                  className="col-start-1 row-start-1"
                  initial={{ opacity: 0 }}
                  animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: [0, 5, 0] }}
                  exit={{ y: drop, opacity: 0 }}
                  transition={{
                    opacity: swap,
                    y: { duration: 0.9, ease: "easeInOut", delay: 2.4, repeat: 2, repeatDelay: 0.5 },
                  }}
                >
                  <Download className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        </a>
      </Button>
      <span role="status" className="visually-hidden">
        {started ? siteData.cv.startedLabel : ""}
      </span>
    </>
  )
}

// ── Hero section ───────────────────────────────────────────────────────────

export function HeroSection() {
  const ref = React.useRef<HTMLElement>(null)
  const prefersReduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  // The name drifts up slower than the page scroll, which gives a subtle depth effect.
  const nameY = useTransform(scrollYProgress, [0, 1], ["0%", prefersReduced ? "0%" : "35%"])

  return (
    <section
      ref={ref}
      id="home"
      aria-label="Introduction"
      className="relative flex min-h-[100svh] flex-col pb-10 pt-24 md:pt-28"
    >
      <div className="container-page flex flex-1 flex-col">
        {/* Meta row */}
        <div
          className="hero-fade eyebrow flex flex-wrap items-center justify-between gap-x-6 gap-y-2"
          style={entranceDelay(0)}
        >
          {currentRole && (
            <p className="flex items-start gap-2.5">
              <span className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              <span>
                Currently {currentRole.title}, {currentRole.org}
              </span>
            </p>
          )}
          <p>
            {siteData.location}
            <span aria-hidden="true" className="mx-3 text-border-strong/40">/</span>
            <LocalTime timeZone={siteData.timeZone} label={siteData.timeZoneLabel} />
          </p>
        </div>

        {/* Name */}
        <div className="flex flex-1 flex-col justify-center py-14 md:py-10">
          <motion.div style={{ y: nameY }}>
            <h1 className="font-serif text-[clamp(3.5rem,21vw,19.5rem)] leading-[0.86] tracking-[-0.035em]">
              <RevealText onMount delay={0.05} stagger={0.1}>
                {siteData.name}
              </RevealText>
            </h1>
          </motion.div>
        </div>

        <Rule strong delay={0.3} />

        {/* Role, tagline and links */}
        <div className="grid grid-cols-12 gap-y-8 pt-8 md:gap-x-8 md:pt-10">
          <p
            className="hero-fade col-span-12 font-serif text-3xl italic leading-tight text-primary md:col-span-5 md:text-4xl"
            style={entranceDelay(0.3)}
          >
            <RotatingRole words={siteData.typewriterRoles} />
          </p>

          <div
            className="hero-rise col-span-12 flex flex-col gap-6 md:col-span-6 md:col-start-7"
            style={entranceDelay(0.15)}
          >
            {/* Largest text block above the fold: it is the LCP element on mobile. */}
            <p className="max-w-xl text-lg leading-relaxed md:text-xl">{siteData.tagline}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
              <li>
                <TextLink href="#projects" arrow="down">
                  {siteData.sections.projects.label}
                </TextLink>
              </li>
              <li>
                <TextLink href={siteData.links.github} arrow="up-right" external>
                  GitHub
                </TextLink>
              </li>
              <li>
                <TextLink href={siteData.links.linkedin} arrow="up-right" external>
                  LinkedIn
                </TextLink>
              </li>
            </ul>
            <CvDownload />
          </div>
        </div>

        {/* Figures */}
        <div className="pt-14 md:pt-20">
          <Figures items={siteData.metrics} />
        </div>
      </div>
    </section>
  )
}
