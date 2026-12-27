"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  src: string;
  title: string;
};

// The Google Maps embed adds about 450 KiB of downloads and scripts, so it only
// loads once the visitor scrolls near it. Until then the section's background
// shows. (loading="lazy" alone isn't enough: on slow connections Chrome starts
// lazy iframes early, while the page is still loading.)
export default function ShowroomMap({ src, title }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="size-full">
      {near && (
        <iframe
          title={title}
          src={src}
          referrerPolicy="no-referrer-when-downgrade"
          className="size-full border-0 transition-[filter] duration-500 [filter:saturate(0.3)_contrast(1.05)] hover:[filter:none]"
        />
      )}
    </div>
  );
}
