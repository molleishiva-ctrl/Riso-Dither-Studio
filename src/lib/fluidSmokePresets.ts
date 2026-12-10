import type { FluidSmokeConfig } from '../components/FluidSmokeBackdrop';

export interface FluidSmokePreset {
  id: string;
  name: string;
  smokeNote: string;
  config: FluidSmokeConfig;
}

export const FLUID_SMOKE_PRESETS: FluidSmokePreset[] = [
  {
    id: 'abyssal-cobalt',
    name: 'Abyssal Cobalt',
    smokeNote: 'Deep Void · Cobalt Ink · Cyan Mist · Ice Rim',
    config: {
      bgColor: '#070a14',
      smokeColor1: '#1e3a8a',
      smokeColor2: '#06b6d4',
      highlightColor: '#e0f2fe',
      speed: 0.65,
      curl: 1.25,
      density: 1.15,
      softness: 0.78,
      scale: 1.0,
      glow: 0.68,
      paused: false,
    },
  },
  {
    id: 'ember-obsidian',
    name: 'Obsidian & Ember',
    smokeNote: 'Charcoal · Smoked Crimson · Amber · Warm Gold',
    config: {
      bgColor: '#090708',
      smokeColor1: '#7f1d1d',
      smokeColor2: '#ea580c',
      highlightColor: '#fef3c7',
      speed: 0.55,
      curl: 1.35,
      density: 1.1,
      softness: 0.72,
      scale: 1.05,
      glow: 0.75,
      paused: false,
    },
  },
  {
    id: 'velvet-plum',
    name: 'Velvet Plum Mist',
    smokeNote: 'Night Aubergine · Deep Plum · Rose Haze · Pearl',
    config: {
      bgColor: '#0e0714',
      smokeColor1: '#581c87',
      smokeColor2: '#db2777',
      highlightColor: '#fdf2f8',
      speed: 0.6,
      curl: 1.15,
      density: 1.2,
      softness: 0.85,
      scale: 0.95,
      glow: 0.62,
      paused: false,
    },
  },
  {
    id: 'nocturne-emerald',
    name: 'Nocturne Emerald',
    smokeNote: 'Pine Black · Deep Viridian · Seafoam · Mist',
    config: {
      bgColor: '#040d0a',
      smokeColor1: '#065f46',
      smokeColor2: '#10b981',
      highlightColor: '#d1fae5',
      speed: 0.7,
      curl: 1.2,
      density: 1.12,
      softness: 0.8,
      scale: 1.0,
      glow: 0.65,
      paused: false,
    },
  },
  {
    id: 'sumi-monochrome',
    name: 'Sumi Ink Curl',
    smokeNote: 'Sumi Black · Charcoal · Silver Ash · Rice Paper',
    config: {
      bgColor: '#08090a',
      smokeColor1: '#27272a',
      smokeColor2: '#71717a',
      highlightColor: '#f4f4f5',
      speed: 0.5,
      curl: 1.4,
      density: 1.08,
      softness: 0.7,
      scale: 1.1,
      glow: 0.58,
      paused: false,
    },
  },
  {
    id: 'alabaster-espresso',
    name: 'Alabaster & Espresso',
    smokeNote: 'Warm Parchment · Sand · Burnt Umber · Espresso',
    config: {
      bgColor: '#f5f1e8',
      smokeColor1: '#d6c7b2',
      smokeColor2: '#8c6239',
      highlightColor: '#3b2414',
      speed: 0.55,
      curl: 1.1,
      density: 1.18,
      softness: 0.88,
      scale: 0.95,
      glow: 0.5,
      paused: false,
    },
  },
];

