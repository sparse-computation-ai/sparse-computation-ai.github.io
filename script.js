(() => {
  "use strict";

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  document.querySelectorAll("[data-year]").forEach((node) => {
    const floorYear = Number.parseInt(node.textContent, 10) || 0;
    node.textContent = String(Math.max(floorYear, new Date().getFullYear()));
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

  const canvas = document.querySelector("#matrix-field");
  const context = canvas?.getContext("2d");
  const rowLabel = document.querySelector("[data-matrix-row]");
  const theoremDemo = document.querySelector("[data-theorem-demo]");
  const theoremToggle = document.querySelector("[data-theorem-toggle]");
  const matrixPalette = [
    [66, 133, 244],
    [234, 67, 53],
    [251, 188, 4],
    [52, 168, 83],
  ];

  if (theoremDemo && theoremToggle) {
    const initialMatches = ["1-2", "2-1", "4-3", "5-4", "6-5"];
    const repairedMatches = ["1-2", "2-1", "3-3", "4-4", "5-5", "6-6"];
    const matchColors = ["blue", "red", "yellow", "green", "blue", "red"];
    const gridCells = theoremDemo.querySelectorAll("[data-cell]");
    const graphEdges = theoremDemo.querySelectorAll("[data-edge]");
    const graph = theoremDemo.querySelector("[data-matching-graph]");
    const patternGrid = theoremDemo.querySelector("[data-pattern-grid]");
    const demoMode = theoremDemo.querySelector("[data-demo-mode]");
    const zeroCount = theoremDemo.querySelector("[data-zero-count]");
    const structuralRank = theoremDemo.querySelector(
      "[data-structural-rank]",
    );
    const matchStatus = theoremDemo.querySelector("[data-match-status]");
    const matchNote = theoremDemo.querySelector("[data-match-note]");
    const toggleLabel = theoremToggle.querySelector("[data-toggle-label]");
    const toggleIcon = theoremToggle.querySelector("span:last-child");
    let repaired = false;

    const updateMatching = () => {
      const matches = repaired ? repairedMatches : initialMatches;
      const matchedRows = new Set(matches.map((edge) => edge.split("-")[0]));
      const matchedColumns = new Set(
        matches.map((edge) => edge.split("-")[1]),
      );

      theoremDemo.classList.toggle("is-repaired", repaired);
      theoremToggle.setAttribute("aria-pressed", String(repaired));

      gridCells.forEach((cell) => {
        const key = cell.dataset.cell;
        const matchIndex = matches.indexOf(key);
        const isToggleCell = key === "3-3";

        cell.classList.toggle("is-matched", matchIndex !== -1);

        if (matchIndex === -1) {
          cell.removeAttribute("data-match-color");
        } else {
          cell.dataset.matchColor = matchColors[matchIndex];
        }

        if (isToggleCell) {
          cell.classList.toggle("is-zero", !repaired);
          cell.classList.toggle("is-ghost", !repaired);
          cell.classList.toggle("is-nonzero", repaired);
        }
      });

      graphEdges.forEach((edge) => {
        const key = edge.dataset.edge;
        const matchIndex = matches.indexOf(key);

        edge.classList.toggle("is-matched", matchIndex !== -1);
        edge.classList.toggle("is-ghost", key === "3-3" && !repaired);

        if (matchIndex === -1) {
          edge.removeAttribute("data-match-color");
        } else {
          edge.dataset.matchColor = matchColors[matchIndex];
        }
      });

      theoremDemo.querySelectorAll("[data-row-node]").forEach((node) => {
        node.classList.toggle(
          "is-unmatched",
          !matchedRows.has(node.dataset.rowNode),
        );
      });

      theoremDemo.querySelectorAll("[data-column-node]").forEach((node) => {
        node.classList.toggle(
          "is-unmatched",
          !matchedColumns.has(node.dataset.columnNode),
        );
      });

      if (demoMode) {
        demoMode.textContent = repaired
          ? "Perfect matching found"
          : "Obstruction found";
      }

      if (zeroCount) {
        zeroCount.textContent = repaired
          ? "A₃₃ ≠ 0 → empty rectangle broken"
          : "3 rows + 4 columns = 7 = n + 1";
      }

      if (structuralRank) structuralRank.textContent = repaired ? "6" : "5";
      if (matchStatus) {
        matchStatus.textContent = repaired ? "6 / 6 matched" : "5 / 6 matched";
      }
      if (matchNote) {
        matchNote.textContent = repaired
          ? "Everyone found a column"
          : "A Hall bottleneck";
      }

      if (toggleLabel) {
        toggleLabel.textContent = repaired
          ? "Remove A₃₃ and restore the conspiracy"
          : "Add the awkward introduction A₃₃";
      }
      if (toggleIcon) toggleIcon.textContent = repaired ? "×" : "＋";

      if (graph) {
        graph.setAttribute(
          "aria-label",
          repaired
            ? "A bipartite graph of six rows and six columns with a perfect matching of all six pairs."
            : "A bipartite graph of six rows and six columns. Five pairs are matched; row three and column six are unmatched.",
        );
      }

      if (patternGrid) {
        patternGrid.setAttribute(
          "aria-label",
          repaired
            ? "A six by six sparsity pattern. The entry at row three, column three is now nonzero, breaking the empty rectangle."
            : "A six by six sparsity pattern. An empty three by four rectangle occupies the first three rows and last four columns.",
        );
      }
    };

    theoremToggle.addEventListener("click", () => {
      repaired = !repaired;
      updateMatching();
    });

    updateMatching();
  }

  if (!canvas || !context) return;

  let width = 0;
  let height = 0;
  let scale = 1;
  let rows = 18;
  let columns = 22;
  let entries = new Map();
  let activeRows = [];
  let pointerRow = null;
  let currentRow = -1;
  let animationFrame = 0;
  let lastFrame = 0;

  const hash = (x, y) => {
    const value = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return value - Math.floor(value);
  };

  const paletteColor = (row, column, alpha) => {
    const index = Math.floor(hash(row + 151, column + 163) * 4);
    const [red, green, blue] = matrixPalette[index];
    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
  };

  const buildMatrix = () => {
    const candidates = [];
    const entryCount = Math.max(1, Math.round(rows * columns * 0.04));

    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        candidates.push({
          row,
          column,
          score: hash(column + 7, row + 13),
        });
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    entries = new Map();

    candidates.slice(0, entryCount).forEach(({ row, column }) => {
      const magnitude = 0.18 + hash(row + 31, column + 47) * 0.78;
      const sign = hash(column + 71, row + 89) > 0.42 ? 1 : -1;
      entries.set(`${row}:${column}`, sign * magnitude);
    });

    activeRows = [
      ...new Set(
        [...entries.keys()].map((key) => Number.parseInt(key.split(":")[0], 10)),
      ),
    ].sort((a, b) => a - b);
  };

  const getLayout = () => {
    const outer = Math.max(18, width * 0.055);
    const top = 28;
    const bottom = height - 28;
    const matrixLeft = outer + 10;
    const matrixRight = width * 0.67;

    return {
      top,
      bottom,
      matrixLeft,
      matrixRight,
      inputX: width * 0.79,
      outputX: width - outer - 4,
      columnStep: (matrixRight - matrixLeft) / Math.max(1, columns - 1),
      rowStep: (bottom - top) / Math.max(1, rows - 1),
    };
  };

  const drawBracket = (x, top, bottom, direction, depth = 9) => {
    context.beginPath();
    context.moveTo(x + direction * depth, top);
    context.lineTo(x, top);
    context.lineTo(x, bottom);
    context.lineTo(x + direction * depth, bottom);
    context.stroke();
  };

  const draw = (time = 0) => {
    context.clearRect(0, 0, width, height);

    if (!activeRows.length) return;

    const layout = getLayout();
    const period = 2800;
    const automaticIndex = Math.floor(time / period) % activeRows.length;
    const selectedRow =
      pointerRow ?? activeRows[reducedMotion ? 0 : automaticIndex];
    const progress =
      pointerRow !== null || reducedMotion ? 1 : (time % period) / period;

    if (selectedRow !== currentRow) {
      currentRow = selectedRow;
      if (rowLabel) {
        rowLabel.textContent = `row ${String(selectedRow + 1).padStart(2, "0")} / ${rows}`;
      }
    }

    const selectedY = layout.top + selectedRow * layout.rowStep;
    const rowFade = pointerRow !== null ? 0.075 : 0.045;

    context.fillStyle = `rgba(66, 133, 244, ${rowFade})`;
    context.fillRect(
      layout.matrixLeft - 13,
      selectedY - layout.rowStep * 0.42,
      layout.outputX - layout.matrixLeft + 22,
      layout.rowStep * 0.84,
    );

    context.strokeStyle = "rgba(32, 33, 36, 0.25)";
    context.lineWidth = 1;
    drawBracket(
      layout.matrixLeft - 17,
      layout.top - 15,
      layout.bottom + 15,
      1,
    );
    drawBracket(
      layout.matrixRight + 17,
      layout.top - 15,
      layout.bottom + 15,
      -1,
    );
    drawBracket(
      layout.inputX - 11,
      layout.top - 15,
      layout.bottom + 15,
      1,
      6,
    );
    drawBracket(
      layout.inputX + 11,
      layout.top - 15,
      layout.bottom + 15,
      -1,
      6,
    );
    drawBracket(
      layout.outputX - 11,
      layout.top - 15,
      layout.bottom + 15,
      1,
      6,
    );
    drawBracket(
      layout.outputX + 11,
      layout.top - 15,
      layout.bottom + 15,
      -1,
      6,
    );

    for (let row = 0; row < rows; row += 1) {
      const y = layout.top + row * layout.rowStep;
      const rowHasEntry = activeRows.includes(row);

      for (let column = 0; column < columns; column += 1) {
        const x = layout.matrixLeft + column * layout.columnStep;
        const value = entries.get(`${row}:${column}`);

        if (value === undefined) {
          context.fillStyle = "rgba(32, 33, 36, 0.11)";
          context.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
          continue;
        }

        const reached =
          row === selectedRow &&
          column / Math.max(1, columns - 1) <= Math.min(1, progress * 1.22);
        const size = reached ? 6.5 : 3.7;
        const alpha = reached ? 0.96 : 0.48;

        if (value > 0) {
          context.fillStyle = paletteColor(row, column, alpha);
          context.fillRect(x - size / 2, y - size / 2, size, size);
        } else {
          context.strokeStyle = paletteColor(row, column, alpha);
          context.lineWidth = 1;
          context.strokeRect(x - size / 2, y - size / 2, size, size);
        }
      }

      const inputStrength = 0.25 + hash(row + 101, 3) * 0.55;
      const inputSize = 2.4 + inputStrength * 2.4;
      context.fillStyle =
        row === selectedRow
          ? "rgba(32, 33, 36, 0.88)"
          : "rgba(32, 33, 36, 0.24)";
      context.fillRect(
        layout.inputX - inputSize / 2,
        y - inputSize / 2,
        inputSize,
        inputSize,
      );

      const outputReached =
        rowHasEntry &&
        row === selectedRow &&
        (pointerRow !== null || progress > 0.84);
      const outputSize = outputReached ? 7 : 2.2;
      context.fillStyle = outputReached
        ? "rgba(52, 168, 83, 0.98)"
        : "rgba(32, 33, 36, 0.14)";
      context.fillRect(
        layout.outputX - outputSize / 2,
        y - outputSize / 2,
        outputSize,
        outputSize,
      );
    }

    context.fillStyle = "rgba(95, 99, 104, 0.8)";
    context.font =
      '9px "SFMono-Regular", "Cascadia Code", "Roboto Mono", monospace';
    context.textAlign = "center";
    context.fillText(
      "A",
      (layout.matrixLeft + layout.matrixRight) / 2,
      10,
    );
    context.fillText("x", layout.inputX, 10);
    context.fillText("y", layout.outputX, 10);
  };

  const resize = () => {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    scale = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    rows = width < 390 ? 14 : 18;
    columns = width < 390 ? 18 : 22;

    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    buildMatrix();
    draw(performance.now());
  };

  const tick = (time) => {
    if (time - lastFrame >= 32) {
      lastFrame = time;
      draw(time);
    }

    animationFrame = window.requestAnimationFrame(tick);
  };

  const updatePointerRow = (event) => {
    const bounds = canvas.getBoundingClientRect();
    const layout = getLayout();
    const localY = event.clientY - bounds.top;
    const mappedRow = Math.round((localY - layout.top) / layout.rowStep);

    pointerRow = Math.max(0, Math.min(rows - 1, mappedRow));
    draw(performance.now());
  };

  canvas.addEventListener("pointermove", updatePointerRow, { passive: true });
  canvas.addEventListener("pointerdown", updatePointerRow, { passive: true });
  canvas.addEventListener(
    "pointerleave",
    () => {
      pointerRow = null;
      draw(performance.now());
    },
    { passive: true },
  );

  if ("ResizeObserver" in window) {
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
  } else {
    window.addEventListener("resize", resize, { passive: true });
  }

  document.addEventListener("visibilitychange", () => {
    window.cancelAnimationFrame(animationFrame);
    if (!document.hidden && !reducedMotion) {
      animationFrame = window.requestAnimationFrame(tick);
    }
  });

  resize();

  if (!reducedMotion) animationFrame = window.requestAnimationFrame(tick);
})();
