import { useEffect, useRef } from "react";

const TRAIL_LENGTH = 20;

export function CustomCursor() {
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mouse = useRef({ x: -100, y: -100 });
  const cursor = useRef({ x: -100, y: -100 });
  const trail = useRef<{ x: number; y: number }[]>(
    Array.from({ length: TRAIL_LENGTH }, () => ({ x: -100, y: -100 }))
  );
  const raf = useRef<number>(0);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current = { x: e.clientX, y: e.clientY };
    };

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const tick = () => {
      cursor.current.x = lerp(cursor.current.x, mouse.current.x, 0.2);
      cursor.current.y = lerp(cursor.current.y, mouse.current.y, 0.2);

      for (let i = TRAIL_LENGTH - 1; i > 0; i--) {
        trail.current[i].x = lerp(trail.current[i].x, trail.current[i - 1].x, 0.35);
        trail.current[i].y = lerp(trail.current[i].y, trail.current[i - 1].y, 0.35);
      }
      trail.current[0].x = lerp(trail.current[0].x, cursor.current.x, 0.5);
      trail.current[0].y = lerp(trail.current[0].y, cursor.current.y, 0.5);

      trailRefs.current.forEach((el, i) => {
        if (!el) return;
        const progress = i / TRAIL_LENGTH;
        const size = 8 * (1 - progress * 0.8);
        const opacity = 0.22 * (1 - progress);
        el.style.transform = `translate(${trail.current[i].x}px, ${trail.current[i].y}px) translate(-50%, -50%)`;
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        el.style.opacity = `${opacity}`;
      });

      raf.current = requestAnimationFrame(tick);
    };

    document.addEventListener("mousemove", onMove);
    raf.current = requestAnimationFrame(tick);

    return () => {
      document.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return (
    <>
      {Array.from({ length: TRAIL_LENGTH }).map((_, i) => (
        <div
          key={i}
          ref={(el) => { trailRefs.current[i] = el; }}
          className="fixed top-0 left-0 rounded-full pointer-events-none"
          style={{
            width: 8,
            height: 8,
            background: "white",
            zIndex: 9999,
            willChange: "transform, opacity",
          }}
        />
      ))}
    </>
  );
}
