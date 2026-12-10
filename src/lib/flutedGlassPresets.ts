import type { FlutedGlassConfig } from '../components/FlutedGlassBackdrop';

export interface FlutedGlassPreset {
  id: string;
  name: string;
  glassNote: string;
  config: FlutedGlassConfig;
}

export const FLUTED_GLASS_PRESETS: FlutedGlassPreset[] = [
  {
    id: 'prism-cobalt',
    name: 'Prism Cobalt',
    glassNote: 'Deep Sapphire · Electric Blue · Cyan · Ice Glint',
    config: {
      bgColor: '#070b18',
      color1: '#1d4ed8',
      color2: '#06b6d4',
      accentColor: '#e0f2fe',
      flutes: 28,
      angle: 0,
      refraction: 1.05,
      dispersion: 0.55,
      frost: 0.16,
      highlight: 0.72,
      speed: 0.65,
      sampleImageUrl: '',
      paused: false,
    },
  },
  {
    id: 'amber-atelier',
    name: 'Amber Atelier',
    glassNote: 'Obsidian · Burnt Sienna · Amber Gold · Warm Ivory',
    config: {
      bgColor: '#120b09',
      color1: '#9a3412',
      color2: '#f59e0b',
      accentColor: '#fef3c7',
      flutes: 24,
      angle: 12,
      refraction: 1.15,
      dispersion: 0.48,
      frost: 0.22,
      highlight: 0.68,
      speed: 0.55,
      sampleImageUrl: '',
      paused: false,
    },
  },
  {
    id: 'emerald-pavilion',
    name: 'Emerald Pavilion',
    glassNote: 'Forest Night · Deep Teal · Jade · Mint Highlight',
    config: {
      bgColor: '#04120e',
      color1: '#0f766e',
      color2: '#10b981',
      accentColor: '#d1fae5',
      flutes: 32,
      angle: 0,
      refraction: 0.95,
      dispersion: 0.4,
      frost: 0.14,
      highlight: 0.78,
      speed: 0.6,
      sampleImageUrl: '',
      paused: false,
    },
  },
  {
    id: 'rose-quartz-reed',
    name: 'Rose Quartz Reed',
    glassNote: 'Plum Shadow · Magenta · Coral Rose · Blush White',
    config: {
      bgColor: '#190814',
      color1: '#9d174d',
      color2: '#fb7185',
      accentColor: '#fff1f2',
      flutes: 22,
      angle: -15,
      refraction: 1.2,
      dispersion: 0.62,
      frost: 0.2,
      highlight: 0.65,
      speed: 0.7,
      sampleImageUrl: '',
      paused: false,
    },
  },
  {
    id: 'frosted-architectural',
    name: 'Frosted Architectural',
    glassNote: 'Slate · Cool Silver · Pale Mist · Daylight White',
    config: {
      bgColor: '#18181b',
      color1: '#52525b',
      color2: '#a1a1aa',
      accentColor: '#fafafa',
      flutes: 36,
      angle: 0,
      refraction: 0.85,
      dispersion: 0.22,
      frost: 0.38,
      highlight: 0.82,
      speed: 0.45,
      sampleImageUrl: '',
      paused: false,
    },
  },
  {
    id: 'horizon-horizontal',
    name: 'Horizontal Reeded',
    glassNote: 'Indigo · Violet · Peach Glow · Cream',
    config: {
      bgColor: '#0e0c24',
      color1: '#4338ca',
      color2: '#f472b6',
      accentColor: '#fef9c3',
      flutes: 26,
      angle: 90,
      refraction: 1.1,
      dispersion: 0.58,
      frost: 0.18,
      highlight: 0.7,
      speed: 0.6,
      sampleImageUrl: '',
      paused: false,
    },
  },
];

