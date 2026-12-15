"use client";

import { Component, type ReactNode } from "react";

/**
 * Stops a failed WebGL canvas from taking the whole page down with it.
 *
 * React Three Fiber throws when it cannot construct a renderer. An uncaught
 * throw in the root layout unmounts the entire React tree, so the visitor gets
 * a blank white page with no navigation and no way back. Catching it here
 * degrades that case to the supplied fallback, which draws the same planet as
 * an SVG and needs no GPU at all.
 */
export default class WebGLBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
