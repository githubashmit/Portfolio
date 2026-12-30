// The scene uses an illustrated environment, CSS depth, and native WebGL particles.
(() => {
  const hero = document.querySelector(".hero");
  const image = document.querySelector(".world-art");
  const status = document.querySelector("#scene-status");
  const toggle = document.querySelector(".motion-toggle");
  const canvas = document.querySelector("#world-particles");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = false;
  let visible = true;
  let frame = 0;
  let gl;
  let draw;
  let sceneTime = 0;
  let previousTime = 0;
  let pointerX = 0;
  let pointerY = 0;

  function ready() {
    status.textContent = "Developer workspace";
  }

  if (image.complete) ready();
  else {
    image.addEventListener("load", ready, { once: true });
    image.addEventListener("error", () => {
      image.hidden = true;
      status.textContent = "Developer workspace";
    }, { once: true });
  }

  function render(time) {
    frame = 0;
    if (previousTime) sceneTime += Math.min(time - previousTime, 50) / 1000;
    previousTime = time;
    if (draw) draw(sceneTime, pointerX, pointerY);
    frame = requestAnimationFrame(render);
  }

  function updateMotion() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    const running = !paused && !preference.matches;
    hero.classList.toggle("scene-still", !running);
    toggle.textContent = running ? "Pause scene" : "Play scene";
    toggle.setAttribute("aria-pressed", String(!running));
    toggle.hidden = preference.matches;
    if (!running) {
      hero.style.removeProperty("--scene-x");
      hero.style.removeProperty("--scene-y");
      document.querySelectorAll("[data-tilt]").forEach(card => {
        card.style.removeProperty("--tilt-x");
        card.style.removeProperty("--tilt-y");
      });
    }
    if (running && visible && !document.hidden && draw) frame = requestAnimationFrame(render);
  }

  toggle.hidden = preference.matches;
  toggle.addEventListener("click", () => {
    paused = !paused;
    updateMotion();
  });
  preference.addEventListener("change", updateMotion);
  document.addEventListener("visibilitychange", updateMotion);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      updateMotion();
    }).observe(hero);
  }

  hero.addEventListener("pointermove", event => {
    if (paused || preference.matches || event.pointerType !== "mouse") return;
    const rect = hero.getBoundingClientRect();
    pointerX = (event.clientX - rect.left) / rect.width - .5;
    pointerY = (event.clientY - rect.top) / rect.height - .5;
    hero.style.setProperty("--scene-x", pointerX * -16 + "px");
    hero.style.setProperty("--scene-y", pointerY * -10 + "px");
  });
  hero.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
    hero.style.removeProperty("--scene-x");
    hero.style.removeProperty("--scene-y");
  });

  document.querySelectorAll(".project-card, .skills-grid .panel").forEach(card => {
    card.dataset.tilt = "";
    card.addEventListener("pointermove", event => {
      if (paused || preference.matches || event.pointerType !== "mouse") return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--tilt-x", ((event.clientY - rect.top) / rect.height - .5) * -5 + "deg");
      card.style.setProperty("--tilt-y", ((event.clientX - rect.left) / rect.width - .5) * 5 + "deg");
    });
    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
    });
  });

  // A small point cloud provides perspective depth with no 3D library download.
  try {
    gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return;

    function shader(type, source) {
      const instance = gl.createShader(type);
      gl.shaderSource(instance, source);
      gl.compileShader(instance);
      if (!gl.getShaderParameter(instance, gl.COMPILE_STATUS)) throw new Error("Scene shader compilation failed");
      return instance;
    }

    const vertex = shader(gl.VERTEX_SHADER, `
      attribute vec3 position;
      uniform float time;
      uniform float aspect;
      uniform vec2 pointer;
      void main() {
        float depth = 1.5 + mod(position.z - time * .045, 3.5);
        vec2 drift = vec2(sin(time * .14 + position.z) * .08, mod(position.y + time * .025 + 2.0, 4.0) - 2.0);
        vec2 xy = vec2(position.x + drift.x, drift.y) - pointer * .12;
        gl_Position = vec4(xy.x / aspect, xy.y, 0.0, depth);
        gl_PointSize = clamp(5.0 / depth, 1.0, 3.0);
      }
    `);
    const fragment = shader(gl.FRAGMENT_SHADER, `
      precision mediump float;
      void main() {
        float fade = 1.0 - smoothstep(.1, .5, length(gl_PointCoord - .5));
        gl_FragColor = vec4(.48, .76, 1.0, fade * .65);
      }
    `);
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Scene linking failed");
    gl.useProgram(program);
    const points = new Float32Array(90 * 3);
    for (let i = 0; i < points.length; i++) points[i] = (Math.random() - .5) * 4;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);
    const timeUniform = gl.getUniformLocation(program, "time");
    const aspectUniform = gl.getUniformLocation(program, "aspect");
    const pointerUniform = gl.getUniformLocation(program, "pointer");
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    function resize() {
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(hero.clientWidth * ratio);
      canvas.height = Math.round(hero.clientHeight * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    draw = (time, x, y) => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(timeUniform, time);
      gl.uniform1f(aspectUniform, canvas.width / canvas.height);
      gl.uniform2f(pointerUniform, x, -y);
      gl.drawArrays(gl.POINTS, 0, points.length / 3);
    };
    resize();
    addEventListener("resize", resize);
    draw(0, 0, 0);
    canvas.addEventListener("webglcontextlost", event => {
      event.preventDefault();
      draw = null;
      updateMotion();
    });
    canvas.addEventListener("webglcontextrestored", () => {
      // Keep the static scene available after a device context reset.
      canvas.hidden = true;
    });
    updateMotion();
  } catch {
    canvas.hidden = true;
  }
})();

// The floating character stays available across sections with an independent pause control.
const companion = document.querySelector(".portfolio-companion");
const companionToggle = companion.querySelector(".companion-toggle");
companionToggle.hidden = false;
companionToggle.addEventListener("click", () => {
  const paused = companion.classList.toggle("is-paused");
  companionToggle.setAttribute("aria-pressed", String(paused));
  companionToggle.setAttribute("aria-label", paused ? "Play character animation" : "Pause character animation");
  companionToggle.textContent = paused ? "Play" : "Pause";
});
