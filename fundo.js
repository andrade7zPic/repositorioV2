/* ============================================================
   João Andrade, portfólio: fundo de seda
   Um tecido com dobras iluminadas, desenhado em WebGL. O mouse
   empurra o pano, que torce e volta devagar para o lugar.
   ============================================================ */
{
const moldura = document.querySelector('.moldura'), nuvens = document.querySelector('.nuvens');
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tela = document.createElement('canvas');
const gl = tela.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
if (gl && gl.getExtension('EXT_color_buffer_float')) {
  gl.getExtension('OES_texture_float_linear');
  tela.className = 'fundo';
  tela.setAttribute('aria-hidden', 'true');

  const VERT = `#version 300 es
  in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
  const programa = corpo => {
    const pr = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float; precision highp sampler2D; in vec2 uv; out vec4 o; ${corpo}`]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, fonte);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      gl.attachShader(pr, s);
    }
    gl.bindAttribLocation(pr, 0, 'p');
    gl.linkProgram(pr);
    const u = {};
    for (let i = 0, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i < n; i++) { const nome = gl.getActiveUniform(pr, i).name; u[nome] = gl.getUniformLocation(pr, nome); }
    return { pr, u };
  };
  const P = {
    // empurra o pano ao longo do caminho do mouse
    empurra: programa(`uniform sampler2D v; uniform vec2 a, b, forca; uniform float raio, prop;
      void main(){ vec2 q = uv, d = b-a; q.x *= prop; vec2 A = a, D = d; A.x *= prop; D.x *= prop;
        float h = clamp(dot(q-A,D)/max(dot(D,D),1e-9),0.,1.); vec2 r = q-A-D*h;
        o = vec4(texture(v,uv).xy + exp(-dot(r,r)/raio)*forca, 0., 1.); }`),
    leva: programa(`uniform sampler2D v; uniform float dt; void main(){ o = texture(v, uv - dt*texture(v,uv).xy)*exp(-1.15*dt); }`),
    diverge: programa(`uniform sampler2D v; uniform vec2 px; void main(){ vec2 k = texture(v,uv).xy;
        float e = uv.x-px.x<0. ? -k.x : texture(v,uv-vec2(px.x,0)).x, d = uv.x+px.x>1. ? -k.x : texture(v,uv+vec2(px.x,0)).x, b = uv.y-px.y<0. ? -k.y : texture(v,uv-vec2(0,px.y)).y, c = uv.y+px.y>1. ? -k.y : texture(v,uv+vec2(0,px.y)).y;
        o = vec4(.5*(d-e+c-b),0,0,1); }`),
    pressao: programa(`uniform sampler2D q, d; uniform vec2 px; void main(){ o = vec4((texture(q,uv-vec2(px.x,0)).x+texture(q,uv+vec2(px.x,0)).x+texture(q,uv-vec2(0,px.y)).x+texture(q,uv+vec2(0,px.y)).x-texture(d,uv).x)*.25,0,0,1); }`),
    corrige: programa(`uniform sampler2D q, v; uniform vec2 px; void main(){ o = vec4(texture(v,uv).xy - .5*vec2(texture(q,uv+vec2(px.x,0)).x-texture(q,uv-vec2(px.x,0)).x, texture(q,uv+vec2(0,px.y)).x-texture(q,uv-vec2(0,px.y)).x),0,1); }`),
    // guarda quanto cada ponto do pano saiu do lugar
    desloca: programa(`uniform sampler2D m, v; uniform vec2 px; uniform float dt; void main(){ vec2 k = texture(v,uv).xy*dt, c = uv-k;
        // um pouco de média com os vizinhos mantém o pano liso, sem rugas serrilhadas
        vec2 viz = (texture(m,c+vec2(px.x,0)).xy+texture(m,c-vec2(px.x,0)).xy+texture(m,c+vec2(0,px.y)).xy+texture(m,c-vec2(0,px.y)).xy)*.25;
        o = vec4((mix(texture(m,c).xy,viz,min(.5,dt*7.)) - k)*exp(-.2*dt),0,1); }`),
    seda: programa(`uniform sampler2D m; uniform float t, prop, escuro; uniform vec2 px;
      float fio(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(fio(i),fio(i+vec2(1,0)),f.x), mix(fio(i+vec2(0,1)),fio(i+vec2(1,1)),f.x), f.y); }
      float pano(vec2 u){
        vec2 d = texture(m,u).xy, p = (u+d)*vec2(prop,1.);
        vec2 w = vec2(ruido(p*1.05+vec2(0.,t*.045)), ruido(p*1.05+vec2(7.3,-t*.038)));
        float a = ruido(p*vec2(1.15,.75)+w*1.7+vec2(t*.03,3.1));
        float dobra = .5+.5*sin(a*9.5 + p.x*1.9 - p.y*1.1 + w.y*2.4);        // dobras largas
        float fina = .5+.5*sin(a*17. - p.x*2.3 + w.x*5.);                       // vincos menores
        return dobra*dobra*.17 + fina*.035 + a*.16 + length(d)*.10;
      }
      void main(){
        vec2 e = px*2.2; float h = pano(uv);
        vec2 g = vec2(pano(uv+vec2(e.x,0.))-pano(uv-vec2(e.x,0.)), pano(uv+vec2(0.,e.y))-pano(uv-vec2(0.,e.y)))/(2.*e*vec2(prop,1.));
        vec3 n = normalize(vec3(-g*(escuro>.5?1.55:1.05),1.)), l = normalize(vec3(-.55,.62,.56)), v = vec3(0,0,1), r = normalize(l+v);
        float dif = max(dot(n,l),0.), bri = pow(max(dot(n,r),0.),26.), rasa = pow(1.-n.z,1.6), l2 = max(dot(n,normalize(vec3(.7,-.35,.45))),0.);
        vec3 c;
        if (escuro > .5) {
          c = vec3(.006,.010,.024) + vec3(.030,.066,.20)*pow(dif,2.2)*1.25 + vec3(.012,.030,.105)*l2*l2 + vec3(.20,.33,.72)*bri*.34 + vec3(.05,.10,.28)*rasa*.35;
          c *= .55+.75*smoothstep(.02,.34,h);
          c *= 1.-.45*smoothstep(.35,.95,length((uv-vec2(.42,.55))*vec2(1.,.9)));
          c = pow(c,vec3(.80));
        } else {
          float s = clamp(dif*1.15 + bri*.32 - rasa*.18,0.,1.25);
          c = mix(vec3(.330,.535,.900), vec3(.560,.735,.970), smoothstep(.12,.72,s));
          c = mix(c, vec3(.850,.925,1.), smoothstep(.62,1.12,s)*.85);
          c = mix(c, vec3(.36,.56,.92), l2*.16);
        }
        o = vec4(c + (fio(gl_FragCoord.xy+fract(t)*61.)-.5)*(escuro>.5?.016:.012), 1.);
      }`),
  };

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const alvo = (l, a) => {
    const tex = gl.createTexture(), fbo = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, l, a, 0, gl.RGBA, gl.HALF_FLOAT, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, l, a };
  };
  const par = (l, a) => { let x = alvo(l, a), y = alvo(l, a); return { get de() { return x; }, get para() { return y; }, vira() { [x, y] = [y, x]; }, some() { for (const t of [x, y]) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); } } }; };
  let vel, mapa, press, div, prop = 1, larg = 0, alt = 0;
  const medir = () => {
    const l = moldura.clientWidth, a = moldura.clientHeight;
    if (!l || !a || (l === larg && Math.abs(a - alt) < 90)) return;
    larg = l; alt = a; prop = l / a;
    // o pano é macio: menos pixels bastam e o computador agradece
    const e = Math.min(1, 1150 / Math.max(l, a)) * .95;
    tela.width = Math.round(l * e); tela.height = Math.round(a * e);
    [vel, mapa, press].forEach(t => t?.some());
    const t = n => prop > 1 ? [Math.round(n * prop), n] : [n, Math.round(n / prop)];
    vel = par(...t(96)); press = par(...t(96)); div = alvo(...t(96)); mapa = par(...t(230));
    if (parado) desenhar(8);
  };
  const passa = (p, destino, texturas, valores) => {
    gl.useProgram(p.pr);
    let i = 0;
    for (const k in texturas) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, texturas[k].tex); gl.uniform1i(p.u[k], i++); }
    for (const k in valores) { const v = valores[k]; Array.isArray(v) ? gl[`uniform${v.length}f`](p.u[k], ...v) : gl.uniform1f(p.u[k], v); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, destino ? destino.fbo : null);
    gl.viewport(0, 0, destino ? destino.l : tela.width, destino ? destino.a : tela.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const desenhar = t => passa(P.seda, null, { m: mapa.de }, { t, prop, escuro: document.documentElement.dataset.tema === 'escuro' ? 1 : 0, px: [1 / larg, 1 / alt] });
  nuvens.after(tela);
  medir();
  new ResizeObserver(medir).observe(moldura);
  nuvens.remove();

  if (parado) new MutationObserver(() => desenhar(8)).observe(document.documentElement, { attributeFilter: ['data-tema'] });
  else {
    let rato = null, passado = null, vida = 0, antes = performance.now(), tempo = 8;
    const ler = e => {
      const r = moldura.getBoundingClientRect();
      rato = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
      if (vida <= 0) passado = rato;
      vida = 9;
    };
    addEventListener('pointermove', ler, { passive: true });
    addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') passado = null; ler(e); }, { passive: true });
    requestAnimationFrame(function quadro(agora) {
      requestAnimationFrame(quadro);
      const passou = (agora - antes) / 1000;
      if (vida <= 0 && passou < .031) return;          // sem mouse, 30 quadros por segundo bastam
      const dt = Math.min(.033, Math.max(.004, passou));
      antes = agora; tempo += dt;
      if (vida > 0) {
        vida -= dt;
        passado ??= rato;
        const dx = rato[0] - passado[0], dy = rato[1] - passado[1];
        if (Math.hypot(dx * prop, dy) > .0003) {
          const f = d => Math.max(-1.5, Math.min(1.5, d / dt * .30));
          passa(P.empurra, vel.para, { v: vel.de }, { a: passado, b: rato, forca: [f(dx), f(dy)], raio: .0085, prop }); vel.vira();
        }
        passado = rato;
        const px = [1 / vel.de.l, 1 / vel.de.a];
        passa(P.diverge, div, { v: vel.de }, { px });
        for (let i = 0; i < 14; i++) { passa(P.pressao, press.para, { q: press.de, d: div }, { px }); press.vira(); }
        passa(P.corrige, vel.para, { q: press.de, v: vel.de }, { px }); vel.vira();
        passa(P.leva, vel.para, { v: vel.de }, { dt }); vel.vira();
      }
      passa(P.desloca, mapa.para, { m: mapa.de, v: vel.de }, { dt, px: [1 / mapa.de.l, 1 / mapa.de.a] }); mapa.vira();
      desenhar(tempo);
    });
  }
}
}
