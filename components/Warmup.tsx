"use client";

import { useEffect } from "react";
import { startWarmup } from "@/lib/warmup";

/** Starts tier-2 loading (see lib/warmup.ts) once the first screen is done. Renders nothing. */
export default function Warmup() {
  useEffect(() => startWarmup(), []);
  return null;
}
