import type { RisoDitherConfig } from '../components/RisoDitherBackdrop';

export interface RisoPreset {
  id: string;
  name: string;
  inkNote: string;
  isDarkForeground: boolean;
  config: RisoDitherConfig;
}

export const DEMO_SAMPLE_IMAGE =
  '/src/assets/images/riso_sample_botanical_1796882380479.jpg';

export const RISO_PRESETS: RisoPreset[] = [
  {
    id: 'cobalt-coral',
    name: 'Cobalt & Coral',
    inkNote: 'Deep Navy · Cobalt · Fluorescent Coral · Warm Paper',
    isDarkForeground: false,
    config: {
      color0: '#0b1026',
      color1: '#1d4ed8',
      color2: '#ff5d4d',
      color3: '#fff5e9',
      pixelSize: 4,
      speed: 0.75,
      turbulence: 1.15,
      contrast: 1.15,
      flowAngle: 15,
      detail: 0.35,
      paperGrain: 0.06,
      coreGlow: 0.58,
      sampleImageUrl: '',
      paused: false,
    },
  },
  {
    id: 'cream-vermilion',
    name: 'Editorial Vermilion',
    inkNote: 'Charcoal · Terracotta · Saffron · Soft Cream',
    isDarkForeground: true,
    config: {
      color0: '#271c19',
      color1: '#c84b31',
      color2: '#f29f67',
      color3: '#f7f3eb',
      pixelSize: 4,
      speed: 0.65,
      turbulence: 1.05,
      contrast: 1.2,
      flowAngle: 0,
      detail: 0.28,
      paperGrain: 0.07,
      coreGlow: 0.52,
      sampleImageUrl: '',
      paused: false,
    },
  },
  {
    id: 'obsidian-chartreuse',
    name: 'Obsidian & Acid',
    inkNote: 'Ink Black · Forest · Chartreuse · Mint Chalk',
    isDarkForeground: false,
    config: {
      color0: '#090b0a',
      color1: '#14532d',
      color2: '#a3e635',
      color3: '#ecfccb',
      pixelSize: 5,
      speed: 0.85,
      turbulence: 1.25,
      contrast: 1.3,
      flowAngle: 28,
      detail: 0.42,
      paperGrain: 0.05,
      coreGlow: 0.62,
      sampleImageUrl: '',
      paused: false,
    },
  },
  {
    id: 'indigo-ochre',
    name: 'Indigo & Ochre',
    inkNote: 'Midnight · Indigo · Mustard Ochre · Ivory',
    isDarkForeground: false,
    config: {
      color0: '#101324',
      color1: '#3730a3',
      color2: '#eab308',
      color3: '#fefce8',
      pixelSize: 4,
      speed: 0.7,
      turbulence: 1.1,
      contrast: 1.18,
      flowAngle: 12,
      detail: 0.32,
      paperGrain: 0.06,
      coreGlow: 0.55,
      sampleImageUrl: '',
      paused: false,
    },
  },
  {
    id: 'monochrome-press',
    name: 'Monochrome Press',
    inkNote: 'Carbon · Slate · Warm Grey · Newsprint',
    isDarkForeground: true,
    config: {
      color0: '#111214',
      color1: '#4b5058',
      color2: '#b3b8c0',
      color3: '#f4f2ed',
      pixelSize: 3,
      speed: 0.6,
      turbulence: 1.0,
      contrast: 1.25,
      flowAngle: 0,
      detail: 0.38,
      paperGrain: 0.08,
      coreGlow: 0.48,
      sampleImageUrl: '',
      paused: false,
    },
  },
  {
    id: 'fluorescent-pink-teal',
    name: 'Fluorescent Pink & Teal',
    inkNote: 'Deep Teal · Lagoon · Riso Pink · Soft Blush',
    isDarkForeground: false,
    config: {
      color0: '#042f2e',
      color1: '#0f766e',
      color2: '#ff48b0',
      color3: '#fdf2f8',
      pixelSize: 4,
      speed: 0.75,
      turbulence: 1.2,
      contrast: 1.15,
      flowAngle: 35,
      detail: 0.3,
      paperGrain: 0.06,
      coreGlow: 0.56,
      sampleImageUrl: '',
      paused: false,
    },
  },
  {
    id: 'ultramarine-tangerine',
    name: 'Ultramarine & Tangerine',
    inkNote: 'Abyssal Blue · Ultramarine · Tangerine · Cream',
    isDarkForeground: false,
    config: {
      color0: '#0c1445',
      color1: '#1e40af',
      color2: '#fb923c',
      color3: '#fff7ed',
      pixelSize: 4,
      speed: 0.8,
      turbulence: 1.15,
      contrast: 1.22,
      flowAngle: 90,
      detail: 0.34,
      paperGrain: 0.06,
      coreGlow: 0.6,
      sampleImageUrl: '',
      paused: false,
    },
  },
  {
    id: 'plum-rose',
    name: 'Plum & Dusty Rose',
    inkNote: 'Aubergine · Plum · Dusty Rose · Warm Alabaster',
    isDarkForeground: true,
    config: {
      color0: '#240b24',
      color1: '#701a75',
      color2: '#f472b6',
      color3: '#faf5f7',
      pixelSize: 4,
      speed: 0.65,
      turbulence: 1.05,
      contrast: 1.12,
      flowAngle: 20,
      detail: 0.25,
      paperGrain: 0.07,
      coreGlow: 0.52,
      sampleImageUrl: '',
      paused: false,
    },
  },
];