export function generateFluidSmokeHtmlSnippet(config: FluidSmokeConfig): string {
  return `<!-- Watermark-free Fluid Smoke — paste inside a section with class="relative isolate" -->
<div
  data-fluid-smoke
  class="absolute inset-0 -z-10 pointer-events-none"
  aria-hidden="true"
></div>

<!-- Self-contained WebGL runtime (no external CDN, no watermark) -->
<script>
(() => {
  const CFG = {
    bgColor: "${config.bgColor}",
    smokeColor1: "${config.smokeColor1}",
    smokeColor2: "${config.smokeColor2}",
    highlightColor: "${config.highlightColor}",
    speed: ${config.speed.toFixed(2)},
    curl: ${config.curl.toFixed(2)},
    density: ${config.density.toFixed(2)},
    softness: ${config.softness.toFixed(2)},
    scale: ${config.scale.toFixed(2)},
    glow: ${config.glow.toFixed(2)}
  };

  const hex2rgb = (h) => {
    const c = h.replace("#", "").padEnd(6, "0");
    const n = parseInt(c, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  };

  const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  const FS = \`precision highp float;
    uniform vec2 u_res;
    uniform float u_t, u_curl, u_den, u_soft, u_scale, u_glow;
    uniform vec3 u_bg, u_s1, u_s2, u_hi;
    float hash(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.23);return fract(p.x*p.y);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
    float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*noise(p);p=r*p*2.02+vec2(11.3,7.1);a*=.5;}return v;}
    void main(){
      vec2 uv=gl_FragCoord.xy/max(u_res,vec2(1.));
      float asp=u_res.x/max(1.,u_res.y);
      vec2 p=(uv-.5)*vec2(asp,1.)*(1.8*u_scale);
      vec2 q=vec2(fbm(p+vec2(u_t*.08,-u_t*.05)),fbm(p+vec2(5.2,1.3)+vec2(-u_t*.06,u_t*.07)));
      vec2 r=vec2(fbm(p+2.1*u_curl*q+vec2(1.7,9.2)+vec2(u_t*.11,u_t*.04)),fbm(p+2.1*u_curl*q+vec2(8.3,2.8)-vec2(u_t*.09,u_t*.06)));
      float f=fbm(p+1.85*u_curl*r+vec2(u_t*.04,-u_t*.03));
      float e0=mix(.28,.05,clamp(u_soft,0.,1.4)/1.4), e1=mix(.82,1.,clamp(u_soft,0.,1.4)/1.4);
      float pl=smoothstep(e0,e1,clamp(pow(f*1.18,1.35/max(.3,u_den)),0.,1.));
      float w=smoothstep(.25,.95,clamp(length(r)*.85,0.,1.));
      float rim=smoothstep(.35,.98,clamp(f*.75+q.x*.45,0.,1.))*u_glow;
      vec3 col=mix(u_bg,u_s1,pl);
      col=mix(col,u_s2,pl*w*.85);
      col=mix(col,u_hi,clamp(rim*pl*.75,0.,1.));
      float vig=1.-smoothstep(.45,1.45,length((uv-.5)*vec2(asp,1.)));
      col=mix(u_bg*.85,col,mix(.55,1.,vig))+(hash(gl_FragCoord.xy)-.5)/255.;
      gl_FragColor=vec4(clamp(col,0.,1.),1.);
    }\`;

  document.querySelectorAll("[data-fluid-smoke]").forEach((el) => {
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

    const U = (n) => gl.getUniformLocation(prog, n);
    const bg = hex2rgb(CFG.bgColor), s1 = hex2rgb(CFG.smokeColor1), s2 = hex2rgb(CFG.smokeColor2), hi = hex2rgb(CFG.highlightColor);
    let visible = true, t = 4.2, last = performance.now();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(el);

    const frame = (now) => {
      const dt = Math.min(.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (visible) {
        const dpr = Math.min(devicePixelRatio || 1, 1.75);
        const w = Math.max(1, Math.floor(el.clientWidth * dpr));
        const h = Math.max(1, Math.floor(el.clientHeight * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
        }
        if (!reduce.matches) t += dt * CFG.speed;
        gl.uniform2f(U("u_res"), w, h);
        gl.uniform1f(U("u_t"), t);
        gl.uniform1f(U("u_curl"), CFG.curl);
        gl.uniform1f(U("u_den"), CFG.density);
        gl.uniform1f(U("u_soft"), CFG.softness);
        gl.uniform1f(U("u_scale"), CFG.scale);
        gl.uniform1f(U("u_glow"), CFG.glow);
        gl.uniform3fv(U("u_bg"), bg);
        gl.uniform3fv(U("u_s1"), s1);
        gl.uniform3fv(U("u_s2"), s2);
        gl.uniform3fv(U("u_hi"), hi);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
})();
</script>`;
}

export function generateFluidSmokeReactSnippet(config: FluidSmokeConfig): string {
  return `// Usage inside any section with className="relative isolate"
<section className="relative isolate min-h-[540px]">
  <FluidSmokeBackdrop
    config={{
      bgColor: "${config.bgColor}",
      smokeColor1: "${config.smokeColor1}",
      smokeColor2: "${config.smokeColor2}",
      highlightColor: "${config.highlightColor}",
      speed: ${config.speed},
      curl: ${config.curl},
      density: ${config.density},
      softness: ${config.softness},
      scale: ${config.scale},
      glow: ${config.glow},
    }}
  />
  {/* Your foreground section content */}
</section>`;
}
