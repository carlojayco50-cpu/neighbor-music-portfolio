import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ChevronDown } from 'lucide-react'

export type PickerOption = { value: string; label: string; note?: string }

type PickerProps = {
  value: string
  options: PickerOption[]
  onChange: (value: string) => void
  id?: string
  label?: string
  disabled?: boolean
  compact?: boolean
  notePosition?: 'leading' | 'trailing'
  className?: string
}

/**
 * Endpoint-agnostic dropdown picker. The menu opens in the top layer (popover) so no dialog or
 * scroll container can clip it, is centered on its trigger and clamped to the viewport, scrolls
 * internally without moving the page, and closes when the page scrolls or focus moves outside.
 */
export function Picker({ value, options, onChange, id, label, disabled = false, compact = false, notePosition = 'trailing', className }: PickerProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const triggerId = id ?? `picker-${uid}`
  const menuId = `${triggerId}-menu`
  const optionId = (index: number) => `${triggerId}-option-${index}`
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const selectedIndex = Math.max(0, options.findIndex(option => option.value === value))
  const [activeIndex, setActiveIndex] = useState(selectedIndex)
  const selected = options[selectedIndex]

  const close = useCallback((returnFocus = true) => {
    setOpen(false)
    if (returnFocus) trigger.current?.focus({ preventScroll: true })
  }, [])

  const openMenu = useCallback(() => {
    setActiveIndex(selectedIndex)
    setOpen(true)
  }, [selectedIndex])

  // Measure the trigger, center the menu on it, keep it inside the viewport and show it.
  useLayoutEffect(() => {
    const element = menu.current
    const anchor = trigger.current?.getBoundingClientRect()
    if (!open || !element || !anchor) return
    const margin = 10
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    const width = Math.min(Math.max(anchor.width, 260), 440, viewportWidth - margin * 2)
    const left = Math.min(Math.max(anchor.left + anchor.width / 2 - width / 2, margin), viewportWidth - width - margin)
    const spaceBelow = viewportHeight - anchor.bottom - margin - 8
    const spaceAbove = anchor.top - margin - 8
    const openUp = spaceBelow < 240 && spaceAbove > spaceBelow
    const maxHeight = Math.min(360, Math.max(80, openUp ? spaceAbove : spaceBelow))
    element.style.width = `${width}px`
    element.style.left = `${left}px`
    element.style.maxHeight = `${maxHeight}px`
    element.style.top = openUp ? 'auto' : `${anchor.bottom + 8}px`
    element.style.bottom = openUp ? `${viewportHeight - anchor.top + 8}px` : 'auto'
    element.classList.toggle('is-above', openUp)
    element.classList.toggle('is-narrow', width < 380)
    if (!element.matches(':popover-open')) element.showPopover()
    element.focus({ preventScroll: true })
    return () => { if (element.matches(':popover-open')) element.hidePopover() }
  }, [open])

  // Close on an outside press, on any page scroll that does not come from the menu itself, and on resize.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (root.current?.contains(target) || menu.current?.contains(target)) return
      setOpen(false)
    }
    const onScroll = (event: Event) => {
      const target = event.target
      if (menu.current && target instanceof Node && menu.current.contains(target)) return
      setOpen(false)
    }
    const onResize = () => setOpen(false)
    document.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    menu.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex])

  function choose(index: number) {
    const option = options[index]
    if (!option) return
    if (option.value !== value) onChange(option.value)
    close()
  }

  function onTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    openMenu()
  }

  function onMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const last = options.length - 1
    switch (event.key) {
      case 'ArrowDown': event.preventDefault(); setActiveIndex(index => Math.min(last, index + 1)); break
      case 'ArrowUp': event.preventDefault(); setActiveIndex(index => Math.max(0, index - 1)); break
      case 'Home': event.preventDefault(); setActiveIndex(0); break
      case 'End': event.preventDefault(); setActiveIndex(last); break
      case 'Enter':
      case ' ': event.preventDefault(); choose(activeIndex); break
      case 'Escape': event.preventDefault(); event.stopPropagation(); close(); break
      case 'Tab': close(false); break
    }
  }

  return <div ref={root} className={`picker${compact ? ' is-compact' : ''}${notePosition === 'leading' ? ' has-leading-note' : ''}${open ? ' is-open' : ''}${className ? ` ${className}` : ''}`}>
    <button
      ref={trigger}
      type="button"
      id={triggerId}
      className="picker-trigger"
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-controls={open ? menuId : undefined}
      disabled={disabled}
      onClick={() => (open ? close() : openMenu())}
      onKeyDown={onTriggerKeyDown}
    >
      {notePosition === 'leading' && selected?.note && <small className="picker-note">{selected.note}</small>}
      <span className="picker-value">{selected?.label ?? ''}</span>
      {notePosition === 'trailing' && selected?.note && <small className="picker-note">{selected.note}</small>}
      <ChevronDown className="picker-caret" size={16} aria-hidden="true" />
    </button>
    {open && <div
      ref={menu}
      id={menuId}
      className={`picker-menu${notePosition === 'leading' ? ' has-leading-note' : ''}`}
      popover="manual"
      role="listbox"
      aria-label={label}
      aria-activedescendant={optionId(activeIndex)}
      tabIndex={-1}
      onKeyDown={onMenuKeyDown}
    >
      {options.map((option, index) => <div
        key={option.value}
        id={optionId(index)}
        data-index={index}
        role="option"
        aria-selected={option.value === value}
        className={`picker-option${index === activeIndex ? ' is-active' : ''}`}
        onClick={() => choose(index)}
        onPointerMove={() => setActiveIndex(index)}
      >
        {notePosition === 'leading' && option.note && <small>{option.note}</small>}
        <span>{option.label}</span>
        {notePosition === 'trailing' && option.note && <small>{option.note}</small>}
      </div>)}
    </div>}
  </div>
}
