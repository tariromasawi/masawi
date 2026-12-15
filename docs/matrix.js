// Matrix rain: WebGL fragment shader with a glyph atlas, three depth layers,
// trails, bloom-style glow and a pointer ripple. Falls back to a plain gradient
// when WebGL is unavailable.
(() => {
  const canvas = document.getElementById("rain");
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  if (!gl) {
    canvas.style.display = "none";
    return;
  }

  const GLYPHS = "0123456789ABCDEFMWARISOKOΞΩΣΔΨ∆∑⌬◇◈⟁";
  const ATLAS_N = GLYPHS.length;
  const CELL = 22;

  function buildAtlas() {
    const size = 64;
    const c = document.createElement("canvas");
    c.width = size * ATLAS_N;
    c.height = size;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 46px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < ATLAS_N; i++) ctx.fillText(GLYPHS[i], i * size + size / 2, size / 2 + 2);
    return c;
  }

  const VS = `
    attribute vec2 aPos;
    void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

  const FS = `
    precision highp float;
    uniform vec2 uRes;
    uniform float uTime;
    uniform vec2 uMouse;
    uniform float uEpoch;
    uniform sampler2D uAtlas;
    uniform float uAtlasN;
    uniform float uCell;

    float hash(vec2 p) {
      p = fract(p * vec2(443.897, 441.423));
      p += dot(p, p.yx + 19.19);
      return fract((p.x + p.y) * p.x);
    }

    // One depth layer: returns rgb contribution.
    vec3 layer(vec2 px, float scale, float speed, float weight, float seed) {
      float cell = uCell * scale;
      vec2 cellIdx = floor(px / cell);
      vec2 local = fract(px / cell);
      float col = cellIdx.x;
      float colHash = hash(vec2(col, seed));

      float rows = floor(uRes.y / cell) + 1.0;
      float trail = 8.0 + colHash * 18.0;
      float period = rows + trail;
      float head = mod(uTime * speed * (0.6 + colHash * 1.4) + colHash * period * 3.0, period);

      // Row index counted from the top.
      float row = rows - cellIdx.y;
      float d = head - row;
      float intensity = 0.0;
      if (d >= 0.0 && d < trail) {
        intensity = pow(1.0 - d / trail, 2.2);
      }
      // Glyph changes over time with a per-cell mutation rate.
      float mutate = floor(uTime * (2.0 + colHash * 6.0));
      float gi = floor(hash(vec2(col * 7.13 + row, mutate + seed)) * uAtlasN);
      vec2 uv = vec2((gi + local.x) / uAtlasN, local.y);
      float glyph = texture2D(uAtlas, uv).r;

      // Pointer ripple brightens nearby columns.
      vec2 cellCenter = (cellIdx + 0.5) * cell;
      float dm = length(cellCenter - uMouse);
      float ripple = exp(-dm * dm / (180.0 * 180.0)) * 0.6;

      float head1 = step(d, 0.0) * step(-1.0, d);
      vec3 base = mix(vec3(0.24, 0.6, 0.38), vec3(0.0, 0.85, 0.95), uEpoch);
      vec3 hot = mix(vec3(0.91, 0.97, 0.86), vec3(1.0, 0.82, 0.3), uEpoch);
      vec3 col3 = base * intensity + hot * head1 * (0.8 + ripple);
      float bright = (intensity + ripple * 0.3) * glyph;
      return (col3 * glyph + base * bright * 0.15) * weight;
    }

    void main() {
      vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
      vec3 c = vec3(0.0);
      // 7-9-3 matrix: layer speeds follow 3:7:9 and weights follow 3:7:9.
      c += layer(px, 0.7, 0.3, 0.33, 3.0);
      c += layer(px, 1.0, 0.7, 0.67, 7.0);
      c += layer(px, 1.5, 0.9, 1.0, 9.0);
      // Vignette and background wash.
      vec2 uv = gl_FragCoord.xy / uRes;
      float vig = smoothstep(1.2, 0.3, length(uv - 0.5));
      vec3 bg = mix(vec3(0.027, 0.078, 0.047), vec3(0.01, 0.04, 0.06), uEpoch) * vig;
      gl_FragColor = vec4(bg + c, 1.0);
    }`;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (err) {
    console.error("matrix shader failed", err);
    canvas.style.display = "none";
    return;
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, buildAtlas());

  const u = (n) => gl.getUniformLocation(prog, n);
  const uRes = u("uRes"), uTime = u("uTime"), uMouse = u("uMouse"), uEpoch = u("uEpoch"), uAtlasN = u("uAtlasN"), uCell = u("uCell");
  gl.uniform1f(uAtlasN, ATLAS_N);
  gl.uniform1f(uCell, CELL);

  const mouse = [0, 0];
  let epoch = Number(document.getElementById("epoch")?.value ?? 0) / 100;
  document.getElementById("epoch")?.addEventListener("input", (e) => {
    epoch = Number(e.target.value) / 100;
  });
  addEventListener("pointermove", (e) => {
    mouse[0] = e.clientX * devicePixelRatio;
    mouse[1] = (innerHeight - e.clientY) * devicePixelRatio;
  });

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.floor(innerWidth * dpr);
    canvas.height = Math.floor(innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
  }
  resize();
  addEventListener("resize", resize);

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const start = performance.now();
  let current = epoch;
  function frame(now) {
    current += (epoch - current) * 0.05;
    gl.uniform1f(uTime, reduce ? 0 : (now - start) / 1000);
    gl.uniform2f(uMouse, mouse[0], mouse[1]);
    gl.uniform1f(uEpoch, current);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
