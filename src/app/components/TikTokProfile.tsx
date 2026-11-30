import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, Play, X } from 'lucide-react'
import { videoChannels } from '../../data/videos'
import posts from '../../data/tiktok-posts.json'

export function TikTokProfile({ onPlay }: { onPlay: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const selected = selectedIndex === null ? null : posts[selectedIndex]

  useEffect(() => {
    if (selectedIndex === null) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [selectedIndex])

  function openVideo(index: number) {
    onPlay()
    setSelectedIndex(index)
    dialog.current?.showModal()
  }

  function closeVideo() {
    dialog.current?.close()
    setSelectedIndex(null)
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    const element = dialog.current
    if (!element || event.target !== element) return
    const bounds = element.getBoundingClientRect()
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeVideo()
  }

  return <div className="tiktok-profile">
    <div className="tiktok-gallery-heading"><div><h3>{videoChannels.tiktok.handle}</h3><p>Pick a clip. Watch it right here.</p></div><Maximize2 size={20} aria-hidden="true" /></div>
    <div className="tiktok-gallery">{posts.map((post, index) => <button key={post.id} type="button" className="tiktok-clip" aria-label={`Play ${post.title} in enlarged player`} onClick={() => openVideo(index)}>
      <span className="tiktok-clip-image"><img src={post.thumbnail} alt={`Preview of ${post.title} by @neborkun`} width="360" height="640" loading="lazy" /><span className="tiktok-clip-play"><Play size={20} fill="currentColor" /></span><span className="tiktok-clip-expand"><Maximize2 size={15} /></span></span>
      <span className="tiktok-clip-caption">{post.title}</span>
    </button>)}</div>
    <a className="creator-direct-link" href={videoChannels.tiktok.url} target="_blank" rel="noreferrer">More from @neborkun on TikTok ↗</a>

    <dialog ref={dialog} className="tiktok-player-dialog" aria-labelledby="tiktok-player-title" onClick={closeOnBackdrop} onClose={() => setSelectedIndex(null)}>
      <div className="tiktok-player-heading"><div><span className="meta">@NEBORKUN / TIKTOK</span><h3 id="tiktok-player-title">{selected?.title ?? 'TikTok video'}</h3></div><button type="button" aria-label="Close TikTok player" onClick={closeVideo}><X size={23} /></button></div>
      {selected && <div className="tiktok-player-frame"><iframe key={selected.id} title={`${selected.title} by @neborkun`} src={`https://www.tiktok.com/player/v1/${selected.id}?autoplay=1&controls=1&progress_bar=1&volume_control=1&fullscreen_button=1&description=1&music_info=1&rel=0`} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>}
      <div className="tiktok-player-footer"><button type="button" aria-label="Previous TikTok video" disabled={selectedIndex === null || selectedIndex === 0} onClick={() => setSelectedIndex(index => index === null ? null : index - 1)}><ChevronLeft size={20} /></button><span aria-live="polite">{selectedIndex === null ? '' : `${selectedIndex + 1} / ${posts.length}`}</span><button type="button" aria-label="Next TikTok video" disabled={selectedIndex === null || selectedIndex === posts.length - 1} onClick={() => setSelectedIndex(index => index === null ? null : index + 1)}><ChevronRight size={20} /></button>{selected && <a href={selected.url} target="_blank" rel="noreferrer">Open on TikTok ↗</a>}</div>
    </dialog>
  </div>
}
