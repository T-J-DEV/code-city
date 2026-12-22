export function mount(cv, fx, tip, pick, manual) {
  let sky = "Sunset",
    items = [],
    stats = {},
    records = [],
    hits = [],
    range = { value: 0 },
    raf = 0;
  const ctx = cv.getContext("2d"),
    projects = () => records;
  const colors = {
    Feature: "#59ffcf",
    Fix: "#ff668c",
    Tests: "#ffc563",
    Docs: "#67caff",
    Other: "#b893ff",
  };
  function color(m) {
    return colors[
      /^(feat|enable|port)/i.test(m)
        ? "Feature"
        : /^(fix|prevent)/i.test(m)
          ? "Fix"
          : /^test/i.test(m)
            ? "Tests"
            : /^(docs|readme)/i.test(m)
              ? "Docs"
              : "Other"
    ];
  }
  const f = fx.getContext("2d"),
    motion = matchMedia("(prefers-reduced-motion:reduce)");
  let yaw = 0.55,
    zoom = 1,
    tilt = 0.39,
    scene,
    drag,
    fly = false,
    frame = 0,
    birth = 0,
    build = -1,
    burst = 0,
    still = motion.matches;
  const { sin, cos, PI, min, max, abs } = Math;
  function draw(growth = 1) {
    const w = cv.clientWidth,
      h = cv.clientHeight,
      D = min(devicePixelRatio, 2);
    if (!w || !h) return;
    for (let c of [cv, fx]) {
      if (c.width !== Math.round(w * D) || c.height !== Math.round(h * D)) {
        c.width = Math.round(w * D);
        c.height = Math.round(h * D);
      }
    }
    ctx.setTransform(D, 0, 0, D, 0, 0);
    f.setTransform(D, 0, 0, D, 0, 0);
    hits = [];
    let seed = 182;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    function grad(y, z, ...colors) {
      let g = ctx.createLinearGradient(0, y, 0, z);
      colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
      return g;
    }
    function rect(x, y, a, b, c) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, a, b);
    }
    function line(p, q, c, l = 1) {
      ctx.beginPath();
      ctx.moveTo(...p);
      ctx.lineTo(...q);
      ctx.strokeStyle = c;
      ctx.lineWidth = l;
      ctx.stroke();
    }
    function glow(x, y, r, c) {
      let g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, c);
      g.addColorStop(1, c.slice(0, 7) + "00");
      rect(x - r, y - r, r * 2, r * 2, g);
    }
    const night = sky === "Midnight",
      dawn = sky === "Dawn",
      horizon = h * 0.47;
    const light = night ? "#79efff" : dawn ? "#ffdfce" : "#ff853f";
    rect(
      0,
      0,
      w,
      h,
      grad(
        0,
        horizon,
        ...(night
          ? ["#01051b", "#0c1952", "#36349d", "#23bbce"]
          : dawn
            ? ["#061936", "#145585", "#6fc4cc", "#ffc8ae"]
            : ["#04091f", "#252765", "#952f82", "#ff5360", "#ffb554"]),
      ),
    );
    glow(w * 0.73, h * 0.34, h * 0.45, light + "75");
    for (let i = 0; i < 420; i++)
      rect(rand() * w, rand() * h * 0.32, rand() * 1.4, 1, "#e4faff85");
    let sunX = w * 0.79,
      sunY = h * 0.31;
    glow(sunX, sunY, h * 0.19, light + "aa");
    ctx.fillStyle = grad(
      sunY - h * 0.083,
      sunY + h * 0.083,
      "#ffffed",
      night ? "#8becff" : dawn ? "#ffcebb" : "#ff943c",
    );
    ctx.beginPath();
    ctx.arc(sunX, sunY, min(w * 0.118, h * 0.107), 0, 2 * PI);
    ctx.fill();
    for (let i = 0; i < 120; i++) {
      let x = rand() * w,
        y = h * (0.18 + rand() * 0.24);
      rect(x, y, rand() * w * 0.14, rand() * 1.6, "#ffadac22");
    }
    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath();
      ctx.moveTo(0, horizon);
      for (let x = 0; x <= w + 3; x += 3) {
        const u = x / w;
        const ridge =
          0.059 * abs(sin(9 * u + layer)) +
          0.019 * sin(39 * u + layer) +
          0.012 * sin(86 * u + layer) +
          rand() * 0.008;
        ctx.lineTo(
          x,
          horizon -
            h *
              (0.117 + ridge - layer * 0.03) *
              (0.55 + 0.45 * abs(cos(6 * u))),
        );
      }
      ctx.lineTo(w, horizon);
      ctx.fillStyle = ["#21185244", "#20184f66", "#11154088"][layer];
      ctx.fill();
    }
    for (let i = 0; i < 42; i++) {
      let x = rand() * w,
        y = horizon - rand() ** 2 * h * 0.16;
      line([x, horizon], [x, y], "#532e66", 2);
      line([x, y], [x, y - 10], "#ef8eb8", 0.6);
    }
    for (let j = 0; j < 3; j++) {
      let x = -30;
      while (x < w) {
        let a = rand() * 18 + 3,
          b = h * (0.03 + rand() ** 3 * 0.135) * (1 - j * 0.18);
        rect(
          x,
          horizon - b,
          a,
          b + 1,
          ["#64356588", "#352955dd", "#151938"][j],
        );
        for (let k = 0; k < 24; k++)
          rect(
            x + Math.floor((rand() * a) / 3) * 3,
            horizon - Math.floor((rand() * b) / 4) * 4,
            1.5,
            1,
            rand() > 0.5 ? "#ffbd89aa" : "#74e5ffa0",
          );
        x += a * 0.9;
      }
    }
    rect(
      0,
      horizon,
      w,
      h,
      grad(
        horizon,
        h,
        night ? "#12477d" : dawn ? "#396486" : "#622d68",
        "#102245",
        "#050b22",
      ),
    );
    for (let i = 0; i < 2900; i++) {
      let x = rand() * w,
        y = horizon + rand() * h * 0.54;
      rect(
        x,
        y,
        rand() * 14,
        0.7,
        abs(x - sunX) < rand() * 50 ? "#ff965c65" : "#918de526",
      );
    }
    for (let i = 0; i < 65; i++) {
      let x = rand() * w,
        y = horizon + rand() * h * 0.18;
      let c = rand() > 0.5 ? "#ff6ca6" : "#50d9ff";
      glow(x, horizon, 8, c + "55");
      for (let k = 0; k < 24; k++)
        rect(
          x + rand() * 9 - 6,
          horizon + (y - horizon) * rand(),
          rand() * 7,
          0.9,
          c + "54",
        );
    }
    for (let i = 0; i < 900; i++) {
      const d = rand() ** 2,
        x = sunX + (rand() - 0.5) * (1 + d) * min(w * 0.2, h * 0.24) * rand();
      ctx.globalAlpha = (1 - d) * rand() * 0.65;
      rect(x, horizon + d * h * 0.43, rand() * 18, 1, light);
    }
    ctx.globalAlpha = 1;
    for (const side of [-1, 1]) {
      const anchor = side === 1 ? w : 0,
        span = w * 0.32,
        deck = h * 0.524;
      const bridge = (u) => [anchor - side * span * u, deck + u * h * 0.029];
      line(bridge(0), bridge(1), "#080f29", 6);
      line(bridge(0), bridge(1), light, 1);
      for (let j = 0; j <= 60; j++) {
        const u = j / 60,
          [x, y] = bridge(u),
          top = y - h * (0.014 + 0.104 * (1 - abs(u - 0.4) * 1.65) ** 3);
        line([x, y], [x, top], "#0b1535", j === 24 ? 6 : 0.85);
        rect(x, top, 2, 1.6, "#fff0c6");
        if (j === 24) {
          rect(x - 3, top - 9, 6, y - top + 23, "#111634");
          glow(x, top - 9, 8, "#ff416aaa");
          rect(x - 1, top - 10, 2, 2, "#fff");
        }
      }
    }
    const end = items.length ? +range.value : 0,
      start = max(0, end - 64),
      blocks = items.slice(start, end).map((row, k) => ({
        row,
        index: start + k,
        n: (stats[row[1]] || [0, 0]).reduce((a, b) => a + b, 0),
      }));
    const groups = new Map();
    for (let b of blocks) {
      if (!groups.has(b.row[0])) groups.set(b.row[0], []);
      groups.get(b.row[0]).push(b);
    }
    let side = Math.ceil(Math.sqrt(groups.size || 1)),
      size = max(
        3,
        ...[...groups.values()].map((g) => Math.ceil(Math.sqrt(g.length))),
      ),
      extent = (size + 1) * side - 1;
    const scale =
        min(w / (extent * 1.54 + 1), h / (extent * 0.58 + 4.25)) *
        (w > 850 ? 1.08 : 1) *
        zoom,
      cy = h * (w > 850 ? 0.67 : 0.61),
      rot = cos(yaw),
      s = sin(yaw),
      alt = Math.sqrt(1 - tilt * tilt),
      depth = (x, y) => x * s + y * rot;
    function P(x, y, z = 0) {
      return [
        w / 2 + scale * (x * rot - y * s),
        cy + scale * (depth(x, y) * tilt - z * alt),
      ];
    }
    function poly(points, c, edge, l = 0.6) {
      let path = new Path2D();
      for (let p of points) path.lineTo(...p);
      path.closePath();
      ctx.fillStyle = c;
      ctx.fill(path);
      if (edge) {
        ctx.strokeStyle = edge;
        ctx.lineWidth = l;
        ctx.stroke(path);
      }
      return path;
    }
    function tile(x, y, z, r, c, edge) {
      return poly(
        [
          P(x - r, y - r, z),
          P(x + r, y - r, z),
          P(x + r, y + r, z),
          P(x - r, y + r, z),
        ],
        c,
        edge,
      );
    }
    let paths = [],
      marker = null,
      beacons = [],
      locations = [],
      districts = [],
      di = 0;
    for (let [name, group] of groups) {
      let cx = ((di % side) - (side - 1) / 2) * (size + 1),
        cyy =
          (Math.floor(di / side) - (Math.ceil(groups.size / side) - 1) / 2) *
          (size + 1);
      di++;
      let R = size / 2 + 0.18;
      districts.push([cx, cyy, R, name]);
      let coords = [];
      for (let i = 0; i < size * size; i++) {
        let x = (i % size) - (size - 1) / 2,
          y = Math.floor(i / size) - (size - 1) / 2;
        coords.push([x, y]);
      }
      coords.sort(([x, y], [u, v]) => x * x + y * y - u * u - v * v);
      group
        .sort((a, b) => b.n - a.n)
        .forEach((b, i) => {
          b.x = coords[i][0] + cx;
          b.y = coords[i][1] + cyy;
        });
      for (let j = 0; j < 2; j++)
        for (let k of [-1, 1]) {
          let a = P(cx - R * k, cyy + R * k, -0.22),
            b = P(cx + R * k, cyy + R * k, -0.22);
          if (j) {
            a = P(cx + R * k, cyy - R * k, -0.22);
            b = P(cx + R * k, cyy + R * k, -0.22);
          }
          line(a, b, "#050919", scale * 0.22);
          line(a, b, "#3ab7f8", 1.5);
        }
      tile(cx, cyy, 0, R, "#111b35", "#8ce5ff");
      for (let j = 0; j <= size; j++) {
        let n = j - size / 2;
        for (let pair of [
          [P(cx + n, cyy - R), P(cx + n, cyy + R)],
          [P(cx - R, cyy + n), P(cx + R, cyy + n)],
        ]) {
          line(...pair, "#050d1c", scale * 0.145);
          line(...pair, "#779dd99c", 0.8);
          if (j === 0 || j === size) paths.push(pair);
        }
      }
      for (let [x, y] of coords) {
        tile(cx + x, cyy + y, 0.015, 0.415, "#293553", "#46547a");
        tile(cx + x, cyy + y, 0.02, 0.36, "#101c32");
      }
    }
    if (districts.length === 1) {
      const R = districts[0][2];
      for (let k of [-1, 1]) {
        let a = P(R * k, 0),
          b = P((R + 16) * k, 0);
        if (abs(a[0] - b[0]) < scale * 4) continue;
        let at = (t, z = 0) => [
          a[0] + ((b[0] - a[0]) * t) / 16,
          a[1] + ((b[1] - a[1]) * t) / 16 - z * scale,
        ];
        line(a, b, "#060b20", scale * 0.19);
        line(a, b, "#62c7ff", 1);
        paths.push([a, b]);
        for (let n = 1; n < 13; n += 2) {
          line(at(n, -0.65), at(n), "#09102a", scale * 0.09);
          line(at(n), at(n, 0.13), "#ffc695", 1);
          glow(...at(n, 0.13), 6, "#ffae54aa");
        }
        for (let n of [1.6, 4.2]) {
          line(at(n, -0.12), at(n, 1.14), "#07132b", scale * 0.106);
          line(at(n), at(n, 1.13), "#729dc2", 1.4);
          glow(...at(n, 1.14), 5, "#ff3366");
          line(at(n, 1.14), at(n === 1.6 ? 0 : 6.1, 0.06), "#a7bffc", 0.84);
        }
        for (let i = 0; i < 32; i++) {
          let t = i / 32,
            u = 1.6 + t * 2.6,
            height = 0.33 + 3.08 * (t - 0.5) ** 2;
          line(
            at(u, height),
            at(u + 0.08125, 0.33 + 3.08 * (t + 1 / 32 - 0.5) ** 2),
            "#adfaff",
            1,
          );
          line(at(u), at(u, height), "#92a9ef88", 0.65);
        }
      }
    }
    blocks.sort((a, b) => depth(a.x, a.y) - depth(b.x, b.y));
    for (let b of blocks) {
      let { x, y, row, index, n } = b;
      seed = parseInt(row[1].slice(0, 7), 16) || 1;
      let c = color(row[3]),
        level = 0.35 + min(4.25, Math.log10(1 + n) * 0.98),
        kind = seed % 4,
        r = 0.29 + rand() * 0.084,
        hi = index === end - 1;
      if (index === build) level *= growth;
      let [bx, by] = P(x, y);
      glow(bx, by, scale * 0.72, c + "66");
      tile(x, y, 0.04, 0.408, "#101129", c);
      function tower(base, top, radius, tier) {
        let corners = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([a, b]) => [x + radius * a, y + radius * b]);
        let roof = corners.map(([a, b]) => P(a, b, top));
        for (let i = 0; i < 4; i++) {
          let j = (i + 1) % 4,
            A = roof[i],
            B = roof[j];
          if (A[0] < B[0]) continue;
          let L = B[0],
            T = B[1],
            W = A[0] - L,
            S = A[1] - T,
            H = (top - base) * alt * scale;
          let path = poly(
            [A, B, P(...corners[j], base), P(...corners[i], base)],
            grad(T, T + H, i % 2 ? "#172445" : "#263455", "#050d20", "#101631"),
            "#6281ac99",
          );
          hits.push([path, index]);
          ctx.save();
          ctx.transform(W, S, 0, H, L, T);
          let floors = max(2, Math.floor((top - base) * 12)),
            cols = kind === 1 ? 10 : 6;
          for (let k = 0; k < floors; k++) {
            let lit = rand();
            for (let m = 0; m < cols; m++) {
              let bright = rand();
              if (bright < 0.22) continue;
              let tint =
                bright > 0.88 ? "#ffe2ad" : bright > 0.75 ? "#dbfaff" : c;
              rect(
                (m + 0.14) / cols,
                (k + 0.18) / floors,
                0.74 / cols,
                (kind === 2 ? 0.36 : 0.56) / floors,
                tint + (lit < 0.2 ? "26" : bright > 0.7 ? "dd" : "69"),
              );
            }
          }
          if (!tier) {
            for (let q = 1; q < 5; q++) {
              rect(0.01, q / 5, 0.98, 0.016, "#040d20");
              rect(0.01, q / 5 + 0.016, 0.98, 0.004, c + "bb");
            }
            rect(0.91, 0, 0.045, 1, "#041426");
          }
          if (kind === 1 || tier)
            for (let j = 0; j < 4; j++) rect(j / 4, 0, 0.033, 1, "#070e24a8");
          if (kind === 2)
            for (let j = 0; j < 4; j++) rect(0, j / 4, 1, 0.018, c);
          rect(0.02, 0, 0.024, 1, c);
          ctx.restore();
          line(A, B, c, 1.4);
        }
        hits.push([poly(roof, "#1c2942", hi ? "#ffffff" : c, 1.2), index]);
        tile(x, y, top, radius * 0.7, "#0b1429", c + "99");
      }
      let step = kind === 0 || kind === 3;
      tower(0.03, level * (step ? 0.76 : 1), r, 0);
      if (step) tower(level * 0.76, level, r * 0.72, 1);
      tower(level, level + 0.095, r * 0.42, 1);
      let [px, py] = P(x, y, level + 0.1);
      glow(px, py, scale * 0.67, c + "88");
      if (kind === 3 || level > 2.7) {
        let peak = P(x, y, level + 0.45);
        line([px, py], peak, "#99dfff", 1.2);
        beacons.push(peak);
        py = peak[1];
      }
      if (hi) marker = [px, py, c];
      locations.push([px, py, index]);
    }
    for (let [a, b] of paths)
      if ((a[1] + b[1]) / 2 > cy) {
        line(a, b, "#09142b", scale * 0.12);
        line(a, b, "#60cbf4", 1);
        for (let k = 0; k < 24; k++) {
          let t = k / 24,
            x = a[0] + (b[0] - a[0]) * t,
            y = a[1] + (b[1] - a[1]) * t;
          rect(x, y - 3, 1.3, 3, "#ffcba1");
          for (let j = 0; j < 12; j++)
            rect(
              x + rand() * 6 - 3,
              y + scale * 0.32 + rand() * scale * 1.6,
              rand() * 6,
              1,
              j % 3 ? "#4abaffe0" : "#ff816196",
            );
        }
      }
    if (marker) {
      let [x, y, c] = marker;
      y = max(40, y);
      glow(x, y, 26, c + "a0");
      line([x, y], [x, y - 18], "#fff");
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      rect(x - 32, y - 36, 64, 18, "#061023");
      ctx.fillStyle = c;
      ctx.fillText(`No. ${end}`, x, y - 23);
    }
    scene = { paths, beacons, locations, marker, w, h, cy };
    if (still) animate(0);
  }
  function animate(t) {
    let { paths, beacons, locations, marker, w, h, cy } = scene;
    f.clearRect(0, 0, w, h);
    function dot(x, y, c, r) {
      f.shadowColor = c;
      f.shadowBlur = 7;
      f.fillStyle = c;
      f.beginPath();
      f.arc(x, y, r, 0, 2 * PI);
      f.fill();
    }
    for (let [a, b] of paths)
      if ((a[1] + b[1]) / 2 > cy)
        for (let j = 0; j < 14; j++) {
          let k = (j * 0.223 + t * (j % 2 ? 0.00008 : 0.00012)) % 1;
          if (j % 2) k = 1 - k;
          dot(
            a[0] + (b[0] - a[0]) * k,
            a[1] + (b[1] - a[1]) * k + (j % 2 ? -1 : 2),
            j % 2 ? "#fffaba" : "#ff4e65",
            1.55,
          );
        }
    for (let [x, y] of beacons)
      dot(x, y, "#ff3565", 1.6 + sin(t * 0.004) * 0.5);
    const ps = projects(),
      pr = ps.flatMap(([, e]) => e.issues.filter((x) => x.pull_request)).length;
    for (let j = 0; j < min(pr, 6); j++) {
      let a = t * 0.0003 + j * 2.7,
        x = w * (0.5 + 0.38 * sin(a)),
        y = h * (0.21 + 0.065 * cos(2 * a + j));
      dot(x - 6, y, "#5bfaff", 1.6);
      dot(x + 6, y, "#fb75ac", 1.6);
      f.fillStyle = "#c6e9ff";
      f.fillRect(x - 4, y - 2, 8, 4);
    }
    f.shadowBlur = 0;
    let recent = (scene.recent ??= items
      .slice(0, +range.value)
      .filter(
        (i) =>
          Date.parse(items[+range.value - 1][2]) - Date.parse(i[2]) < 86400000,
      ).length);
    if (recent > 5) {
      f.strokeStyle = "#bbdcff44";
      f.beginPath();
      for (let j = 0; j < min(170, recent * 8); j++) {
        let x = (j * 337 + t * 0.045) % w,
          y = (j * 193 + t * 0.39) % h;
        f.moveTo(x, y);
        f.lineTo(x + 1.5, y + 8);
      }
      f.stroke();
    }
    if (burst && t - burst < 2100) {
      let u = (t - burst) / 2100;
      for (let j = 0; j < 90; j++) {
        let a = j * 2.4,
          r = 90 * u * (0.5 + (j % 7) / 7);
        dot(
          w * (0.25 + 0.25 * (j % 3)) + cos(a) * r,
          h * 0.24 + sin(a) * r + u * u * 65,
          ["#54ffe3", "#ff9966", "#cb84ff"][j % 3],
          2 * (1 - u),
        );
      }
    }
  }
  function loop(t) {
    raf = requestAnimationFrame(loop);
    if (!scene || still || document.hidden || t - frame < 32) return;
    frame = t;
    if (fly) {
      yaw += 0.008;
      tilt = 0.42 + 0.17 * sin(t * 0.0004);
      draw();
    } else if (birth) {
      let r = min(1, (t - birth) / 380);
      draw(0.12 + 0.88 * (1 - (1 - r) ** 3));
      if (r >= 1) birth = 0;
    }
    animate(t);
  }
  function hit(e) {
    let b = cv.getBoundingClientRect(),
      d = cv.width / b.width;
    return (
      hits.findLast(([path]) =>
        ctx.isPointInPath(
          path,
          (e.clientX - b.left) * d,
          (e.clientY - b.top) * d,
        ),
      )?.[1] ?? -1
    );
  }
  function auto() {
    fly = false;
    manual();
  }
  cv.onpointerdown = (e) => {
    auto(false);
    cv.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, yaw, tilt];
    tip.hidden = true;
  };
  cv.onpointermove = (e) => {
    if (drag) {
      yaw = drag[2] + (e.clientX - drag[0]) * 0.008;
      tilt = max(0.22, min(0.76, drag[3] + (e.clientY - drag[1]) * 0.003));
      draw();
      return;
    }
    let i = hit(e);
    tip.hidden = i < 0;
    cv.style.cursor = i < 0 ? "grab" : "pointer";
    if (i >= 0) {
      tip.textContent = items[i][0] + " · " + items[i][3];
      tip.style.left =
        max(4, min(cv.clientWidth - tip.offsetWidth - 5, e.offsetX + 12)) +
        "px";
      tip.style.top = max(8, e.offsetY - tip.offsetHeight - 18) + "px";
    }
  };
  cv.onpointerup = (e) => {
    if (drag && Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 5) {
      let i = hit(e);
      if (i >= 0) {
        pick(i + 1);
      }
    }
    drag = null;
  };
  cv.onpointercancel = () => (drag = null);
  cv.onpointerleave = () => (tip.hidden = true);

  const resize = new ResizeObserver(() => draw());
  resize.observe(cv);
  raf = requestAnimationFrame(loop);
  return {
    update(rows, changes, repos, n, grow, flight, paused, release, lighting) {
      sky = lighting;
      items = rows;
      stats = changes;
      records = repos;
      range.value = n;
      build = n - 1;
      fly = flight;
      still = paused;
      birth = grow && !still ? performance.now() : 0;
      if (release && !still) burst = performance.now();
      tip.hidden = true;
      draw(birth ? 0.12 : 1);
    },
    zoomBy(k) {
      if (!k) {
        yaw = 0.55;
        zoom = 1;
        tilt = 0.39;
      } else zoom = max(0.6, min(2.3, zoom * k));
      draw();
    },
    destroy() {
      cancelAnimationFrame(raf);
      resize.disconnect();
      cv.onpointerdown =
        cv.onpointermove =
        cv.onpointerup =
        cv.onpointercancel =
        cv.onpointerleave =
          null;
    },
  };
}
