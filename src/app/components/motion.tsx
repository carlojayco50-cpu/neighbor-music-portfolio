import { motion, useInView, useReducedMotion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
export { AnimatePresence }
import { useRef, type ReactNode } from 'react'

import { cx } from '../lib/cx'

export const motionEase = [0.4, 0, 0.2, 1] as const
export const motionDuration = 0.3
export const motionPanelDuration = 0.68

/**
 * Lines of text that rise out of a mask, one after another. The wrapper is
 * what gets observed: a line translated out of its overflow-hidden mask has
 * no visible area, so observing the line itself would never fire.
 */
export function Lines({ lines, className, delay = 0, as: Tag = 'h1' }: { lines: ReactNode[]; className?: string; delay?: number; as?: 'h1' | 'h2' | 'p' }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const inView = useInView(ref, { once: false, margin: '0px 0px -5% 0px' })
  const reduceMotion = useReducedMotion()
  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <motion.span className="block" initial={reduceMotion ? false : { y: '110%' }} animate={inView || reduceMotion ? { y: 0 } : { y: '110%' }} transition={{ duration: motionDuration, delay: reduceMotion ? 0 : delay + i * 0.1, ease: motionEase }}>
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

const revealTags = { div: motion.div, section: motion.section, nav: motion.nav, article: motion.article, header: motion.header, footer: motion.footer, li: motion.li, ul: motion.ul, figure: motion.figure, p: motion.p, details: motion.details } as const

/** Fades and lifts in scrolling down into view, fades back out leaving view either way, every time. */
export function Reveal({ children, delay = 0, className, y = 24, as = 'div', ...rest }: { children: ReactNode; delay?: number; className?: string; y?: number; as?: keyof typeof revealTags; [key: string]: unknown }) {
  const reduceMotion = useReducedMotion()
  const Tag = revealTags[as]
  return (
    <Tag
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y }}
      viewport={{ once: false, amount: 'some', margin: '0px' }}
      transition={{ duration: motionDuration, delay: reduceMotion ? 0 : Math.min(delay, 0.06), ease: motionEase }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/**
 * A page-edition turn: the incoming page rises into place, the outgoing page
 * drops away faster than it entered. transform/opacity only (no clip-path,
 * no layout-triggering properties) so the compositor can run this at 60fps.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0, transition: { duration: motionDuration, ease: motionEase } }}
      exit={reduceMotion ? undefined : { opacity: 0, y: -10, transition: { duration: 0.18, ease: motionEase } }}
      style={{ willChange: 'transform, opacity' }}
    >
      {children}
    </motion.div>
  )
}

/** An image that drifts slightly slower than the page while it scrolls past. */
export function Parallax({ src, alt, className, strength = 8 }: { src: string; alt: string; className?: string; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const reduceMotion = useReducedMotion()
  const y = useTransform(scrollYProgress, [0, 1], reduceMotion ? ['0%', '0%'] : [`-${strength}%`, `${strength}%`])
  return (
    <div ref={ref} className={cx('image-frame relative', className)}>
      <motion.img src={src} alt={alt} style={{ y }} className="absolute inset-0 size-full scale-[1.12] object-cover" loading="lazy" />
    </div>
  )
}