export interface RisoSpotInk {
  name: string;
  hex: string;
}

export const RISO_SPOT_INKS: RisoSpotInk[] = [
  { name: 'Fluorescent Pink', hex: '#ff48b0' },
  { name: 'Fluorescent Coral', hex: '#ff5d4d' },
  { name: 'Vermilion', hex: '#c84b31' },
  { name: 'Crimson', hex: '#dc2626' },
  { name: 'Tangerine', hex: '#fb923c' },
  { name: 'Sunflower', hex: '#eab308' },
  { name: 'Acid Chartreuse', hex: '#a3e635' },
  { name: 'Emerald Mint', hex: '#34d399' },
  { name: 'Deep Teal', hex: '#0f766e' },
  { name: 'Cobalt Blue', hex: '#1d4ed8' },
  { name: 'Ultramarine', hex: '#1e40af' },
  { name: 'Indigo', hex: '#3730a3' },
  { name: 'Plum', hex: '#701a75' },
  { name: 'Dusty Rose', hex: '#f472b6' },
  { name: 'Midnight Navy', hex: '#0b1026' },
  { name: 'Ink Charcoal', hex: '#111214' },
  { name: 'Warm Paper', hex: '#fff5e9' },
  { name: 'Soft Cream', hex: '#f7f3eb' },
];

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0, 0, 0];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function parseColorCode(input: string): string | null {
  const raw = input.trim().toLowerCase();
  if (!raw) return null;

  const hexMatch = raw.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    const code = hexMatch[1];
    const normalized =
      code.length === 3
        ? code
            .split('')
            .map((ch) => ch + ch)
            .join('')
        : code;
    return `#${normalized}`;
  }

  const rgbMatch = raw.match(
    /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/
  );
  if (rgbMatch) {
    const r = Number(rgbMatch[1]);
    const g = Number(rgbMatch[2]);
    const b = Number(rgbMatch[3]);
    if (r <= 255 && g <= 255 && b <= 255) {
      return rgbToHex(r, g, b);
    }
  }

  return null;
}

export function colorDistance(hexA: string, hexB: string): number {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const rMean = (r1 + r2) / 2;
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(
    (2 + rMean / 256) * dr * dr +
      4 * dg * dg +
      (2 + (255 - rMean) / 256) * db * db
  );
}

export function getPresetMinDistance(preset: RisoPreset, targetHex: string): number {
  const stops = [
    preset.config.color0,
    preset.config.color1,
    preset.config.color2,
    preset.config.color3,
  ];
  return Math.min(...stops.map((stop) => colorDistance(stop, targetHex)));
}

export function buildPaletteFromColor(
  hex: string
): Pick<RisoDitherConfig, 'color0' | 'color1' | 'color2' | 'color3'> {
  const [r, g, b] = hexToRgb(hex);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

  const mix = (target: [number, number, number], t: number) =>
    rgbToHex(
      r + (target[0] - r) * t,
      g + (target[1] - g) * t,
      b + (target[2] - b) * t
    );

  if (luminance < 0.25) {
    return {
      color0: hex,
      color1: mix([255, 255, 255], 0.28),
      color2: mix([255, 235, 210], 0.62),
      color3: mix([252, 250, 245], 0.92),
    };
  }

  if (luminance > 0.78) {
    return {
      color0: mix([15, 18, 30], 0.85),
      color1: mix([25, 32, 55], 0.55),
      color2: mix([30, 30, 40], 0.2),
      color3: hex,
    };
  }

  return {
    color0: mix([12, 14, 24], 0.78),
    color1: mix([18, 22, 36], 0.35),
    color2: hex,
    color3: mix([252, 248, 240], 0.86),
  };
}

