import { useEffect, useRef } from 'react';

export interface RisoDitherConfig {
  color0: string;
  color1: string;
  color2: string;
  color3: string;
  pixelSize: number;
  speed: number;
  turbulence: number;
  contrast: number;
  flowAngle: number;
  detail: number;
  paperGrain: number;
  coreGlow: number;
  sampleImageUrl?: string;
  paused?: boolean;
}

export type SampleImageStatus = 'idle' | 'loading' | 'ready' | 'error';

interface RisoDitherBackdropProps {
  config: RisoDitherConfig;
  className?: string;
  onImageStatusChange?: (status: SampleImageStatus, message?: string) => void;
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
  if (Number.isNaN(num)) return [0.1, 0.1, 0.1];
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
  uniform float u_dpr;
  uniform float u_time;
  uniform float u_pixelSize;
  uniform float u_turbulence;
  uniform float u_contrast;
  uniform float u_flowAngle;
  uniform float u_detail;
  uniform float u_paperGrain;
  uniform float u_coreGlow;
  uniform float u_hasImage;
  uniform vec2 u_imageRes;
  uniform sampler2D u_image;
  uniform vec3 u_color0;
  uniform vec3 u_color1;
  uniform vec3 u_color2;
  uniform vec3 u_color3;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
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
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  float bayer2(vec2 a) {
    a = floor(a);
    return fract(a.x * 0.5 + a.y * a.y * 0.75);
  }

  float bayer4(vec2 a) {
    return bayer2(mod(a, 2.0)) + bayer2(floor(a * 0.5)) * 0.25;
  }

  float bayer8(vec2 a) {
    return bayer4(mod(a, 4.0)) + bayer2(floor(a * 0.25)) * 0.0625;
  }

  vec3 pickStop(float index) {
    if (index < 0.5) return u_color0;
    if (index < 1.5) return u_color1;
    if (index < 2.5) return u_color2;
    return u_color3;
  }

