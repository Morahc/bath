"use client";

import Image from "next/image";
import { ImagePlus, RotateCcw } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Crop,
  DEFAULT_CROP,
  MAX_ZOOM,
  PHOTO_TYPES,
  SAVED_SIZE,
  cropRect,
  panCrop,
} from "@/lib/crop";
import { cn } from "@/lib/utils";

type Props = {
  id: string;
  file?: File;
  // The saved photo, shown when editing until a new one is chosen.
  existingUrl?: string | null;
  crop: Crop;
  onFileChange: (file: File | undefined) => void;
  onCropChange: (crop: Crop) => void;
  invalid?: boolean;
  // Smallest crop, in image pixels, that still looks sharp where the photo is shown.
  minSize?: number;
};

// Photo picker with a square crop editor. What the frame shows is exactly what
// gets saved: the form crops with the same Crop when it submits.
export default function ImageUpload({
  id,
  file,
  existingUrl,
  crop,
  onFileChange,
  onCropChange,
  invalid,
  minSize = SAVED_SIZE,
}: Props) {
  const [dragging, setDragging] = useState(false);
  const src = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => {
    return () => {
      if (src) URL.revokeObjectURL(src);
    };
  }, [src]);

  function choose(next: File | undefined) {
    if (!next) return;
    onCropChange(DEFAULT_CROP);
    onFileChange(next);
  }

  // Visually hidden rather than display:none, so it can still be reached by keyboard.
  const input = (
    <input
      id={id}
      type="file"
      accept={PHOTO_TYPES.join(",")}
      aria-invalid={invalid}
      className="sr-only"
      onChange={(e) => {
        choose(e.target.files?.[0]);
        e.target.value = "";
      }}
    />
  );

  const chooseButton = (label: string) => (
    <label
      className={cn(
        buttonVariants({ variant: "outline", size: "sm" }),
        "cursor-pointer focus-within:ring-[3px] focus-within:ring-ring/50",
      )}
    >
      {input}
      <ImagePlus />
      {label}
    </label>
  );

  if (file && src) {
    return (
      <div className="space-y-3">
        <Cropper
          key={src}
          src={src}
          crop={crop}
          onCropChange={onCropChange}
          invalid={invalid}
          minSize={minSize}
        />
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => onCropChange(DEFAULT_CROP)}>
            <RotateCcw />
            Reset position
          </Button>
          {chooseButton("Choose another photo")}
        </div>
      </div>
    );
  }

  if (existingUrl) {
    return (
      <div className="space-y-3">
        <div className="relative aspect-square w-full max-w-xs overflow-hidden rounded-md border bg-muted">
          <Image src={existingUrl} alt="Current photo" fill sizes="320px" className="object-cover" />
        </div>
        {chooseButton("Choose a new photo")}
        <p className="text-xs text-muted-foreground">
          This is the saved photo. To reposition it, choose the original photo again.
        </p>
      </div>
    );
  }

  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        choose(e.dataTransfer.files[0]);
      }}
      className={cn(
        "flex aspect-square w-full max-w-xs cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border border-dashed text-muted-foreground transition-colors hover:bg-muted focus-within:ring-[3px] focus-within:ring-ring/50",
        dragging && "border-primary bg-muted",
        invalid && "border-destructive",
      )}
    >
      {input}
      <ImagePlus className="mb-1 size-8 stroke-1" />
      <span className="text-sm font-medium text-foreground">Choose a photo</span>
      <span className="text-xs">or drag one here</span>
    </label>
  );
}

type CropperProps = {
  src: string;
  crop: Crop;
  onCropChange: (crop: Crop) => void;
  invalid?: boolean;
  minSize: number;
};

function Cropper({ src, crop, onCropChange, invalid, minSize }: CropperProps) {
  const zoomId = useId();
  const frameRef = useRef<HTMLDivElement>(null);
  // Where the drag started and the crop at that moment. Measuring each move from
  // the start means moves that arrive between renders can't be lost.
  const drag = useRef<{ x: number; y: number; crop: Crop } | null>(null);
  const [frame, setFrame] = useState(0);
  const [natural, setNatural] = useState<{ width: number; height: number } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = frameRef.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => setFrame(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const rect = natural ? cropRect(natural.width, natural.height, crop) : null;
  const scale = rect ? frame / rect.size : 0;

  // dx, dy move the crop window in image pixels; dragging moves the photo the other way.
  function pan(from: Crop, dx: number, dy: number) {
    if (natural) onCropChange(panCrop(natural.width, natural.height, from, dx, dy));
  }

  const keyMoves: Record<string, [number, number]> = {
    ArrowLeft: [1, 0],
    ArrowRight: [-1, 0],
    ArrowUp: [0, 1],
    ArrowDown: [0, -1],
  };

  return (
    <div className="space-y-3">
      <div
        ref={frameRef}
        tabIndex={0}
        role="group"
        aria-label="Photo position. Drag the photo, or use the arrow keys, to move it."
        onPointerDown={(e) => {
          if (!rect) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, crop };
        }}
        onPointerMove={(e) => {
          const start = drag.current;
          if (!start || !scale) return;
          pan(start.crop, -(e.clientX - start.x) / scale, -(e.clientY - start.y) / scale);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={(e) => {
          const move = keyMoves[e.key];
          if (!move || !rect) return;
          e.preventDefault();
          pan(crop, move[0] * rect.size * 0.05, move[1] * rect.size * 0.05);
        }}
        className={cn(
          "group relative aspect-square w-full max-w-xs touch-none overflow-hidden rounded-md border bg-muted outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          rect && "cursor-grab active:cursor-grabbing",
          invalid && "border-destructive",
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- a local blob: preview positioned by pixel */}
        <img
          src={src}
          alt=""
          draggable={false}
          onLoad={(e) =>
            setNatural({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })
          }
          onError={() => setFailed(true)}
          className="pointer-events-none absolute top-0 left-0 max-w-none"
          style={
            rect && natural
              ? {
                  width: natural.width * scale,
                  height: natural.height * scale,
                  transform: `translate(${-rect.x * scale}px, ${-rect.y * scale}px)`,
                }
              : { visibility: "hidden" }
          }
        />

        {/* Rule-of-thirds guides while dragging. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-active:opacity-100">
          <span className="absolute inset-y-0 left-1/3 w-px bg-white/70" />
          <span className="absolute inset-y-0 left-2/3 w-px bg-white/70" />
          <span className="absolute inset-x-0 top-1/3 h-px bg-white/70" />
          <span className="absolute inset-x-0 top-2/3 h-px bg-white/70" />
        </div>

        {failed && (
          <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-muted-foreground">
            This file can&apos;t be opened here. Choose a JPG, PNG or WebP photo.
          </p>
        )}
      </div>

      <div className="flex max-w-xs items-center gap-3">
        <label htmlFor={zoomId} className="text-sm text-muted-foreground">
          Zoom
        </label>
        <input
          id={zoomId}
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={crop.zoom}
          disabled={!rect}
          onChange={(e) => onCropChange({ ...crop, zoom: Number(e.target.value) })}
          className="h-1.5 flex-1 cursor-pointer accent-primary disabled:cursor-not-allowed"
        />
      </div>

      {rect && rect.size < minSize && (
        <p className="max-w-xs text-xs text-amber-700">
          This crop is smaller than {minSize} × {minSize} pixels, so it may look soft on the
          site. Zoom out or use a larger photo.
        </p>
      )}
    </div>
  );
}