export function generateFlutedGlassHtmlSnippet(config: FlutedGlassConfig): string {
  const rawImage = (config.sampleImageUrl ?? '').trim();
  const exportableImageUrl =
    rawImage && !rawImage.startsWith('blob:') && !rawImage.startsWith('data:')
      ? rawImage
      : '';

  return `<!-- Watermark-free Fluted Glass — paste inside a section with class="relative isolate" -->
<div
  data-fluted-glass
  class="absolute inset-0 -z-10 pointer-events-none"
  aria-hidden="true"
></div>

<!-- Self-contained WebGL runtime (no external CDN, no watermark) -->
<script>
(() => {
  const CFG = {
    bgColor: "${config.bgColor}",
    color1: "${config.color1}",
    color2: "${config.color2}",
    accentColor: "${config.accentColor}",
    flutes: ${Math.round(config.flutes)},
    angle: ${Math.round(config.angle)},
    refraction: ${config.refraction.toFixed(2)},
    dispersion: ${config.dispersion.toFixed(2)},
    frost: ${config.frost.toFixed(2)},
    highlight: ${config.highlight.toFixed(2)},
    speed: ${config.speed.toFixed(2)},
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
    uniform float u_t, u_flutes, u_ang, u_ref, u_disp, u_frost, u_hi, u_hasImg;
    uniform sampler2D u_img;
    uniform vec3 u_bg, u_c1, u_c2, u_ac;
    float hash(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.23);return fract(p.x*p.y);}
    vec3 bgField(vec2 pUv, float asp){
      vec2 p=(pUv-.5)*vec2(asp,1.);
      vec2 o1=vec2(sin(u_t*.31)*.42,cos(u_t*.23)*.28);
      vec2 o2=vec2(cos(u_t*.27+1.4)*.46,sin(u_t*.19+.8)*.34);
      vec2 o3=vec2(sin(u_t*.17+2.6)*.32,cos(u_t*.29+2.1)*.24);
      float d1=exp(-dot(p-o1,p-o1)*2.6), d2=exp(-dot(p-o2,p-o2)*2.2), d3=exp(-dot(p-o3,p-o3)*3.4);
      float w=.5+.5*sin(p.x*1.8-p.y*1.3+u_t*.25);
      vec3 c=mix(u_bg,u_c1,clamp(d1*.9+w*.22,0.,1.));
      c=mix(c,u_c2,clamp(d2*.88,0.,1.));
      return mix(c,u_ac,clamp(d3*.85,0.,1.));
    }
    vec3 sceneCol(vec2 pUv, float asp){
      if(u_hasImg>.5){
        float ia=u_imgRes.x/max(1.,u_imgRes.y); vec2 iuv=pUv;
        if(asp>ia){iuv.y=(pUv.y-.5)*(ia/asp)+.5;}else{iuv.x=(pUv.x-.5)*(asp/ia)+.5;}
        return texture2D(u_img,clamp(iuv,.002,.998)).rgb;
      }
      return bgField(pUv,asp);
    }
    void main(){
      vec2 uv=gl_FragCoord.xy/max(u_res,vec2(1.));
      float asp=u_res.x/max(1.,u_res.y);
      vec2 cen=(uv-.5)*vec2(asp,1.);
      float rad=radians(u_ang);
      vec2 ap=vec2(cos(rad),sin(rad)), aa=vec2(-sin(rad),cos(rad));
      float ca=dot(cen,ap), cl=dot(cen,aa);
      float lx=fract(ca*u_flutes)-.5;
      float nx=sin(lx*3.14159265);
      float nz=sqrt(max(.02,1.-nx*nx*.85));
      float rip=sin(cl*3.2+u_t*.45)*.004;
      float fj=(hash(floor(gl_FragCoord.xy))-.5)*u_frost*.022;
      vec2 rDir=ap*(nx*u_ref*.042+rip)+vec2(fj), dVec=ap*(nx*u_disp*.012);
      vec2 uvR=uv-(rDir+dVec)/vec2(asp,1.), uvG=uv-rDir/vec2(asp,1.), uvB=uv-(rDir-dVec)/vec2(asp,1.);
      vec3 col=vec3(sceneCol(uvR,asp).r,sceneCol(uvG,asp).g,sceneCol(uvB,asp).b);
      if(u_frost>.02){
        float bs=u_frost*.014;
        vec3 s=col+sceneCol(uvG+vec2(bs,0.),asp)+sceneCol(uvG-vec2(bs,0.),asp)+sceneCol(uvG+vec2(0.,bs),asp)+sceneCol(uvG-vec2(0.,bs),asp);
        col=mix(col,s/5.,clamp(u_frost*.85,0.,.85));
      }
      float rg=pow(max(0.,1.-abs(lx)*2.),4.)*.16*u_hi;
      float fr=pow(1.-nz,2.2)*.28*u_hi;
      float gr=smoothstep(.35,.5,abs(lx))*.14;
      col=col*(1.-gr)+vec3(.95,.97,1.)*(rg+fr)+(hash(gl_FragCoord.xy)-.5)*(.012+u_frost*.025);
      gl_FragColor=vec4(clamp(col,0.,1.),1.);
    }\`;

  document.querySelectorAll("[data-fluted-glass]").forEach((el) => {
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

    const bg = hex2rgb(CFG.bgColor), c1 = hex2rgb(CFG.color1), c2 = hex2rgb(CFG.color2), ac = hex2rgb(CFG.accentColor);
    let visible = true, t = 2.4, last = performance.now();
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
        gl.uniform1f(U("u_t"), t);
        gl.uniform1f(U("u_flutes"), CFG.flutes);
        gl.uniform1f(U("u_ang"), CFG.angle);
        gl.uniform1f(U("u_ref"), CFG.refraction);
        gl.uniform1f(U("u_disp"), CFG.dispersion);
        gl.uniform1f(U("u_frost"), CFG.frost);
        gl.uniform1f(U("u_hi"), CFG.highlight);
        gl.uniform1f(U("u_hasImg"), hasImg);
        gl.uniform3fv(U("u_bg"), bg);
        gl.uniform3fv(U("u_c1"), c1);
        gl.uniform3fv(U("u_c2"), c2);
        gl.uniform3fv(U("u_ac"), ac);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
})();
</script>`;
}

export function generateFlutedGlassReactSnippet(config: FlutedGlassConfig): string {
  const rawImage = (config.sampleImageUrl ?? '').trim();
  const imageLine =
    rawImage && !rawImage.startsWith('blob:') && !rawImage.startsWith('data:')
      ? `\n      sampleImageUrl: ${JSON.stringify(rawImage)},`
      : '';

  return `// Usage inside any section with className="relative isolate"
<section className="relative isolate min-h-[540px]">
  <FlutedGlassBackdrop
    config={{
      bgColor: "${config.bgColor}",
      color1: "${config.color1}",
      color2: "${config.color2}",
      accentColor: "${config.accentColor}",
      flutes: ${Math.round(config.flutes)},
      angle: ${Math.round(config.angle)},
      refraction: ${config.refraction},
      dispersion: ${config.dispersion},
      frost: ${config.frost},
      highlight: ${config.highlight},
      speed: ${config.speed},${imageLine}
    }}
  />
  {/* Your foreground section content */}
</section>`;
}