export function generateHtmlSnippet(config: RisoDitherConfig): string {
  const rawImage = (config.sampleImageUrl ?? '').trim();
  const exportableImageUrl =
    rawImage && !rawImage.startsWith('blob:') && !rawImage.startsWith('data:')
      ? rawImage
      : '';

  return `<!-- Watermark-free Riso Dither — paste inside a section with class="relative isolate" -->
<div
  data-riso-dither
  class="absolute inset-0 -z-10 pointer-events-none"
  aria-hidden="true"
></div>

<!-- Self-contained WebGL runtime (no external CDN, no watermark) -->
<script>
(() => {
  const CFG = {
    colors: ["${config.color0}", "${config.color1}", "${config.color2}", "${config.color3}"],
    pixelSize: ${config.pixelSize.toFixed(1)},
    speed: ${config.speed.toFixed(2)},
    turbulence: ${config.turbulence.toFixed(2)},
    contrast: ${config.contrast.toFixed(2)},
    flowAngle: ${Math.round(config.flowAngle)},
    detail: ${config.detail.toFixed(2)},
    paperGrain: ${config.paperGrain.toFixed(2)},
    glow: ${config.coreGlow.toFixed(2)},
    sampleImageUrl: ${JSON.stringify(exportableImageUrl)}
  };

  const hex2rgb = (h) => {
    const c = h.replace("#", "").padEnd(6, "0");
    const n = parseInt(c, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  };

  const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  const FS = \`precision highp float;
    uniform vec2 u_res, u_imgRes;
    uniform float u_dpr, u_t, u_px, u_turb, u_con, u_ang, u_det, u_grain, u_glow, u_hasImg;
    uniform sampler2D u_img;
    uniform vec3 u_c0, u_c1, u_c2, u_c3;
    float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
    float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<4;i++){v+=a*noise(p);p=r*p*2.02;a*=.5;}return v;}
    float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
    float b4(vec2 a){return b2(mod(a,2.))+b2(floor(a*.5))*.25;}
    float b8(vec2 a){return b4(mod(a,4.))+b2(floor(a*.25))*.0625;}
    vec3 stopCol(float i){if(i<.5)return u_c0;if(i<1.5)return u_c1;if(i<2.5)return u_c2;return u_c3;}
    void main(){
      float s=max(1.,u_px*u_dpr);
      vec2 cell=floor(gl_FragCoord.xy/s);
      vec2 uv=((cell+.5)*s)/max(u_res,vec2(1.));
      float aspect=u_res.x/max(1.,u_res.y);
      vec2 p=(uv-.5)*vec2(aspect,1.);
      float rad=radians(u_ang);
      vec2 dir=vec2(cos(rad),sin(rad)), perp=vec2(-sin(rad),cos(rad));
      vec2 pRot=vec2(dot(p,dir),dot(p,perp));
      vec2 pF=vec2(pRot.x*.72,pRot.y*1.65), w=vec2(u_t*.16,0.);
      float q1=fbm(pF*1.15*u_turb-w);
      float q2=fbm(pF*1.55*u_turb-w*.75+vec2(q1*1.4,-q1*.95));
      float rib=fbm(pF*.95+vec2(q2*1.65,q1*1.15)-w*.5);
      float swp=.5+.5*sin(pRot.y*2.5+q2*3.8-u_t*.22);
      float fine=(fbm(pRot*4.4*max(.6,u_turb)-w*1.35+vec2(q2*1.2))-.5)*u_det*.75;
      vec2 cp=vec2(sin(u_t*.23)*.34,cos(u_t*.17)*.22);
      float core=exp(-dot(p-cp,p-cp)*2.3)*u_glow;
      float v;
      if(u_hasImg>.5){
        float ia=u_imgRes.x/max(1.,u_imgRes.y); vec2 iuv=uv;
        if(aspect>ia){iuv.y=(uv.y-.5)*(ia/aspect)+.5;}else{iuv.x=(uv.x-.5)*(aspect/ia)+.5;}
        float lum=dot(texture2D(u_img,clamp(iuv,0.,1.)).rgb,vec3(.2126,.7152,.0722));
        v=lum+fine*.25+core*.45;
      }else{
        v=rib*.58+swp*.30+fine+core-.04;
      }
      v=smoothstep(.03,.97,clamp((v-.5)*u_con+.5,0.,1.));
      float sc=v*3., idx=floor(sc);
      vec3 col=mix(stopCol(idx),stopCol(min(3.,idx+1.)),step(b8(cell)+.5/64.,sc-idx));
      col=clamp(col+(hash(floor(gl_FragCoord.xy/max(1.,u_dpr)))-.5)*u_grain,0.,1.);
      gl_FragColor=vec4(col,1.);
    }\`;

  document.querySelectorAll("[data-riso-dither]").forEach((el) => {
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%;";
    el.appendChild(canvas);
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
    if (!gl) return;
    const mk = (t, src) => { const sh = gl.createShader(t); gl.shaderSource(sh, src); gl.compileShader(sh); return sh; };
    const prog = gl.createProgram();
    gl.attachShader(prog, mk(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0,0,0,255]));

    const U = (n) => gl.getUniformLocation(prog, n);
    gl.uniform1i(U("u_img"), 0);
    let hasImg = 0, imgW = 1, imgH = 1;
    if (CFG.sampleImageUrl) {
      const img = new Image();
      if (/^https?:\\/\\//i.test(CFG.sampleImageUrl)) img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          imgW = img.naturalWidth || 1; imgH = img.naturalHeight || 1; hasImg = 1;
        } catch {}
      };
      img.src = CFG.sampleImageUrl;
    }

    const rgb = CFG.colors.map(hex2rgb);
    let visible = true, t = 1.6, last = performance.now();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(el);

    const frame = (now) => {
      const dt = Math.min(.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (visible) {
        const dpr = Math.min(devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.floor(el.clientWidth * dpr));
        const h = Math.max(1, Math.floor(el.clientHeight * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
        }
        if (!reduce.matches) t += dt * CFG.speed;
        gl.uniform2f(U("u_res"), w, h);
        gl.uniform2f(U("u_imgRes"), imgW, imgH);
        gl.uniform1f(U("u_dpr"), dpr);
        gl.uniform1f(U("u_t"), t);
        gl.uniform1f(U("u_px"), CFG.pixelSize);
        gl.uniform1f(U("u_turb"), CFG.turbulence);
        gl.uniform1f(U("u_con"), CFG.contrast);
        gl.uniform1f(U("u_ang"), CFG.flowAngle);
        gl.uniform1f(U("u_det"), CFG.detail);
        gl.uniform1f(U("u_grain"), CFG.paperGrain);
        gl.uniform1f(U("u_glow"), CFG.glow);
        gl.uniform1f(U("u_hasImg"), hasImg);
        gl.uniform3fv(U("u_c0"), rgb[0]);
        gl.uniform3fv(U("u_c1"), rgb[1]);
        gl.uniform3fv(U("u_c2"), rgb[2]);
        gl.uniform3fv(U("u_c3"), rgb[3]);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
})();
</script>`;
}

export function generateReactSnippet(config: RisoDitherConfig): string {
  const rawImage = (config.sampleImageUrl ?? '').trim();
  const imageLine =
    rawImage && !rawImage.startsWith('blob:') && !rawImage.startsWith('data:')
      ? `\n      sampleImageUrl: ${JSON.stringify(rawImage)},`
      : '';

  return `// Usage inside any section with className="relative isolate"
<section className="relative isolate min-h-[540px]">
  <RisoDitherBackdrop
    config={{
      color0: "${config.color0}",
      color1: "${config.color1}",
      color2: "${config.color2}",
      color3: "${config.color3}",
      pixelSize: ${config.pixelSize},
      speed: ${config.speed},
      turbulence: ${config.turbulence},
      contrast: ${config.contrast},
      flowAngle: ${Math.round(config.flowAngle)},
      detail: ${config.detail},
      paperGrain: ${config.paperGrain},
      coreGlow: ${config.coreGlow},${imageLine}
    }}
  />
  {/* Your foreground section content */}
</section>`;
}
