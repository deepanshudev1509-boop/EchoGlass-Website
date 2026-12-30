import { useEffect, useRef } from 'react';

export function PointerGlow() {
  const orbRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const orb = orbRef.current;
    if (!orb) return;

    let rafId = 0;
    let targetX = -999;
    let targetY = -999;
    let currentX = -999;
    let currentY = -999;
    let visible = false;

    const render = () => {
      rafId = 0;
      if (!visible) {
        orb.style.opacity = '0';
        return;
      }

      if (currentX < -500) {
        currentX = targetX;
        currentY = targetY;
      } else {
        currentX += (targetX - currentX) * 0.18;
        currentY += (targetY - currentY) * 0.18;
      }

      orb.style.opacity = '1';
      orb.style.transform = `translate3d(${currentX - 180}px, ${currentY - 180}px, 0)`;

      if (
        Math.abs(targetX - currentX) > 0.5 ||
        Math.abs(targetY - currentY) > 0.5
      ) {
        rafId = requestAnimationFrame(render);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(render);
    };

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;
      schedule();
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      targetX = touch.clientX;
      targetY = touch.clientY;
      visible = true;
      schedule();
    };

    const onLeave = () => {
      visible = false;
      schedule();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchstart', onTouchMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onLeave, { passive: true });
    window.addEventListener('pointerleave', onLeave, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchstart', onTouchMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onLeave);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    >
      <div
        ref={orbRef}
        className="absolute left-0 top-0 h-[360px] w-[360px] rounded-full opacity-0 transition-opacity duration-300 will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(var(--accent-rgb, 37, 99, 235), 0.24) 0%, rgba(var(--accent-light-rgb, 147, 197, 253), 0.08) 38%, transparent 72%)',
        }}
      />
    </div>
  );
}
