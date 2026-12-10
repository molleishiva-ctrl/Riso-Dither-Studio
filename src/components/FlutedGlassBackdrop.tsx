import { useEffect, useRef } from 'react';
import type { SampleImageStatus } from './RisoDitherBackdrop';

export interface FlutedGlassConfig {
  bgColor: string;
  color1: string;
  color2: string;
  accentColor: string;
  flutes: number;
  angle: number;
  refraction: number;
  dispersion: number;
  frost: number;
  highlight: number;
  speed: number;
  sampleImageUrl?: string;
  paused?: boolean;
}

interface FlutedGlassBackdropProps {
  config: FlutedGlassConfig;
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
  if (Number.isNaN(num)) return [0.05, 0.07, 0.14];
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
  uniform float u_flutes;
  uniform float u_angle;
  uniform float u_refraction;
  uniform float u_dispersion;
  uniform float u_frost;
  uniform float u_highlight;
  uniform float u_hasImage;
  uniform vec2 u_imageRes;
  uniform sampler2D u_image;
  uniform vec3 u_bgColor;
  uniform vec3 u_color1;
  uniform vec3 u_color2;
  uniform vec3 u_accent;

  float hash(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  vec3 sampleBackgroundField(vec2 pUv, float aspect) {
    vec2 p = (pUv - 0.5) * vec2(aspect, 1.0);

    vec2 orb1 = vec2(sin(u_time * 0.31) * 0.42, cos(u_time * 0.23) * 0.28);
    vec2 orb2 = vec2(cos(u_time * 0.27 + 1.4) * 0.46, sin(u_time * 0.19 + 0.8) * 0.34);
    vec2 orb3 = vec2(sin(u_time * 0.17 + 2.6) * 0.32, cos(u_time * 0.29 + 2.1) * 0.24);

    float d1 = exp(-dot(p - orb1, p - orb1) * 2.6);
    float d2 = exp(-dot(p - orb2, p - orb2) * 2.2);
    float d3 = exp(-dot(p - orb3, p - orb3) * 3.4);

    float wave = 0.5 + 0.5 * sin(p.x * 1.8 - p.y * 1.3 + u_time * 0.25);

    vec3 col = mix(u_bgColor, u_color1, clamp(d1 * 0.9 + wave * 0.22, 0.0, 1.0));
    col = mix(col, u_color2, clamp(d2 * 0.88, 0.0, 1.0));
    col = mix(col, u_accent, clamp(d3 * 0.85, 0.0, 1.0));
    return col;
  }

  vec3 sampleCoverImage(vec2 pUv, float aspect) {
    float imgAspect = u_imageRes.x / max(1.0, u_imageRes.y);
    vec2 imgUv = pUv;
    if (aspect > imgAspect) {
      float scale = imgAspect / aspect;
      imgUv.y = (pUv.y - 0.5) * scale + 0.5;
    } else {
      float scale = aspect / imgAspect;
      imgUv.x = (pUv.x - 0.5) * scale + 0.5;
    }
    return texture2D(u_image, clamp(imgUv, 0.002, 0.998)).rgb;
  }

  vec3 sampleScene(vec2 pUv, float aspect) {
    if (u_hasImage > 0.5) {
      return sampleCoverImage(pUv, aspect);
    }
    return sampleBackgroundField(pUv, aspect);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / max(u_resolution, vec2(1.0));
    float aspect = u_resolution.x / max(1.0, u_resolution.y);
    vec2 centered = (uv - 0.5) * vec2(aspect, 1.0);

    // Rotate by flute orientation angle (0 deg = vertical ribs)
    float rad = radians(u_angle);
    vec2 axisPerp = vec2(cos(rad), sin(rad));
    vec2 axisAlong = vec2(-sin(rad), cos(rad));

    float coordAcross = dot(centered, axisPerp);
    float coordAlong = dot(centered, axisAlong);

    // Cylindrical rib profile across each flute
    float ribPhase = coordAcross * u_flutes;
    float localX = fract(ribPhase) - 0.5; // -0.5 .. +0.5 across single flute
    float nx = sin(localX * 3.14159265);  // cylindrical surface slope
    float nz = sqrt(max(0.02, 1.0 - nx * nx * 0.85));

    // Gentle optical distortion along flute axis + frost micro-scattering
    float ripple = sin(coordAlong * 3.2 + u_time * 0.45) * 0.004;
    float frostJitter = (hash(floor(gl_FragCoord.xy)) - 0.5) * u_frost * 0.022;

    vec2 refractDir = axisPerp * (nx * u_refraction * 0.042 + ripple) + vec2(frostJitter);
    vec2 dispVec = axisPerp * (nx * u_dispersion * 0.012);

    vec2 uvR = uv - (refractDir + dispVec) / vec2(aspect, 1.0);
    vec2 uvG = uv - refractDir / vec2(aspect, 1.0);
    vec2 uvB = uv - (refractDir - dispVec) / vec2(aspect, 1.0);

    vec3 refracted;
    refracted.r = sampleScene(uvR, aspect).r;
    refracted.g = sampleScene(uvG, aspect).g;
    refracted.b = sampleScene(uvB, aspect).b;

    // Frosted blur softening via multi-tap neighbor average when frost > 0
    if (u_frost > 0.02) {
      float blurSpan = u_frost * 0.014;
      vec3 blurSum = refracted;
      blurSum += sampleScene(uvG + vec2(blurSpan, 0.0), aspect);
      blurSum += sampleScene(uvG - vec2(blurSpan, 0.0), aspect);
      blurSum += sampleScene(uvG + vec2(0.0, blurSpan), aspect);
      blurSum += sampleScene(uvG - vec2(0.0, blurSpan), aspect);
      refracted = mix(refracted, blurSum / 5.0, clamp(u_frost * 0.85, 0.0, 0.85));
    }

    // Specular ridge glint & subtle groove shading on each glass cylinder
    float ridgeGlint = pow(max(0.0, 1.0 - abs(localX) * 2.0), 4.0) * 0.16 * u_highlight;
    float edgeFresnel = pow(1.0 - nz, 2.2) * 0.28 * u_highlight;
    float grooveShadow = smoothstep(0.35, 0.5, abs(localX)) * 0.14;

    vec3 color = refracted * (1.0 - grooveShadow);
    color += vec3(0.95, 0.97, 1.0) * (ridgeGlint + edgeFresnel);
    color += (hash(gl_FragCoord.xy) - 0.5) * (0.012 + u_frost * 0.025);

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;

export function FlutedGlassBackdrop({
  config,
  className = '',
  onImageStatusChange,
}: FlutedGlassBackdropProps) {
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
      time: gl.getUniformLocation(program, 'u_time'),
      flutes: gl.getUniformLocation(program, 'u_flutes'),
      angle: gl.getUniformLocation(program, 'u_angle'),
      refraction: gl.getUniformLocation(program, 'u_refraction'),
      dispersion: gl.getUniformLocation(program, 'u_dispersion'),
      frost: gl.getUniformLocation(program, 'u_frost'),
      highlight: gl.getUniformLocation(program, 'u_highlight'),
      hasImage: gl.getUniformLocation(program, 'u_hasImage'),
      imageRes: gl.getUniformLocation(program, 'u_imageRes'),
      image: gl.getUniformLocation(program, 'u_image'),
      bgColor: gl.getUniformLocation(program, 'u_bgColor'),
      color1: gl.getUniformLocation(program, 'u_color1'),
      color2: gl.getUniformLocation(program, 'u_color2'),
      accent: gl.getUniformLocation(program, 'u_accent'),
    };

    gl.uniform1i(uniforms.image, 0);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
    let simTime = 2.4;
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
        gl.uniform1f(uniforms.flutes, c.flutes);
        gl.uniform1f(uniforms.angle, c.angle);
        gl.uniform1f(uniforms.refraction, c.refraction);
        gl.uniform1f(uniforms.dispersion, c.dispersion);
        gl.uniform1f(uniforms.frost, c.frost);
        gl.uniform1f(uniforms.highlight, c.highlight);

        const state = glStateRef.current;
        gl.uniform1f(uniforms.hasImage, state?.hasImage ? 1.0 : 0.0);
        gl.uniform2f(
          uniforms.imageRes,
          state?.imageRes[0] ?? 1,
          state?.imageRes[1] ?? 1
        );

        const bg = hexToRgbNorm(c.bgColor);
        const c1 = hexToRgbNorm(c.color1);
        const c2 = hexToRgbNorm(c.color2);
        const ac = hexToRgbNorm(c.accentColor);
        gl.uniform3f(uniforms.bgColor, bg[0], bg[1], bg[2]);
        gl.uniform3f(uniforms.color1, c1[0], c1[1], c1[2]);
        gl.uniform3f(uniforms.color2, c2[0], c2[1], c2[2]);
        gl.uniform3f(uniforms.accent, ac[0], ac[1], ac[2]);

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
        background: `radial-gradient(circle at 50% 45%, ${config.accentColor} 0%, ${config.color2} 35%, ${config.color1} 70%, ${config.bgColor} 100%)`,
      }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
