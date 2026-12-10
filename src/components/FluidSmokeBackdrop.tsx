import { useEffect, useRef } from 'react';

export interface FluidSmokeConfig {
  bgColor: string;
  smokeColor1: string;
  smokeColor2: string;
  highlightColor: string;
  speed: number;
  curl: number;
  density: number;
  softness: number;
  scale: number;
  glow: number;
  paused?: boolean;
}

interface FluidSmokeBackdropProps {
  config: FluidSmokeConfig;
  className?: string;
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.05, 0.06, 0.1];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform float u_curl;
  uniform float u_density;
  uniform float u_softness;
  uniform float u_scale;
  uniform float u_glow;
  uniform vec3 u_bgColor;
  uniform vec3 u_smoke1;
  uniform vec3 u_smoke2;
  uniform vec3 u_highlight;

  float hash(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(11.3, 7.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / max(u_resolution, vec2(1.0));
    float aspect = u_resolution.x / max(1.0, u_resolution.y);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * (1.8 * u_scale);

    // Multi-stage domain-warped curl advection for volumetric ink & smoke
    vec2 q = vec2(
      fbm(p + vec2(u_time * 0.08, -u_time * 0.05)),
      fbm(p + vec2(5.2, 1.3) + vec2(-u_time * 0.06, u_time * 0.07))
    );

    vec2 r = vec2(
      fbm(p + 2.1 * u_curl * q + vec2(1.7, 9.2) + vec2(u_time * 0.11, u_time * 0.04)),
      fbm(p + 2.1 * u_curl * q + vec2(8.3, 2.8) - vec2(u_time * 0.09, u_time * 0.06))
    );

    float f = fbm(p + 1.85 * u_curl * r + vec2(u_time * 0.04, -u_time * 0.03));

    // Shape volumetric density and mist softness
    float edgeLow = mix(0.28, 0.05, clamp(u_softness, 0.0, 1.4) / 1.4);
    float edgeHigh = mix(0.82, 1.0, clamp(u_softness, 0.0, 1.4) / 1.4);
    float plume = smoothstep(edgeLow, edgeHigh, clamp(pow(f * 1.18, 1.35 / max(0.3, u_density)), 0.0, 1.0));

    float wisp = smoothstep(0.25, 0.95, clamp(length(r) * 0.85, 0.0, 1.0));
    float curlRim = smoothstep(0.35, 0.98, clamp(f * 0.75 + q.x * 0.45, 0.0, 1.0)) * u_glow;

    vec3 col = mix(u_bgColor, u_smoke1, plume);
    col = mix(col, u_smoke2, plume * wisp * 0.85);
    col = mix(col, u_highlight, clamp(curlRim * plume * 0.75, 0.0, 1.0));

    // Gentle radial framing + micro-dither to prevent 8-bit gradient banding
    float vignette = 1.0 - smoothstep(0.45, 1.45, length((uv - 0.5) * vec2(aspect, 1.0)));
    col = mix(u_bgColor * 0.85, col, mix(0.55, 1.0, vignette));
    col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

export function FluidSmokeBackdrop({ config, className = '' }: FluidSmokeBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const configRef = useRef(config);
  configRef.current = config;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });

    if (!gl) return;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      resolution: gl.getUniformLocation(program, 'u_resolution'),
      time: gl.getUniformLocation(program, 'u_time'),
      curl: gl.getUniformLocation(program, 'u_curl'),
      density: gl.getUniformLocation(program, 'u_density'),
      softness: gl.getUniformLocation(program, 'u_softness'),
      scale: gl.getUniformLocation(program, 'u_scale'),
      glow: gl.getUniformLocation(program, 'u_glow'),
      bgColor: gl.getUniformLocation(program, 'u_bgColor'),
      smoke1: gl.getUniformLocation(program, 'u_smoke1'),
      smoke2: gl.getUniformLocation(program, 'u_smoke2'),
      highlight: gl.getUniformLocation(program, 'u_highlight'),
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width * dpr));
      const height = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    resize();

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(canvas);

    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    intersectionObserver.observe(canvas);

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let simTime = 4.2;
    let lastTimestamp = performance.now();
    let rafId = 0;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      const c = configRef.current;
      if (!c.paused && !reducedMotionQuery.matches && isVisible) {
        simTime += dt * c.speed;
      }

      if (isVisible) {
        resize();
        gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
        gl.uniform1f(uniforms.time, simTime);
        gl.uniform1f(uniforms.curl, c.curl);
        gl.uniform1f(uniforms.density, c.density);
        gl.uniform1f(uniforms.softness, c.softness);
        gl.uniform1f(uniforms.scale, c.scale);
        gl.uniform1f(uniforms.glow, c.glow);

        const bg = hexToRgbNorm(c.bgColor);
        const s1 = hexToRgbNorm(c.smokeColor1);
        const s2 = hexToRgbNorm(c.smokeColor2);
        const hi = hexToRgbNorm(c.highlightColor);
        gl.uniform3f(uniforms.bgColor, bg[0], bg[1], bg[2]);
        gl.uniform3f(uniforms.smoke1, s1[0], s1[1], s1[2]);
        gl.uniform3f(uniforms.smoke2, s2[0], s2[1], s2[2]);
        gl.uniform3f(uniforms.highlight, hi[0], hi[1], hi[2]);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      className={`absolute inset-0 -z-10 pointer-events-none overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(circle at 55% 45%, ${config.smokeColor2} 0%, ${config.smokeColor1} 45%, ${config.bgColor} 100%)`,
      }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
