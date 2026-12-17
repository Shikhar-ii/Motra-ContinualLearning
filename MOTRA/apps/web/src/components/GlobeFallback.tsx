"use client";

import { useEffect, useRef } from "react";

const MAP_URL = "/earth/blue-marble-august-2004.jpg";
const BUFFER_SIZE = 720;

export default function GlobeFallback() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const map = new Image();
    map.src = MAP_URL;
    let disposed = false;
    let earthBitmap: HTMLCanvasElement | null = null;

    function render() {
      if (disposed || !canvas || !context || !earthBitmap) return;
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(bounds.width * pixelRatio);
      canvas.height = Math.round(bounds.height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.clearRect(0, 0, bounds.width, bounds.height);

      const mobile = window.innerWidth < 650;
      const centerX = bounds.width / 2;
      const centerY = mobile ? bounds.height * 0.58 : bounds.height / 2;
      const radius = mobile
        ? Math.min(bounds.width * 0.39, bounds.height * 0.34, 270)
        : Math.min(bounds.width * 0.39, bounds.height * 0.37, 300);

      const atmosphere = context.createRadialGradient(
        centerX,
        centerY,
        radius * 0.78,
        centerX,
        centerY,
        radius * 1.5,
      );
      atmosphere.addColorStop(0, "rgba(57, 187, 255, .18)");
      atmosphere.addColorStop(0.65, "rgba(47, 150, 255, .1)");
      atmosphere.addColorStop(1, "rgba(40, 125, 255, 0)");
      context.fillStyle = atmosphere;
      context.beginPath();
      context.arc(centerX, centerY, radius * 1.5, 0, Math.PI * 2);
      context.fill();

      context.beginPath();
      context.ellipse(
        centerX,
        centerY,
        radius * 1.7,
        radius * 0.54,
        -0.31,
        0,
        Math.PI * 2,
      );
      context.strokeStyle = "rgba(132, 221, 255, .28)";
      context.lineWidth = 1;
      context.setLineDash([2, 7]);
      context.stroke();
      context.setLineDash([]);

      context.drawImage(
        earthBitmap,
        centerX - radius,
        centerY - radius,
        radius * 2,
        radius * 2,
      );
      context.save();
      context.beginPath();
      context.arc(centerX, centerY, radius, 0, Math.PI * 2);
      context.strokeStyle = "rgba(153, 229, 255, .82)";
      context.lineWidth = 1.5;
      context.shadowColor = "#3eaeff";
      context.shadowBlur = 22;
      context.stroke();
      context.restore();

      for (const [longitude, latitude] of [
        [-100, 38],
        [8, 48],
        [112, -24],
      ]) {
        const lat = (latitude * Math.PI) / 180;
        const lon = (longitude * Math.PI) / 180;
        const x = Math.cos(lat) * Math.sin(lon) * radius;
        const y = -Math.sin(lat) * radius;
        const z = Math.cos(lat) * Math.cos(lon);
        if (z <= 0) continue;
        context.beginPath();
        context.arc(centerX + x, centerY + y, 2.5, 0, Math.PI * 2);
        context.fillStyle = "#d5fff9";
        context.shadowColor = "#6de9ff";
        context.shadowBlur = 13;
        context.fill();
      }

      const angle = -0.72;
      const localX = radius * 1.7 * Math.cos(angle);
      const localY = radius * 0.54 * Math.sin(angle);
      const orbitX = centerX + localX * Math.cos(-0.31) - localY * Math.sin(-0.31);
      const orbitY = centerY + localX * Math.sin(-0.31) + localY * Math.cos(-0.31);
      const dx = orbitX - centerX;
      const dy = orbitY - centerY;
      const distance = Math.hypot(dx, dy);
      context.beginPath();
      context.moveTo(centerX + (dx / distance) * radius, centerY + (dy / distance) * radius);
      context.lineTo(orbitX, orbitY);
      context.strokeStyle = "rgba(144, 239, 255, .7)";
      context.setLineDash([3, 5]);
      context.stroke();
      context.setLineDash([]);
      context.save();
      context.translate(orbitX, orbitY);
      context.shadowColor = "#a3faff";
      context.shadowBlur = 20;
      context.fillStyle = "#efffff";
      context.beginPath();
      for (let point = 0; point < 8; point += 1) {
        const pointAngle = (point * Math.PI) / 4;
        const pointRadius = point % 2 === 0 ? 8 : 2;
        const x = Math.cos(pointAngle) * pointRadius;
        const y = Math.sin(pointAngle) * pointRadius;
        if (point === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.closePath();
      context.fill();
      context.restore();
    }

    map.onload = () => {
      if (disposed) return;
      const source = document.createElement("canvas");
      source.width = map.naturalWidth;
      source.height = map.naturalHeight;
      const sourceContext = source.getContext("2d");
      if (!sourceContext) return;
      sourceContext.drawImage(map, 0, 0);
      const pixels = sourceContext.getImageData(0, 0, source.width, source.height);
      earthBitmap = document.createElement("canvas");
      earthBitmap.width = BUFFER_SIZE;
      earthBitmap.height = BUFFER_SIZE;
      const bitmapContext = earthBitmap.getContext("2d");
      if (!bitmapContext) return;

      const output = bitmapContext.createImageData(BUFFER_SIZE, BUFFER_SIZE);
      const center = (BUFFER_SIZE - 1) / 2;
      const radius = BUFFER_SIZE * 0.39;
      const light = [-0.46, 0.4, 0.79];
      for (let y = 0; y < BUFFER_SIZE; y += 1) {
        const ny = (center - y) / radius;
        for (let x = 0; x < BUFFER_SIZE; x += 1) {
          const nx = (x - center) / radius;
          const depthSquared = 1 - nx * nx - ny * ny;
          if (depthSquared <= 0) continue;

          const nz = Math.sqrt(depthSquared);
          const longitude = Math.atan2(nx, nz);
          const latitude = Math.asin(ny);
          const sourceX =
            ((longitude / (Math.PI * 2) + 0.5) * source.width) % source.width;
          const sourceY = Math.min(
            source.height - 1,
            Math.max(0, Math.floor((0.5 - latitude / Math.PI) * source.height)),
          );
          const sourceIndex =
            (sourceY * source.width + Math.floor(sourceX)) * 4;
          const outputIndex = (y * BUFFER_SIZE + x) * 4;
          const daylight = Math.max(
            0,
            nx * light[0] + ny * light[1] + nz * light[2],
          );
          const brightness = 0.18 + daylight * 0.92;
          output.data[outputIndex] = Math.min(255, pixels.data[sourceIndex] * brightness);
          output.data[outputIndex + 1] = Math.min(255, pixels.data[sourceIndex + 1] * brightness);
          output.data[outputIndex + 2] = Math.min(255, pixels.data[sourceIndex + 2] * brightness);
          output.data[outputIndex + 3] = 255;
        }
      }
      bitmapContext.putImageData(output, 0, 0);
      render();
    };

    const resizeObserver = new ResizeObserver(render);
    resizeObserver.observe(canvas);
    return () => {
      disposed = true;
      map.onload = null;
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="globe-fallback"
      role="img"
      aria-label="Illustrative Earth with orbital connection lines"
    />
  );
}
