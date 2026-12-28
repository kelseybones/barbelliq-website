// The dot graphics, the try-it set card, the rest timer and the launch form.
// The dot maths is the same as the app's (BarbellIQ/Look/Dots.swift).
(() => {
  const byId = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  // ---- Dots ----
  const STOPS = [[255, 178, 56], [255, 90, 31], [240, 36, 92], [138, 60, 255]];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const wave = (u, k) => Math.sin(u * 5.2 + k) * 0.5 + Math.sin(u * 9.1 - k * 1.7) * 0.25;
  const at = (list, n) => list[((n % list.length) + list.length) % list.length];

  // Colour at a place in the gradient, 0 to 1. Rounded to 48 colours and 8 strengths so dots can be drawn in batches.
  const colours = new Map();
  const heat = (place, strength = 1) => {
    const p = Math.round(Math.max(0, Math.min(0.9999, place)) * 47), a = Math.round(Math.max(0, Math.min(1, strength)) * 8), key = p * 9 + a;
    if (!colours.has(key)) {
      const t = (p / 47) * 2.9999, i = Math.floor(t), f = t - i;
      colours.set(key, `rgba(${STOPS[i].map((v, n) => Math.round(v + (STOPS[i + 1][n] - v) * f))},${a / 8})`);
    }
    return colours.get(key);
  };

  // A canvas sized to its box. Collects dots by colour, then draws each colour in one go.
  const surface = (canvas) => {
    const { width, height } = canvas.getBoundingClientRect(), ratio = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(width * ratio), h = Math.round(height * ratio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const g = canvas.getContext("2d"), batches = new Map();
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.clearRect(0, 0, width, height);
    return {
      width, height,
      dot(x, y, r, colour) {
        let path = batches.get(colour);
        if (!path) batches.set(colour, path = new Path2D());
        path.moveTo(x + r, y);
        path.arc(x, y, r, 0, 6.2832);
      },
      paint() { for (const [colour, path] of batches) { g.fillStyle = colour; g.fill(path); } },
    };
  };

  // `level` is how lit each dot is, `hue` its place in the gradient. Both get 0 to 1 across and down.
  const field = (s, step, level, hue, skip) => {
    for (let j = 0; j * step < s.height; j++) for (let i = 0; i * step < s.width; i++) {
      const x = (i + 0.5) * step, y = (j + 0.5) * step, u = x / s.width, v = y / s.height, l = level(u, v);
      if (l <= (BAYER[(j % 4) * 4 + (i % 4)] + 0.5) / 20 || skip?.(x, y)) continue;
      s.dot(x, y, step * 0.42 * Math.min(1, 0.45 + l * 0.6), heat(hue(u, v), Math.min(1, 0.35 + l * 0.75)));
    }
  };
  const drain = (canvas, left, step) => {
    const s = surface(canvas);
    if (left > 0.002) field(s, step, (u, v) => (v - (1 - left) - wave(u, 1) * 0.035) * 6, (u, v) => ((v - (1 - left)) / left) * 0.95);
    s.paint();
  };

  // Runs `draw` with 0 to 1 over `time` milliseconds. Goes straight to the end when motion isn't wanted.
  const running = new Map();
  const animate = (name, time, draw) => {
    cancelAnimationFrame(running.get(name));
    if (still.matches) return draw(1);
    let start;
    const frame = (now) => {
      start ??= now;
      const p = Math.min(1, (now - start) / time);
      draw(p);
      if (p < 1) running.set(name, requestAnimationFrame(frame));
    };
    running.set(name, requestAnimationFrame(frame));
  };
  const ease = (p) => 1 - (1 - p) ** 3;

  // ---- The barbell. 80 kg is a 20 kg bar with 25 and 5 on each side. 82.5 adds a 1.25. ----
  const bar = byId("bar");
  const PLATES = [{ from: 2, wide: 7, tall: 1 }, { from: 10, wide: 4, tall: 0.58 }, { from: 15, wide: 3, tall: 0.4 }];
  const SLEEVE = 24; // dots from the collar to the end of the bar
  const load = { small: 0, big: still.matches ? 1 : 0, sweep: -1 };

  const drawBar = () => {
    const s = surface(bar), wide = innerWidth >= 1000;
    const step = wide ? Math.max(9, Math.min(s.height / 44, s.width / 112)) : Math.max(4.5, Math.min(9, s.width / 80));
    const inner = wide ? Math.ceil(232 / step) : Math.floor(s.width / step / 2) - SLEEVE - 2;
    const half = Math.floor((s.height * (wide ? 0.41 : 0.45)) / step), midX = s.width / 2, midY = wide ? s.height / 2 - 16 : s.height / 2;
    const taken = new Set();
    const put = (i, j, colour) => {
      for (const side of [i, -1 - i]) {
        taken.add(side * 1000 + j);
        s.dot(midX + (side + 0.5) * step, midY + (j + 0.5) * step, step * 0.45, colour);
      }
    };
    for (let i = 0; i < inner + SLEEVE; i++) for (const j of [-1, 0]) put(i, j, "#f7f3f2");
    for (const j of [-3, -2, 1, 2]) put(inner, j, "#a59da6");
    PLATES.forEach((plate, n) => {
      const on = n === 2 ? load.small : Math.max(0, Math.min(1, load.big * 1.4 - n * 0.4));
      if (on <= 0) return;
      const slide = Math.round((1 - ease(on)) * (s.width / 2 / step - inner)), tall = Math.round(half * plate.tall);
      for (let c = 0; c < plate.wide; c++) for (let j = -tall; j < tall; j++) {
        if ((c === 0 || c === plate.wide - 1) && (j === -tall || j === tall - 1)) continue; // rounded corners
        const i = inner + plate.from + c + slide;
        put(i, j, heat(((half - j) / (half * 2)) * 0.6 + ((plate.from + c) / 18) * 0.3));
      }
    });
    if (load.sweep >= 0 && load.sweep < 1) {
      const p = load.sweep, rise = Math.sin(Math.PI * p) * 1.05;
      const rows = Math.ceil(s.height / 2 / step) + 2, cols = Math.ceil(s.width / 2 / step);
      for (let j = -rows; j < rows; j++) for (let i = -cols; i < cols; i++) {
        if (taken.has(i * 1000 + j)) continue;
        const x = midX + (i + 0.5) * step, y = midY + (j + 0.5) * step, u = x / s.width, v = y / s.height;
        const l = (v - 1 + rise - wave(u, p * 4) * 0.12) * 1.8;
        if (l <= (at(BAYER, ((j + 400) % 4) * 4 + ((i + 400) % 4)) + 0.5) / 20) continue;
        s.dot(x, y, step * 0.42 * Math.min(1, 0.45 + l * 0.6), heat((1 - v) * 0.8 + u * 0.25 + wave(u, p * 5) * 0.1, Math.min(1, 0.35 + l * 0.75)));
      }
    }
    s.paint();
  };
  const sweep = () => { if (!still.matches) animate("sweep", 1600, (p) => { load.sweep = p; drawBar(); }); };
  const addPlate = (on) => {
    const from = load.small;
    animate("plate", 700, (p) => { load.small = from + ((on ? 1 : 0) - from) * p; if (!(load.sweep > 0 && load.sweep < 1)) drawBar(); });
  };

  // ---- Try it: tick every set at 8 reps and the weight goes up. Same rule as Coach.suggest in the app. ----
  const ticks = [...document.querySelectorAll(".tick")], reps = [...document.querySelectorAll("input.box")];
  const nextKg = byId("next-kg"), nextWhy = byId("next-why");
  let goesUp = false;
  const count = ["", "Tick the last set", "Tick the last two sets", "Tick the other three sets", "Tick all four sets"];
  const work = () => {
    const left = ticks.filter((t) => t.getAttribute("aria-pressed") !== "true").length;
    const hit = reps.every((r) => +r.value >= 8), up = !left && hit;
    nextWhy.textContent = left ? count[left] : up ? "8 reps on every set, so up 2.5 kg" : "Goes up when every set reaches 8 reps";
    byId("next-status").textContent = left ? "" : `Next time ${up ? "82.5" : "80"} kg. ${nextWhy.textContent}`;
    if (up === goesUp) return;
    goesUp = up;
    animate("kg", 600, (p) => { const v = up ? 80 + 2.5 * ease(p) : 82.5 - 2.5 * ease(p); nextKg.textContent = p === 1 ? (up ? "82.5" : "80") : v.toFixed(1); });
    addPlate(up);
  };
  for (const tick of ticks) tick.addEventListener("click", () => {
    const on = tick.getAttribute("aria-pressed") !== "true";
    tick.setAttribute("aria-pressed", on);
    work();
    if (on) sweep();
  });
  for (const box of reps) box.addEventListener("input", () => { box.value = box.value.replace(/\D/g, ""); work(); });

  // ---- Rest timer ----
  const restDots = byId("rest-dots"), clock = byId("clock"), start = byId("start"), REST = 120;
  let left = 84, full = REST, ends = 0, ticking;
  const showRest = () => {
    clock.textContent = `${Math.floor(Math.ceil(left) / 60)}:${String(Math.ceil(left) % 60).padStart(2, "0")}`;
    drain(restDots, left / full, innerWidth < 800 ? 8 : 12);
  };
  const stopRest = (say) => { clearInterval(ticking); ticking = 0; start.textContent = left > 0 ? "Start the rest" : "Rest again"; byId("rest-status").textContent = say; };
  const tickRest = () => {
    left = Math.max(0, (ends - performance.now()) / 1000);
    showRest();
    if (!left) stopRest("Rest over. Time for your next set");
  };
  start.addEventListener("click", () => {
    if (ticking) return stopRest(`Paused at ${clock.textContent}`);
    if (left <= 0) left = full = REST;
    ends = performance.now() + left * 1000;
    ticking = setInterval(tickRest, still.matches ? 1000 : 100);
    start.textContent = "Pause";
    byId("rest-status").textContent = "Resting";
    showRest();
  });
  const change = (by) => {
    left = Math.max(0, Math.min(300, left + by));
    full = Math.max(full, left);
    if (ticking) ends += by * 1000;
    showRest();
    byId("rest-status").textContent = `${clock.textContent} left`;
    if (!left && ticking) stopRest("Rest over. Time for your next set");
  };
  byId("less").addEventListener("click", () => change(-15));
  byId("more").addEventListener("click", () => change(15));

  // ---- Weekly bars ----
  const WEEKS = [15200, 16800, 16100, 18400, 17900, 19600, 12400, 20100, 21300, 20800, 22940, 24180];
  let grown = still.matches ? 1 : 0;
  const drawWeeks = () => {
    const s = surface(byId("weeks")), step = s.width < 480 ? 6 : 9, rows = Math.floor(s.height / step), cols = Math.floor(s.width / step), wide = cols / WEEKS.length;
    WEEKS.forEach((value, n) => {
      const mine = ease(Math.max(0, Math.min(1, grown * 1.6 - n * 0.05))), high = Math.round((value / 24180) * rows * mine), last = n === WEEKS.length - 1;
      for (let c = Math.round(n * wide); c < Math.round((n + 1) * wide) - 1; c++) for (let r = 0; r < rows; r++) {
        const on = r < high, up = 1 - r / rows;
        s.dot((c + 0.5) * step, s.height - (r + 0.5) * step, step * (on ? 0.42 : 0.16), on ? heat(last ? up * 0.75 : 0.45 + up * 0.5, last ? 1 : 0.62) : "#39333d");
      }
    });
    s.paint();
  };

  // ---- Bodies. Each letter is a muscle ----
  const BODY = {
    front: [".....hhh.....", ".....hhh.....", ".....hhh.....", "......h......", "..sscccccss..", ".sscccccccss.", ".bbcccccccbb.", ".bb.ccccc.bb.", ".bb.aaaaa.bb.", ".ff.aaaaa.ff.", ".ff.aaaaa.ff.", "ff..aaaaa..ff", "ff.qqq.qqq.ff", "...qqq.qqq...", "...qqq.qqq...", "...qqq.qqq...", "...qqq.qqq...", "....kk.kk....", "...kkk.kkk...", "...kkk.kkk...", "....kk.kk....", "....kk.kk...."],
    back: [".....hhh.....", ".....hhh.....", ".....hhh.....", "......u......", "..ssuuuuuss..", ".ssuuuuuuuss.", ".ttllllllltt.", ".tt.lllll.tt.", ".tt.lllll.tt.", ".ff.wwwww.ff.", ".ff..www..ff.", "ff..ggggg..ff", "ff.ggg.ggg.ff", "...ggg.ggg...", "...mmm.mmm...", "...mmm.mmm...", "...mmm.mmm...", "....kk.kk....", "...kkk.kkk...", "...kkk.kkk...", "....kk.kk....", "....kk.kk...."],
  };
  const NAMES = { Push: "Chest, shoulders and triceps", Pull: "Back, upper back and biceps", Legs: "Quads, hamstrings, glutes and calves" };
  const chips = [...document.querySelectorAll(".chip")];
  let lit = "c s t", bodyRise = 1;
  const drawBodies = () => {
    for (const side of ["front", "back"]) {
      const s = surface(byId(side)), step = Math.min(s.width / 13, s.height / 22), x0 = (s.width - 13 * step) / 2;
      BODY[side].forEach((row, j) => [...row].forEach((c, i) => {
        if (c === ".") return;
        const on = lit.includes(c) && (22 - j) / 22 <= bodyRise * 1.05;
        s.dot(x0 + (i + 0.5) * step, (j + 0.5) * step, step * 0.43, on ? heat(0.1 + (j / 22) * 0.5) : "#4a444e");
      }));
      s.paint();
    }
  };
  for (const chip of chips) chip.addEventListener("click", () => {
    for (const other of chips) other.setAttribute("aria-pressed", other === chip);
    lit = chip.dataset.lit;
    byId("muscles").textContent = NAMES[chip.textContent];
    animate("body", 500, (p) => { bodyRise = p; drawBodies(); });
  });

  // ---- Watch and footer ----
  const drawWatch = () => drain(byId("watch-dots"), 0.5, 8);
  let tide = still.matches ? 1 : 0;
  const drawFooter = () => {
    const s = surface(byId("footer-dots")), base = 1 - ease(tide) * 0.72;
    field(s, innerWidth < 800 ? 8 : 12, (u, v) => (v - base - wave(u, 0.6) * 0.14) * 2, (u, v) => v * 0.7 + u * 0.3 + wave(u, 2) * 0.12 - 0.12);
    s.paint();
  };

  // ---- Drawing, and drawing again when the window changes ----
  const all = () => { drawBar(); showRest(); drawWeeks(); drawBodies(); drawWatch(); drawFooter(); };
  all();
  let waiting;
  addEventListener("resize", () => { cancelAnimationFrame(waiting); waiting = requestAnimationFrame(all); });

  if (!still.matches) {
    document.documentElement.classList.add("js");
    animate("load", 1100, (p) => { load.big = p; drawBar(); });
    const arrive = { weeks: () => animate("weeks", 1200, (p) => { grown = p; drawWeeks(); }), "footer-dots": () => animate("tide", 1400, (p) => { tide = p; drawFooter(); }) };
    const seen = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        seen.unobserve(target);
        target.classList.add("seen");
        arrive[target.id]?.();
      }
    }, { threshold: 0.25 });
    for (const el of [...document.querySelectorAll("[data-reveal]"), byId("weeks"), byId("footer-dots")]) seen.observe(el);
  }

  // ---- Menu on small screens ----
  const menu = byId("menu"), nav = byId("nav");
  const openMenu = (open) => { menu.setAttribute("aria-expanded", open); menu.textContent = open ? "Close" : "Menu"; nav.classList.toggle("open", open); };
  menu.addEventListener("click", () => openMenu(menu.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (event) => { if (event.target.closest("a")) openMenu(false); });
  addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !nav.classList.contains("open")) return;
    openMenu(false);
    menu.focus();
  });

  // ---- Launch list ----
  // This key is meant to be public. All it can do here is add an address: the list can't be read with it.
  const LIST_URL = "https://itlvoyjsnalutvqrsybj.supabase.co/rest/v1/rpc/join_launch_list";
  const LIST_KEY = "sb_publishable_wnveVn0ipc-_zKHO2_bs_A_n9xpjd5o";
  const launch = byId("launch"), email = byId("launch-email"), send = launch.querySelector("button");
  let sending = false;

  const refuse = (text, wrongEmail) => {
    byId("launch-error").textContent = text;
    email.setAttribute("aria-invalid", wrongEmail);
    if (wrongEmail) email.focus();
  };

  launch.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;
    const address = email.value.trim();
    if (!/^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/.test(address)) {
      return refuse(address ? "Check your email address. It should look like you@example.com" : "Enter your email address", true);
    }
    refuse("", false);
    sending = true;
    send.setAttribute("aria-disabled", "true");
    send.textContent = "Sending";
    try {
      const reply = await fetch(LIST_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: LIST_KEY },
        body: JSON.stringify({ email: address }),
        signal: AbortSignal.timeout(15000),
      });
      if (!reply.ok) throw new Error(reply.status);
      launch.hidden = true;
      const done = byId("launch-done");
      done.textContent = `You’re on the list. We’ll email ${address} when BarbellIQ launches.`;
      done.focus();
    } catch {
      refuse("That didn’t work. Check your connection and try again in a few minutes.", false);
    } finally {
      sending = false;
      send.removeAttribute("aria-disabled");
      send.textContent = "Tell me";
    }
  });
})();
