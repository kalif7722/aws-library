"use client";

import { useEffect, useRef, useState } from "react";
import type OpenSeadragon from "openseadragon";
import "./DeepZoomVisual.css";

type Props = {
  source: string;
  fallbackSource: string;
  /** Additional original candidate paths, tried in order after the canonical source. */
  fallbackSources?: string[];
  label: string;
  /** Optional published DZI manifest; existing WebP remains a safe fallback. */
  tileSource?: string;
};

type ImageInfo = { width: number; height: number; zoom: number; tiled: boolean };

export default function AwsDeepZoomVisual({ source, fallbackSource, fallbackSources = [], label, tileSource }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const instance = useRef<OpenSeadragon.Viewer | null>(null);
  const [info, setInfo] = useState<ImageInfo | null>(null);
  const [error, setError] = useState("");
  const [full, setFull] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [navigatorVisible, setNavigatorVisible] = useState(false);
  const expandButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const candidateKey = JSON.stringify([...new Set([source, fallbackSource, ...fallbackSources].filter(Boolean))]);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let disposed = false;
    let viewer: OpenSeadragon.Viewer | null = null;
    let tiled = Boolean(tileSource);
    const candidates: string[] = JSON.parse(candidateKey);
    let candidateIndex = 0;
    setInfo(null);
    setError("");
    const update = () => {
      if (disposed || !viewer?.isOpen()) return;
      const item = viewer.world.getItemAt(0);
      if (!item) return;
      const size = item.getContentSize();
      const zoom = Math.round(viewer.viewport.viewportToImageZoom(viewer.viewport.getZoom(true)) * 100);
      setInfo(previous => previous?.width === size.x && previous.height === size.y && previous.zoom === zoom && previous.tiled === tiled
        ? previous : {width: size.x, height: size.y, zoom, tiled});
    };
    const openImage = (url: string) => {
      // No CORS-dependent image pyramid is required for the existing R2 WebPs.
      viewer?.open({type: "image", url, buildPyramid: false} as unknown as OpenSeadragon.TileSourceSpecifier);
    };
    void import("openseadragon").then(module => {
      if (disposed) return;
      const osd = module.default;
      viewer = osd({
        element,
        showNavigationControl: false,
        showNavigator: true,
        navigatorPosition: "BOTTOM_RIGHT",
        navigatorSizeRatio: 0.2,
        navigatorMaintainSizeRatio: true,
        navigatorAutoFade: false,
        navigatorBorderColor: "#8294b1",
        navigatorDisplayRegionColor: "#ffb766",
        navigatorBackground: "#0c1424",
        drawer: "canvas",
        keyboardNavEnabled: true,
        tabIndex: 0,
        minZoomImageRatio: 0.95,
        maxZoomPixelRatio: 1,
        visibilityRatio: 1,
        constrainDuringPan: true,
        animationTime: 0.22,
        gestureSettingsMouse: {clickToZoom: false, dblClickToZoom: true, scrollToZoom: true},
        gestureSettingsTouch: {clickToZoom: false, dblClickToZoom: true, pinchToZoom: true},
      });
      instance.current = viewer;
      viewer.addHandler("open", () => { setError(""); update(); });
      viewer.addHandler("animation", update);
      viewer.addHandler("animation-finish", update);
      viewer.addHandler("resize", update);
      viewer.addHandler("open-failed", () => {
        if (disposed) return;
        if (tiled) {
          tiled = false;
          openImage(source);
        } else if (candidateIndex + 1 < candidates.length) {
          candidateIndex += 1;
          openImage(candidates[candidateIndex]);
        } else {
          setError("This visual could not be loaded. Open the full-resolution image or try again later.");
        }
      });
      if (tileSource) viewer.open({tileSource});
      else openImage(source);
    }).catch(() => { if (!disposed) setError("The zoom viewer could not start. Open the full-resolution image instead."); });
    return () => {
      disposed = true;
      instance.current = null;
      viewer?.destroy();
    };
  }, [source, candidateKey, tileSource, expanded]);

  useEffect(() => {
    const change = () => {
      setFull(document.fullscreenElement === frame.current);
      instance.current?.forceResize();
    };
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);

  const zoomBy = (factor: number) => {
    const viewer = instance.current;
    if (viewer?.isOpen()) viewer.viewport.zoomBy(factor).applyConstraints();
  };
  const actual = () => {
    const viewer = instance.current;
    if (viewer?.isOpen()) viewer.viewport.zoomTo(viewer.viewport.imageToViewportZoom(1)).applyConstraints();
  };
  const fit = () => instance.current?.viewport.goHome();
  const toggleFull = async () => {
    if (expanded) {
      dialog.current?.close();
      return;
    }
    if (document.fullscreenElement === frame.current) {
      await document.exitFullscreen();
      return;
    }
    if (frame.current?.requestFullscreen) {
      try { await frame.current.requestFullscreen(); return; } catch { /* fall back to the modal */ }
    }
    dialog.current?.showModal();
    setExpanded(true);
  };
  const controls = <>
    <div className="aws-deepzoom-toolbar" role="group" aria-label="Visual zoom controls">
      <div className="aws-deepzoom-controls">
        <button type="button" disabled={!info} onClick={() => zoomBy(1 / 1.4)} aria-label="Zoom out">−</button>
        <button type="button" disabled={!info} onClick={() => zoomBy(1.4)} aria-label="Zoom in">+</button>
        <button type="button" disabled={!info} onClick={fit}>Fit</button>
        <button type="button" disabled={!info} onClick={actual} title="One source pixel per CSS pixel">1:1</button>
        <button type="button" disabled={!info} onClick={() => setNavigatorVisible(visible => !visible)} aria-expanded={navigatorVisible} title="Toggle the overview minimap without changing zoom">{navigatorVisible ? "Hide minimap" : "Show minimap"}</button>
      </div>
      <div className="aws-deepzoom-meta" aria-label="Source dimensions and zoom">
        {info ? <><strong>{info.zoom}%</strong><span>{info.width} × {info.height} px{info.tiled ? " · Tiled" : ""}</span></> : <span>{error ? "Visual unavailable" : "Loading visual…"}</span>}
      </div>
      <button type="button" ref={expandButton} onClick={() => { void toggleFull(); }} aria-label={full || expanded ? "Exit full-screen visual" : "Open visual full screen"}>{full || expanded ? "Close" : "Full screen"}</button>
    </div>
    <div className="aws-deepzoom-stage">
      <div className="aws-deepzoom-host" data-navigator-visible={navigatorVisible} ref={host} role="region" aria-label={label + ", interactive image. Use arrow keys to pan and plus or minus to zoom."} />
      {!info && !error && <div className="aws-deepzoom-message" role="status">Loading full-resolution visual…</div>}
      {error && <div className="aws-deepzoom-message" role="status"><p>{error}</p><a href={fallbackSource || source} target="_blank" rel="noreferrer">Open full-resolution image</a></div>}
    </div>
    <div className="aws-deepzoom-footer"><span>Scroll to zoom · Drag to pan · Pinch on touch screens</span>{navigatorVisible && <span>Navigator highlights the visible area</span>}</div>
  </>;

  return <>
    <div className="aws-deepzoom-frame" ref={frame}>{!expanded && controls}</div>
    <dialog className="aws-deepzoom-dialog" ref={dialog} aria-label={label + " full screen"}
      onClose={() => { setExpanded(false); requestAnimationFrame(() => expandButton.current?.focus()); }}>
      {expanded && <div className="aws-deepzoom-frame">{controls}</div>}
    </dialog>
  </>;
}
