(() => {
  "use strict";

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  const revealNodes = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 },
    );

    revealNodes.forEach((node) => revealObserver.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  }

  const canvas = document.querySelector("#sparse-field");
  const context = canvas?.getContext("2d");

  if (!canvas || !context) return;

  let width = 0;
  let height = 0;
  let scale = 1;
  let nodes = [];
  let columnCount = 0;
  let animationFrame = 0;
  let lastFrame = 0;
  let pointerLastSeen = 0;

  const pointer = {
    x: -1000,
    y: -1000,
  };

  const hash = (x, y) => {
    const value = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return value - Math.floor(value);
  };

  const resize = () => {
    scale = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(scale, 0, 0, scale, 0, 0);

    const spacing = width < 700 ? 54 : 72;
    const columns = Math.ceil(width / spacing) + 2;
    const rows = Math.ceil(height / spacing) + 2;
    const offsetX = (width - (columns - 1) * spacing) / 2;
    const offsetY = (height - (rows - 1) * spacing) / 2;

    nodes = [];
    columnCount = columns;

    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const random = hash(column, row);
        const base =
          random > 0.958 ? 0.5 + hash(row, column) * 0.35 : 0.045;

        nodes.push({
          column,
          row,
          x: offsetX + column * spacing,
          y: offsetY + row * spacing,
          base,
          energy: reducedMotion ? base : 0,
          phase: random * Math.PI * 2,
        });
      }
    }

    draw(performance.now());
  };

  const draw = (time) => {
    context.clearRect(0, 0, width, height);

    const pointerAge = time - pointerLastSeen;
    const pointerActive = pointerAge < 1400;
    const fade = pointerActive ? Math.max(0, 1 - pointerAge / 1400) : 0;
    const influenceRadius = width < 700 ? 130 : 190;
    const lineDistance = width < 700 ? 78 : 100;

    nodes.forEach((node) => {
      const dx = node.x - pointer.x;
      const dy = node.y - pointer.y;
      const distance = Math.hypot(dx, dy);
      const proximity = pointerActive
        ? Math.max(0, 1 - distance / influenceRadius) * fade
        : 0;
      const pulse = reducedMotion
        ? 0
        : Math.max(0, Math.sin(time * 0.00055 + node.phase)) * 0.08;
      const targetEnergy = Math.max(node.base, proximity * 0.92 + pulse);

      node.energy += (targetEnergy - node.energy) * (proximity > 0 ? 0.12 : 0.035);
    });

    nodes.forEach((node, index) => {
      if (node.energy < 0.1) return;

      const neighbors = [
        nodes[index + 1],
        nodes[index + columnCount],
      ];

      neighbors.forEach((neighbor) => {
        if (!neighbor || neighbor.energy < 0.1) return;

        const distance = Math.hypot(
          node.x - neighbor.x,
          node.y - neighbor.y,
        );

        if (distance > lineDistance) return;

        const alpha = Math.min(node.energy, neighbor.energy) * 0.13;
        context.beginPath();
        context.moveTo(node.x, node.y);
        context.lineTo(neighbor.x, neighbor.y);
        context.strokeStyle = `rgba(184, 255, 61, ${alpha})`;
        context.lineWidth = 0.7;
        context.stroke();
      });
    });

    nodes.forEach((node) => {
      const radius = 0.65 + node.energy * 1.45;
      const alpha = 0.14 + node.energy * 0.76;

      context.beginPath();
      context.arc(node.x, node.y, radius, 0, Math.PI * 2);
      context.fillStyle =
        node.energy > 0.45
          ? `rgba(184, 255, 61, ${alpha})`
          : `rgba(242, 245, 233, ${alpha * 0.55})`;
      context.fill();
    });

  };

  const tick = (time) => {
    if (time - lastFrame < 32) {
      animationFrame = window.requestAnimationFrame(tick);
      return;
    }

    lastFrame = time;
    draw(time);
    animationFrame = window.requestAnimationFrame(tick);
  };

  const movePointer = (x, y) => {
    pointer.x = x;
    pointer.y = y;
    pointerLastSeen = performance.now();
  };

  window.addEventListener(
    "pointermove",
    (event) => movePointer(event.clientX, event.clientY),
    { passive: true },
  );

  window.addEventListener(
    "touchmove",
    (event) => {
      const touch = event.touches[0];
      if (touch) movePointer(touch.clientX, touch.clientY);
    },
    { passive: true },
  );

  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.cancelAnimationFrame(animationFrame);
      return;
    }

    if (!reducedMotion) {
      animationFrame = window.requestAnimationFrame(tick);
    }
  });

  resize();

  if (!reducedMotion) {
    animationFrame = window.requestAnimationFrame(tick);
  }
})();
