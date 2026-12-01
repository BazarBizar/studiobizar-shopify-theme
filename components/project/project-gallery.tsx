"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { ArrowLeft, ArrowRight, Pause, Play, Plus, Volume2, VolumeX } from "lucide-react";
import { useRef, useState } from "react";

import { cdnImage } from "@/lib/shopify/transforms";
import type { CaptionedImage } from "@/lib/shopify/entities";

// The viewer and its three stylesheets only load once someone opens it.
const Lightbox = dynamic(() => import("@/components/ui/lightbox").then((m) => m.Lightbox), {
  ssr: false,
});

/**
 * The gallery block from `DESK - Projects Detail).pdf`, extended for the
 * reference layout: a lead item with prev/next arrows overlaid on it, the
 * `01 / 04` counter and `VIEW GALLERY +` (opening the full lightbox) below a
 * hairline, then a thumbnail strip for everything except the lead.
 *
 * An entry with a `video` plays it in the lead position with a small custom
 * control bar — play/pause, a scrubbable progress bar, mute — rather than the
 * browser's native controls. `image` still serves as its poster and its
 * thumbnail.
 */
export function ProjectGallery({ images, title }: { images: CaptionedImage[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  const usable = images.filter((item) => item.image);
  const current = usable[index];

  if (usable.length === 0 || !current) return null;

  // A new lead item always starts playing from the top — set alongside the
  // index itself rather than in an effect, so there is no extra render.
  function goTo(next: number) {
    setIndex((next + usable.length) % usable.length);
    setPlaying(true);
    setProgress(0);
  }

  return (
    <>
      <figure className="relative mx-auto w-full max-w-[87.75rem]">
        <div data-surface="black" className="relative aspect-4/5 w-full overflow-hidden bg-background text-foreground sm:aspect-3/2">
          {current.video ? (
            <video
              ref={videoRef}
              key={current.handle}
              src={current.video.url}
              poster={current.image ? cdnImage(current.image.url) : undefined}
              autoPlay
              loop
              muted={muted}
              playsInline
              className="absolute inset-x-0 top-8 h-[calc(100%-6rem)] w-full object-contain sm:top-[41px] sm:h-[calc(100%-121px)]"
              onTimeUpdate={(event) => {
                const video = event.currentTarget;
                if (video.duration) setProgress((video.currentTime / video.duration) * 100);
              }}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
            />
          ) : (
            <div className="absolute inset-x-0 top-8 bottom-16 sm:top-[41px] sm:bottom-20">
              <Image
                key={current.handle}
                src={cdnImage(current.image!.url)}
                alt={current.image!.altText ?? title}
                fill
                priority
                className="animate-[sb-gallery-in_var(--sb-duration-slow)_var(--sb-ease-out)_both] object-contain"
                sizes="(max-width: 749px) 100vw, 1400px"
              />
            </div>
          )}

          {usable.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                aria-label="Previous"
                className="absolute top-1/2 left-6 z-10 -translate-y-1/2 rounded-full border border-foreground/80 p-1.5 text-foreground opacity-80 transition-opacity hover:opacity-100"
              >
                <ArrowLeft className="size-3" strokeWidth={1.5} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => goTo(index + 1)}
                aria-label="Next"
                className="absolute top-1/2 right-6 z-10 -translate-y-1/2 rounded-full border border-foreground/80 p-1.5 text-foreground opacity-80 transition-opacity hover:opacity-100"
              >
                <ArrowRight className="size-3" strokeWidth={1.5} aria-hidden />
              </button>
            </>
          )}

          {current.video && (
            <div
              data-surface="black"
              className="absolute inset-x-5 bottom-5 z-10 flex items-center gap-3 text-foreground"
            >
              <button
                type="button"
                onClick={() => {
                  const video = videoRef.current;
                  if (!video) return;
                  if (video.paused) void video.play();
                  else video.pause();
                }}
                aria-label={playing ? "Pause" : "Play"}
                className="shrink-0 transition-opacity hover:opacity-70"
              >
                {playing ? (
                  <Pause className="size-4" strokeWidth={1.5} aria-hidden />
                ) : (
                  <Play className="size-4" strokeWidth={1.5} aria-hidden />
                )}
              </button>

              <button
                type="button"
                aria-label="Seek"
                onClick={(event) => {
                  const video = videoRef.current;
                  if (!video?.duration) return;
                  const rect = event.currentTarget.getBoundingClientRect();
                  video.currentTime = ((event.clientX - rect.left) / rect.width) * video.duration;
                }}
                className="h-1 flex-1 cursor-pointer bg-foreground/30"
              >
                <span className="block h-full bg-foreground" style={{ width: `${progress}%` }} />
              </button>

              <button
                type="button"
                onClick={() => setMuted((value) => !value)}
                aria-label={muted ? "Unmute" : "Mute"}
                className="shrink-0 transition-opacity hover:opacity-70"
              >
                {muted ? (
                  <VolumeX className="size-4" strokeWidth={1.5} aria-hidden />
                ) : (
                  <Volume2 className="size-4" strokeWidth={1.5} aria-hidden />
                )}
              </button>
            </div>
          )}

          <div className="text-secondary absolute inset-x-4 bottom-4 z-10 flex items-center justify-between sm:inset-x-[17px] sm:bottom-[44px]">
            <span className="tabular-nums">
              {String(index + 1).padStart(2, "0")} / {String(usable.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIndex(index)}
              className="text-h4 flex items-center gap-1.5 uppercase transition-opacity duration-(--sb-duration-base) hover:opacity-70"
            >
              View gallery
              <Plus className="size-3.5" strokeWidth={1.5} aria-hidden />
            </button>
          </div>
        </div>

        {current.caption && (
          <figcaption className="text-tertiary mt-3 text-muted">{current.caption}</figcaption>
        )}
      </figure>

      <Lightbox images={usable} index={lightboxIndex} onClose={() => setLightboxIndex(-1)} title={title} />
    </>
  );
}
