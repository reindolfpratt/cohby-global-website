import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import still from "@/assets/hero/still.webp";
import type { HeroSceneHandle } from "./scene";

/**
 * The still picture is on screen straight away. The live 3D version loads after the page is ready and fades in
 * over it at exactly the same moment of the animation. The still stays for: reduced motion, data saver,
 * browsers without WebGL 2, and phones that turn out to be too slow.
 */
const HeroScene = ({ className = "" }: { className?: string }) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [live, setLive] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!box || !canvas || prefersReducedMotion || saveData || !window.WebGL2RenderingContext) return;

    let handle: HeroSceneHandle | undefined;
    let cancelled = false;
    let onScreen = true;

    const update = () => {
      if (onScreen && !document.hidden) handle?.start();
      else handle?.stop();
    };
    const watch = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    const size = new ResizeObserver(() => handle?.resize());
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      handle?.point((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };

    const load = async () => {
      try {
        const { createHeroScene } = await import("./scene");
        if (cancelled) return;
        const made = await createHeroScene(canvas, () => setLive(false));
        if (cancelled) return made.dispose();
        handle = made;
        watch.observe(box);
        size.observe(box);
        window.addEventListener("pointermove", onPointer, { passive: true });
        document.addEventListener("visibilitychange", update);
        setLive(true);
      } catch {
        // no 3D on this device: the still picture is already showing
      }
    };
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(load, { timeout: 2500 })
      : window.setTimeout(load, 600);

    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle as number);
      else window.clearTimeout(idle as number);
      watch.disconnect();
      size.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", update);
      handle?.dispose();
    };
  }, [prefersReducedMotion]);

  return (
    <div ref={boxRef} className={`relative aspect-square pointer-events-none ${className}`}>
      <img
        src={still}
        width={1000}
        height={1000}
        alt="Globe with flight routes to Canada, the USA, the United Kingdom, Austria, Denmark and Finland, beside a graduation cap and a passport"
        className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${live ? "opacity-0 delay-300" : ""}`}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${live ? "" : "opacity-0"}`}
      />
    </div>
  );
};

export default HeroScene;
