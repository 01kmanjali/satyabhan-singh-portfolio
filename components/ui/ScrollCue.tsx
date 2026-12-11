"use client";
import { Lottie } from "lottie-react";
import cue from "@/lib/scroll-cue.json";

/** Small Lottie mouse/scroll indicator (hand-authored, ~2 KB). */
export default function ScrollCue({ className = "h-9 w-6" }: { className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      <Lottie src={cue} autoplay loop />
    </div>
  );
}
