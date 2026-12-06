"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";

// Seller testimonial in the home hero, under the trust badges.
//
// Browsers refuse to autoplay video with sound, so it starts muted (the captions are burned
// into the video, so it still reads) and a "Tap for sound" button restarts it from the top
// with sound and native controls.
//
// Loading: the poster is preloaded so the box is filled the moment the page paints. The
// video itself is preload="none" and only starts once the box is on screen (desktop: right
// away; phones: when the visitor scrolls past the form), so it never competes with the
// headline or the GHL form for bandwidth. The MP4 is faststart, so it plays while it streams.
// Re-encode a replacement with:
//   ffmpeg -i in.mp4 -vf scale=540:960 -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p \
//     -c:a aac -b:a 80k -movflags +faststart seller-testimonial.mp4
const SRC = "/assets/video/seller-testimonial.mp4";
const POSTER = "/assets/video/seller-testimonial-poster.jpg";

export default function HeroVideo() {
  preload(POSTER, { as: "image" });
  const ref = useRef(null);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!v.muted) return; // the visitor is in control once sound is on
        if (e.isIntersecting) {
          v.preload = "auto";
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  function withSound() {
    const v = ref.current;
    if (!v) return;
    v.muted = false;
    v.loop = false;
    v.currentTime = 0;
    v.controls = true;
    v.play().catch(() => {});
    setSound(true);
  }

  return (
    <figure className="hero-video">
      <div className="hv-frame">
        <video
          ref={ref}
          src={SRC}
          poster={POSTER}
          muted
          loop
          playsInline
          preload="none"
          width={540}
          height={960}
          aria-label="A homeowner talks about selling his house to Dave Buys Houses"
        />
        {!sound && (
          <button type="button" className="hv-sound" onClick={withSound}>
            <span className="hv-ic" aria-hidden="true">&#128266;</span> Tap for sound
          </button>
        )}
      </div>
      <figcaption>Hear from a homeowner who sold to us</figcaption>
    </figure>
  );
}
