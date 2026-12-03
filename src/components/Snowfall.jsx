import { useEffect, useRef } from 'react';

export const Snowfall = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let animationFrame;
    let flakes = [];
    let width = 0;
    let height = 0;

    const createFlake = (startAnywhere = false) => ({
      x: Math.random() * width,
      y: startAnywhere ? Math.random() * height : -20,
      radius: 1.2 + Math.random() * 2.8,
      speed: 0.45 + Math.random() * 1.25,
      drift: -0.35 + Math.random() * 0.7,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.018,
      opacity: 0.45 + Math.random() * 0.55,
    });

    const resize = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * pixelRatio;
      canvas.height = height * pixelRatio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const flakeCount = Math.min(150, Math.max(55, Math.floor((width * height) / 14000)));
      flakes = Array.from({ length: flakeCount }, () => createFlake(true));
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);

      for (const flake of flakes) {
        flake.sway += flake.swaySpeed;
        flake.y += flake.speed;
        flake.x += flake.drift + Math.sin(flake.sway) * 0.25;

        if (flake.y > height + 20 || flake.x < -30 || flake.x > width + 30) {
          Object.assign(flake, createFlake(false));
        }

        context.beginPath();
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
        context.shadowColor = 'rgba(70, 110, 150, 0.35)';
        context.shadowBlur = flake.radius * 2;
        context.fill();
      }

      context.shadowBlur = 0;
      animationFrame = window.requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70]"
    />
  );
};