  void main() {
    float stepPx = max(1.0, u_pixelSize * u_dpr);
    vec2 cell = floor(gl_FragCoord.xy / stepPx);
    vec2 uv = ((cell + 0.5) * stepPx) / max(u_resolution, vec2(1.0));

    float aspect = u_resolution.x / max(1.0, u_resolution.y);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    // Flow angle rotation: 0 deg = horizontal bands, 90 deg = vertical bands
    float rad = radians(u_flowAngle);
    vec2 dir = vec2(cos(rad), sin(rad));
    vec2 perp = vec2(-sin(rad), cos(rad));
    vec2 pRot = vec2(dot(p, dir), dot(p, perp));

    // Stretch along flow direction and drift along dir
    vec2 pField = vec2(pRot.x * 0.72, pRot.y * 1.65);
    vec2 wind = vec2(u_time * 0.16, 0.0);

    float q1 = fbm(pField * 1.15 * u_turbulence - wind);
    float q2 = fbm(pField * 1.55 * u_turbulence - wind * 0.75 + vec2(q1 * 1.4, -q1 * 0.95));
    float ribbon = fbm(pField * 0.95 + vec2(q2 * 1.65, q1 * 1.15) - wind * 0.5);
    float sweep = 0.5 + 0.5 * sin(pRot.y * 2.5 + q2 * 3.8 - u_time * 0.22);

    // Fine secondary turbulence layered on main field
    float fineTurb = (fbm(pRot * 4.4 * max(0.6, u_turbulence) - wind * 1.35 + vec2(q2 * 1.2)) - 0.5) * u_detail * 0.75;

    // Drifting bright hotspot anchoring the composition
    vec2 corePos = vec2(sin(u_time * 0.23) * 0.34, cos(u_time * 0.17) * 0.22);
    float coreDist = length(p - corePos);
    float core = exp(-coreDist * coreDist * 2.3) * u_coreGlow;

    float v;
    if (u_hasImage > 0.5) {
      float imgAspect = u_imageRes.x / max(1.0, u_imageRes.y);
      vec2 imgUv = uv;
      if (aspect > imgAspect) {
        float scale = imgAspect / aspect;
        imgUv.y = (uv.y - 0.5) * scale + 0.5;
      } else {
        float scale = aspect / imgAspect;
        imgUv.x = (uv.x - 0.5) * scale + 0.5;
      }
      vec3 texCol = texture2D(u_image, clamp(imgUv, 0.0, 1.0)).rgb;
      float lum = dot(texCol, vec3(0.2126, 0.7152, 0.0722));
      v = lum + fineTurb * 0.25 + core * 0.45;
    } else {
      v = ribbon * 0.58 + sweep * 0.30 + fineTurb + core - 0.04;
    }

    // Contrast shaping: higher = crisp separation & pure negative space; lower = hazy wash
    v = clamp((v - 0.5) * u_contrast + 0.5, 0.0, 1.0);
    v = smoothstep(0.03, 0.97, v);

    float threshold = bayer8(cell) + (0.5 / 64.0);
    float scaled = v * 3.0;
    float idx = floor(scaled);
    float frac = scaled - idx;
    float pickNext = step(threshold, frac);

    vec3 colA = pickStop(idx);
    vec3 colB = pickStop(min(3.0, idx + 1.0));
    vec3 color = mix(colA, colB, pickNext);

    // Subtle organic risograph paper tooth
    float grain = (hash(floor(gl_FragCoord.xy / max(1.0, u_dpr))) - 0.5) * u_paperGrain;
    color = clamp(color + grain, 0.0, 1.0);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function RisoDitherBackdrop({
  config,
  className = '',
  onImageStatusChange,
}: RisoDitherBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const configRef = useRef(config);
  configRef.current = config;

  const statusCallbackRef = useRef(onImageStatusChange);
  statusCallbackRef.current = onImageStatusChange;

  const glStateRef = useRef<{
    gl: WebGLRenderingContext;
    texture: WebGLTexture;
    hasImage: boolean;
    imageRes: [number, number];
  } | null>(null);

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

    const texture = gl.createTexture();
    if (!texture) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 255])
    );

    glStateRef.current = {
      gl,
      texture,
      hasImage: false,
      imageRes: [1, 1],
    };

    const uniforms = {
      resolution: gl.getUniformLocation(program, 'u_resolution'),
      dpr: gl.getUniformLocation(program, 'u_dpr'),
      time: gl.getUniformLocation(program, 'u_time'),
      pixelSize: gl.getUniformLocation(program, 'u_pixelSize'),
      turbulence: gl.getUniformLocation(program, 'u_turbulence'),
      contrast: gl.getUniformLocation(program, 'u_contrast'),
      flowAngle: gl.getUniformLocation(program, 'u_flowAngle'),
      detail: gl.getUniformLocation(program, 'u_detail'),
      paperGrain: gl.getUniformLocation(program, 'u_paperGrain'),
      coreGlow: gl.getUniformLocation(program, 'u_coreGlow'),
      hasImage: gl.getUniformLocation(program, 'u_hasImage'),
      imageRes: gl.getUniformLocation(program, 'u_imageRes'),
      image: gl.getUniformLocation(program, 'u_image'),
      color0: gl.getUniformLocation(program, 'u_color0'),
      color1: gl.getUniformLocation(program, 'u_color1'),
      color2: gl.getUniformLocation(program, 'u_color2'),
      color3: gl.getUniformLocation(program, 'u_color3'),
    };

    gl.uniform1i(uniforms.image, 0);

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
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
    let simTime = 1.6;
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
        gl.uniform1f(uniforms.dpr, dpr);
        gl.uniform1f(uniforms.time, simTime);
        gl.uniform1f(uniforms.pixelSize, c.pixelSize);
        gl.uniform1f(uniforms.turbulence, c.turbulence);
        gl.uniform1f(uniforms.contrast, c.contrast);
        gl.uniform1f(uniforms.flowAngle, c.flowAngle);
        gl.uniform1f(uniforms.detail, c.detail);
        gl.uniform1f(uniforms.paperGrain, c.paperGrain);
        gl.uniform1f(uniforms.coreGlow, c.coreGlow);

        const state = glStateRef.current;
        gl.uniform1f(uniforms.hasImage, state?.hasImage ? 1.0 : 0.0);
        gl.uniform2f(
          uniforms.imageRes,
          state?.imageRes[0] ?? 1,
          state?.imageRes[1] ?? 1
        );

        const c0 = hexToRgbNorm(c.color0);
        const c1 = hexToRgbNorm(c.color1);
        const c2 = hexToRgbNorm(c.color2);
        const c3 = hexToRgbNorm(c.color3);
        gl.uniform3f(uniforms.color0, c0[0], c0[1], c0[2]);
        gl.uniform3f(uniforms.color1, c1[0], c1[1], c1[2]);
        gl.uniform3f(uniforms.color2, c2[0], c2[1], c2[2]);
        gl.uniform3f(uniforms.color3, c3[0], c3[1], c3[2]);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      glStateRef.current = null;
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  useEffect(() => {
    const state = glStateRef.current;
    if (!state) return;

    const url = (config.sampleImageUrl ?? '').trim();
    if (!url) {
      state.hasImage = false;
      statusCallbackRef.current?.('idle');
      return;
    }

    let cancelled = false;
    statusCallbackRef.current?.('loading');

    const img = new Image();
    if (/^https?:\/\//i.test(url)) {
      img.crossOrigin = 'anonymous';
    }

    img.onload = () => {
      if (cancelled || !glStateRef.current) return;
      const { gl, texture } = glStateRef.current;
      try {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        glStateRef.current.hasImage = true;
        glStateRef.current.imageRes = [
          Math.max(1, img.naturalWidth),
          Math.max(1, img.naturalHeight),
        ];
        statusCallbackRef.current?.('ready');
      } catch {
        glStateRef.current.hasImage = false;
        statusCallbackRef.current?.(
          'error',
          'Image host blocked WebGL texture access (CORS). Try another HTTPS image or upload a local file.'
        );
      }
    };

    img.onerror = () => {
      if (cancelled || !glStateRef.current) return;
      glStateRef.current.hasImage = false;
      statusCallbackRef.current?.(
        'error',
        'Could not load image from this URL. Verify it is a direct HTTPS image with CORS enabled.'
      );
    };

    img.src = url;

    return () => {
      cancelled = true;
    };
  }, [config.sampleImageUrl]);

  return (
    <div
      className={`absolute inset-0 -z-10 pointer-events-none overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(circle at 60% 45%, ${config.color3} 0%, ${config.color2} 35%, ${config.color1} 70%, ${config.color0} 100%)`,
      }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
