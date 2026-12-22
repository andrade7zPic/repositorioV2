/* ============================================================
   João Andrade, portfólio: objetos 3D
   Cada <span data-3d="bola"> da página vira um objeto 3D.
   Tipos: camera, bola, claquete, cartao, filme, cone,
   haltere, boia, megafone, oculos, trofeu. Usa three.min.js.
   Com data-fixo, arrastar não gira o objeto.
   ============================================================ */
{
const T = THREE;
const TINTA = '#1e1e1c', OSSO = '#efeee9', LIMA = '#a9d2ff', ROSA = '#3d7df2', VERMELHO = '#f5330f';
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- materiais ---------- */
const plastico = (cor, brilho = .28) => new T.MeshPhysicalMaterial({ color: cor, roughness: brilho, clearcoat: .7, clearcoatRoughness: .2 });
const borracha = cor => new T.MeshStandardMaterial({ color: cor, roughness: .82 });
const cromo = () => new T.MeshStandardMaterial({ color: '#d9dbdd', roughness: .18, metalness: 1 });
const estampa = (l, a, desenhar) => {
  const c = document.createElement('canvas');
  c.width = l; c.height = a;
  desenhar(c.getContext('2d'), l, a);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const peca = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  return m;
};
const caixa = (l, a, p, r = .08) => new T.RoundedBoxGeometry(l, a, p, 5, r);
const torno = pontos => new T.LatheGeometry(pontos.map(([r, y]) => new T.Vector2(r, y)), 72);

/* ---------- modelos ---------- */
const MODELOS = {
  camera() {
    const g = new T.Group(), corpo = plastico('#2b2b2a', .42), pele = borracha('#161615'), branco = plastico(OSSO, .3);
    g.add(peca(caixa(2.5, 1.5, .8, .2), corpo));
    g.add(peca(caixa(2.54, .82, .84, .1), pele, 0, -.12, 0));
    g.add(peca(caixa(.62, 1.52, 1.12, .24), pele, -1.0, -.02, .16));          // punho
    g.add(peca(caixa(1.0, .56, .86, .2), corpo, .12, .86, 0));                 // visor
    g.add(peca(caixa(.5, .08, .4, .03), cromo(), .12, 1.17, -.04));            // sapata
    g.add(peca(new T.CylinderGeometry(.15, .17, .14, 40), plastico(VERMELHO, .2), -1.0, .82, .42, .25)); // disparador
    g.add(peca(new T.CylinderGeometry(.27, .27, .2, 48), cromo(), .92, .84, 0));
    g.add(peca(new T.CylinderGeometry(.2, .2, .22, 48), pele, .92, .85, 0));
    const lente = new T.Group();
    lente.add(new T.Mesh(torno([[0, 0], [.66, 0], [.7, .05], [.7, .3], [.66, .34], [.66, .62], [.74, .7], [.74, 1.16], [.7, 1.2], [.7, 1.3], [.78, 1.36], [.8, 1.75], [.76, 1.8], [.66, 1.8], [.6, 1.5], [0, 1.5]]), branco));
    for (const [y, a, r] of [[.48, .24, .7], [.93, .34, .775]]) {              // anéis de borracha
      lente.add(peca(new T.CylinderGeometry(r, r, a, 72), pele, 0, y));
      for (let i = 0; i < 44; i++) {
        const t = i / 44 * Math.PI * 2;
        lente.add(peca(new T.BoxGeometry(.05, a * .92, .035), pele, Math.sin(t) * r, y, Math.cos(t) * r, 0, t));
      }
    }
    lente.add(peca(new T.TorusGeometry(.725, .028, 12, 80), plastico(LIMA, .3), 0, 1.27, 0, Math.PI / 2));
    lente.add(peca(new T.CylinderGeometry(.6, .5, .3, 64, 1, true), new T.MeshStandardMaterial({ color: '#0b0b0b', roughness: .5, side: T.DoubleSide }), 0, 1.64));
    const vidro = peca(new T.SphereGeometry(.86, 48, 24, 0, Math.PI * 2, 0, .66), new T.MeshPhysicalMaterial({ color: '#2a1440', roughness: .03, metalness: .3, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.8 }), 0, .86);
    lente.add(vidro);
    lente.rotation.x = Math.PI / 2;
    lente.position.set(.12, -.02, .36);
    g.add(lente);
    g.scale.setScalar(.86);
    g.position.z = -.35;
    return embrulhar(g, [.22, -.62, .06]);
  },

  bola() {
    // 12 pentágonos e 20 hexágonos: cada ponto da esfera pertence ao gomo mais próximo
    const f = (1 + Math.sqrt(5)) / 2, pent = [], hex = [];
    for (const a of [-1, 1]) for (const b of [-f, f]) pent.push([0, a, b], [a, b, 0], [b, 0, a]);
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) hex.push([a, b, c]);
    for (const a of [-1 / f, 1 / f]) for (const b of [-f, f]) hex.push([a, 0, b], [0, b, a], [b, a, 0]);
    const gomos = [...pent.map(v => [new T.Vector3(...v).normalize(), 1]), ...hex.map(v => [new T.Vector3(...v).normalize(), 0])];
    let geo = new T.IcosahedronGeometry(1.3, 38);
    geo.deleteAttribute('uv'); geo.deleteAttribute('normal');
    geo = T.mergeVertices(geo);
    const p = geo.attributes.position, v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {                 // costuras afundadas
      v.fromBufferAttribute(p, i).normalize();
      let a = -9, b = -9;
      for (const [c, t] of gomos) {
        const d = v.dot(c) - (t ? .0205 : 0);
        if (d > a) { b = a; a = d; } else if (d > b) b = d;
      }
      v.multiplyScalar(1.3 * (.975 + .025 * (1 - (1 - Math.min(1, (a - b) / .055)) ** 3)));
      p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    // a cor é decidida por pixel, para a borda dos gomos sair lisa
    const mat = new T.MeshPhysicalMaterial({ color: '#fff', roughness: .38, clearcoat: .5, clearcoatRoughness: .3 });
    mat.onBeforeCompile = m => {
      m.uniforms.gomos = { value: gomos.map(g => g[0]) };
      m.vertexShader = m.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
      m.fragmentShader = m.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;\nuniform vec3 gomos[32];')
        .replace('#include <color_fragment>', `
          vec3 n0 = normalize(vP); float a0 = -9., b0 = -9., p0 = -9., h0 = -9.;
          for (int i = 0; i < 32; i++) {
            float d = dot(n0, gomos[i]) - (i < 12 ? .0205 : 0.);
            if (d > a0) { b0 = a0; a0 = d; } else if (d > b0) b0 = d;
            if (i < 12) p0 = max(p0, d); else h0 = max(h0, d);
          }
          float w = fwidth(p0 - h0), linha = smoothstep(0., .014, a0 - b0);
          diffuseColor.rgb = mix(mix(vec3(.28), vec3(.92, .91, .87), linha), vec3(.013), smoothstep(-w, w, p0 - h0));`);
    };
    return embrulhar(new T.Mesh(geo, mat), [.3, .4, .1]);
  },

  claquete() {
    const g = new T.Group(), listras = estampa(1024, 128, (c, l, a) => {
      c.fillStyle = OSSO; c.fillRect(0, 0, l, a); c.fillStyle = TINTA;
      for (let x = -128; x < l; x += 220) { c.beginPath(); c.moveTo(x, a); c.lineTo(x + 100, 0); c.lineTo(x + 210, 0); c.lineTo(x + 110, a); c.fill(); }
    });
    const lousa = estampa(1024, 700, (c, l, a) => {
      c.fillStyle = '#232321'; c.fillRect(0, 0, l, a);
      c.strokeStyle = c.fillStyle = OSSO; c.lineWidth = 6;
      c.beginPath(); c.moveTo(50, 235); c.lineTo(l - 50, 235); c.moveTo(50, 455); c.lineTo(l - 50, 455); c.moveTo(520, 455); c.lineTo(520, a - 50); c.stroke();
      c.font = '700 118px Archivo, Arial'; c.fillText('João Andrade', 60, 180);
      c.fillStyle = LIMA; c.fillText('Resende', 60, 395);
      c.fillStyle = ROSA; c.fillText('Cena 1', 60, 610);
      c.fillStyle = OSSO; c.font = '700 96px Archivo, Arial'; c.fillText('Foto 300', 560, 605);
    });
    const corpo = plastico('#232321', .35);
    g.add(peca(caixa(2.6, 1.7, .16, .06), corpo, 0, -.35));
    g.add(peca(new T.PlaneGeometry(2.42, 1.56), new T.MeshStandardMaterial({ map: lousa, roughness: .55 }), 0, -.35, .083));
    const ripa = () => {
      const r = new T.Group();
      r.add(peca(caixa(2.6, .32, .18, .05), corpo, 1.3, 0));
      for (const s of [1, -1]) r.add(peca(new T.PlaneGeometry(2.52, .28), new T.MeshStandardMaterial({ map: listras, roughness: .45 }), 1.3, 0, s * .0925, 0, s < 0 ? Math.PI : 0));
      return r;
    };
    const baixo = ripa(), cima = ripa();
    baixo.position.set(-1.3, .68, 0);
    cima.position.set(-1.3, 1.0, 0);
    cima.rotation.z = .42;
    g.add(baixo, cima, peca(new T.CylinderGeometry(.1, .1, .24, 32), cromo(), -1.18, .84, 0, Math.PI / 2));
    g.scale.setScalar(.92);
    g.position.y = -.2;
    const o = embrulhar(g, [.06, -.42, -.1]);
    o.userData.bater = t => { cima.rotation.z = t < .12 ? .42 * (1 - t / .12) : t < .2 ? 0 : .42 * Math.min(1, (t - .2) / .5); };
    return o;
  },

  cartao() {
    const g = new T.Group(), s = new T.Shape(), l = .92, a = 1.22, r = .12;
    s.moveTo(-l + r, -a); s.lineTo(l - r, -a); s.quadraticCurveTo(l, -a, l, -a + r); s.lineTo(l, a - .42); s.lineTo(l - .42, a);
    s.lineTo(-l + r, a); s.quadraticCurveTo(-l, a, -l, a - r); s.lineTo(-l, -a + r); s.quadraticCurveTo(-l, -a, -l + r, -a);
    const corpo = new T.ExtrudeGeometry(s, { depth: .16, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 5, curveSegments: 16 });
    corpo.translate(0, 0, -.08);
    g.add(new T.Mesh(corpo, plastico(ROSA, .25)));
    const rotulo = estampa(720, 800, (c, w, h) => {
      c.fillStyle = OSSO; c.beginPath(); c.roundRect(0, 0, w, h, 44); c.fill();
      c.fillStyle = TINTA; c.font = '800 190px Archivo, Arial'; c.letterSpacing = '-10px';
      c.fillText('João', 40, 200); c.font = '800 158px Archivo, Arial'; c.fillText('Andrade', 40, 350);
      c.font = '700 64px Archivo, Arial'; c.letterSpacing = '-2px'; c.fillText('+300 fotos', 46, 735);
      c.beginPath(); c.arc(610, 712, 52, 0, 7); c.fill(); c.fillStyle = LIMA; c.beginPath(); c.arc(610, 712, 32, 0, 7); c.fill();
    });
    g.add(peca(new T.PlaneGeometry(1.44, 1.6), new T.MeshStandardMaterial({ map: rotulo, transparent: true, roughness: .5 }), 0, -.22, .118));
    const ouro = new T.MeshStandardMaterial({ color: '#e9b949', roughness: .25, metalness: 1 });
    for (let i = 0; i < 8; i++) g.add(peca(caixa(.13, .42, .03, .015), ouro, -.66 + i * .175, .88, -.118));
    g.add(peca(caixa(.09, .3, .13, .03), plastico(OSSO), -.95, .5, 0));
    return embrulhar(g, [.1, -.5, .16]);
  },

  filme() {
    const g = new T.Group(), preto = plastico('#1a1a19', .3);
    const rotulo = estampa(1536, 560, (c, l, a) => {
      c.fillStyle = LIMA; c.fillRect(0, 0, l, a); c.fillStyle = ROSA; c.fillRect(0, a * .68, l, a * .32);
      c.fillStyle = TINTA; c.letterSpacing = '-8px';
      for (const x of [40, 808]) { c.font = '800 230px Archivo, Arial'; c.fillText('Jogo', x, 260); c.font = '700 96px Archivo, Arial'; c.fillText('noturno', x + 6, 500); }
    });
    rotulo.wrapS = 1000; rotulo.offset.x = .16;
    g.add(new T.Mesh(new T.CylinderGeometry(.74, .74, 1.7, 72, 1, true), new T.MeshPhysicalMaterial({ map: rotulo, roughness: .3, clearcoat: .7 })));
    for (const s of [1, -1]) {
      g.add(peca(new T.CylinderGeometry(.79, .79, .12, 72), cromo(), 0, s * .88));
      g.add(peca(new T.CylinderGeometry(.6, .6, .05, 64), preto, 0, s * .95));
    }
    g.add(peca(new T.CylinderGeometry(.24, .24, .34, 40), preto, 0, 1.1));
    g.add(peca(new T.CylinderGeometry(.13, .13, .02, 6), cromo(), 0, 1.275));
    g.add(peca(caixa(.22, 1.68, .24, .05), preto, .74, 0, .1));
    const tira = estampa(1024, 512, (c, l, a) => {
      c.fillStyle = '#4a2a1c'; c.fillRect(0, 0, l, a);
      c.globalCompositeOperation = 'destination-out';
      for (let x = 24; x < l; x += 73) for (const y of [26, a - 70]) { c.beginPath(); c.roundRect(x, y, 34, 44, 8); c.fill(); }
      c.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 3; i++) { const d = c.createLinearGradient(0, 100, 0, 412); d.addColorStop(0, '#e79a5c'); d.addColorStop(1, '#8a4a2c'); c.fillStyle = d; c.beginPath(); c.roundRect(24 + i * 335, 100, 306, 312, 10); c.fill(); }
    });
    const fita = new T.PlaneGeometry(1.7, 1.5, 48, 1), p = fita.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + .85; p.setXYZ(i, .78 + x * .94, p.getY(i), .16 + Math.sin(x * 2.1) * .28); }
    fita.computeVertexNormals();
    g.add(new T.Mesh(fita, new T.MeshPhysicalMaterial({ map: tira, alphaTest: .5, side: T.DoubleSide, roughness: .2, clearcoat: 1 })));
    g.position.x = -.62;
    g.scale.setScalar(.95);
    return embrulhar(g, [.2, .35, -.24]);
  },
  cone() {
    const g = new T.Group(), verde = plastico('#ff7a1f', .3);
    g.add(peca(torno([[0, 1.25], [.16, 1.25], [.2, 1.2], [.78, -.95], [.76, -1], [0, -1]]), verde));
    g.add(peca(torno([[.34, .66], [.375, .65], [.545, .05], [.5, .04]]), plastico(OSSO, .35)));
    g.add(peca(caixa(2.1, .2, 2.1, .1), verde, 0, -1.02, 0));
    return embrulhar(g, [.24, .5, .1]);
  },

  haltere() {
    const g = new T.Group(), ferro = plastico('#2b2b2a', .4);
    g.add(peca(new T.CylinderGeometry(.15, .15, 1.7, 40), cromo(), 0, 0, 0, 0, 0, Math.PI / 2));
    for (const s of [-1, 1]) {
      g.add(peca(new T.CylinderGeometry(.78, .78, .5, 6), ferro, s * .92, 0, 0, 0, 0, Math.PI / 2));
      g.add(peca(new T.CylinderGeometry(.6, .6, .14, 6), ferro, s * 1.23, 0, 0, 0, 0, Math.PI / 2));
      g.add(peca(new T.TorusGeometry(.34, .06, 16, 60), plastico(ROSA, .3), s * 1.3, 0, 0, 0, Math.PI / 2));
    }
    return embrulhar(g, [.3, -.55, .32]);
  },

  boia() {
    const g = new T.Group();
    for (let i = 0; i < 8; i++) g.add(peca(new T.TorusGeometry(.92, .42, 32, 24, Math.PI / 4 + .002), plastico(i % 2 ? OSSO : VERMELHO, .22), 0, 0, 0, 0, 0, i * Math.PI / 4));
    return embrulhar(g, [-.75, .3, .1]);
  },

  megafone() {
    const g = new T.Group(), corno = new T.Group(), dentro = new T.MeshStandardMaterial({ color: '#2b2b2a', roughness: .6, side: T.DoubleSide });
    corno.add(peca(torno([[.34, -.9], [.4, -.86], [.44, -.3], [.62, .3], [1.02, .85], [1.06, .95], [.98, .95]]), plastico(OSSO, .28)));
    corno.add(peca(torno([[.98, .95], [.55, .3], [.2, 0], [0, -.05]]), dentro));
    corno.add(peca(new T.TorusGeometry(1.03, .075, 16, 90), plastico(LIMA, .3), 0, .93, 0, Math.PI / 2));
    corno.add(peca(new T.CylinderGeometry(.42, .46, .42, 60), plastico(VERMELHO, .28), 0, -1.05));
    corno.rotation.z = -Math.PI / 2;
    corno.position.y = .3;
    g.add(corno, peca(caixa(.36, .95, .34, .14), plastico('#2b2b2a', .4), -.3, -.55, 0, 0, 0, -.16));
    return embrulhar(g, [.12, -.62, .22]);
  },

  oculos() {
    const g = new T.Group(), aro = plastico('#232321', .2);
    const lente = new T.MeshPhysicalMaterial({ color: LIMA, roughness: .05, transparent: true, opacity: .62, clearcoat: 1 });
    for (const s of [-1, 1]) {
      const f = new T.Shape(), furo = new T.Shape(), arred = (p, l, a, r) => { p.moveTo(-l + r, -a); p.lineTo(l - r, -a); p.quadraticCurveTo(l, -a, l, -a + r); p.lineTo(l, a - r * .5); p.quadraticCurveTo(l, a, l - r * .5, a); p.lineTo(-l + r * .5, a); p.quadraticCurveTo(-l, a, -l, a - r * .5); p.lineTo(-l, -a + r); p.quadraticCurveTo(-l, -a, -l + r, -a); };
      arred(f, .72, .55, .3); arred(furo, .53, .37, .22);
      f.holes.push(furo);
      const geo = new T.ExtrudeGeometry(f, { depth: .12, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 5, curveSegments: 20 });
      g.add(peca(geo, aro, s * .86, 0, -.06));
      g.add(peca(caixa(1.12, .8, .04, .02), lente, s * .86));
      g.add(peca(caixa(.13, .2, 1.9, .06), aro, s * 1.6, .26, -.95));
    }
    g.add(peca(caixa(.36, .16, .16, .07), aro, 0, .16));
    g.scale.setScalar(.92);
    g.position.z = .3;
    return embrulhar(g, [.22, -.5, .1]);
  },

  trofeu() {
    const g = new T.Group(), ouro = new T.MeshPhysicalMaterial({ color: '#f2b632', roughness: .2, metalness: .85, clearcoat: .6 });
    g.add(new T.Mesh(torno([[0, -.5], [.12, -.5], [.13, -.2], [.42, .02], [.72, .5], [.8, 1.25], [.86, 1.3], [.78, 1.32], [.7, 1.2], [.6, .5], [.2, .15], [0, .12]]), ouro));
    g.add(new T.Mesh(torno([[0, -.95], [.5, -.95], [.46, -.82], [.16, -.62], [.12, -.45], [0, -.45]]), ouro));
    for (const s of [-1, 1]) g.add(peca(new T.TorusGeometry(.36, .075, 18, 50, Math.PI * 1.1), ouro, s * .78, .82, 0, 0, 0, s > 0 ? -Math.PI * .6 : Math.PI * .5));
    g.add(peca(caixa(1.25, .42, 1.25, .08), plastico('#2b2b2a', .3), 0, -1.12));
    g.add(peca(caixa(.7, .2, .03, .01), plastico(LIMA), 0, -1.12, .635));
    return embrulhar(g, [.16, -.4, .08]);
  },

};

function embrulhar(modelo, giro) {
  const o = new T.Group();
  o.add(modelo);
  o.userData.giro = giro;
  return o;
}

/* ---------- palco: um só canvas para todos os objetos ---------- */
function iniciar() {
  const folha = document.createElement('div');
  folha.className = 'folha3d';
  folha.setAttribute('aria-hidden', 'true');
  let render;
  try { render = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' }); }
  catch { document.documentElement.classList.add('sem3d'); return; }
  render.toneMapping = T.NeutralToneMapping;
  render.setClearColor(0, 0);
  render.setScissorTest(true);
  folha.append(render.domElement);
  const moldura = document.querySelector('.moldura');
  moldura.append(folha);
  const ambiente = new T.PMREMGenerator(render).fromScene(new T.RoomEnvironment(), .03).texture;

  let larg = 0, alt = 0;
  const medir = () => {
    larg = moldura.clientWidth; alt = moldura.clientHeight;
    render.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    render.setSize(larg, alt);
  };
  medir();
  new ResizeObserver(medir).observe(moldura);

  const prontos = {};
  const modelo = tipo => (prontos[tipo] ??= MODELOS[tipo]());

  const lugares = [...document.querySelectorAll('[data-3d]')].map((el, n) => {
    const cena = new T.Scene();
    cena.environment = ambiente;
    cena.environmentIntensity = .85;
    const luz = new T.DirectionalLight('#fff', 2.1);
    luz.position.set(-3, 5, 6);
    const cam = new T.PerspectiveCamera(28, 1, .1, 50);
    cam.position.z = 8.2;
    const eixo = new T.Group();
    cena.add(luz, eixo);
    const l = { el, cena, cam, eixo, n, gx: 0, gy: 0, vx: 0, vy: 0, escala: 0, alvo: 1, bate: 9, tipo: null, usado: {}, x: 0, y: 0 };
    l.trocar = tipo => {
      if (l.tipo === tipo) return;
      l.tipo = tipo;
      if (l.obj) l.obj.visible = false;
      l.obj = l.usado[tipo];
      if (!l.obj) {
        // o primeiro lugar usa o original; os outros, uma cópia que divide a mesma geometria
        const base = modelo(tipo);
        l.obj = base.parent ? tipo === 'claquete' ? MODELOS[tipo]() : base.clone() : base;
        l.usado[tipo] = l.obj;
        eixo.add(l.obj);
      }
      l.obj.visible = true;
      l.escala = 0; l.gx = 0; l.gy = parado ? 0 : -2.2; l.vx = l.vy = 0;
    };
    el.addEventListener('trocar3d', e => l.trocar(e.detail));

    el.addEventListener('pointerenter', e => { l.alvo = 1.1; if (el.dataset.fixo && e.pointerType === 'mouse' && !parado) l.vy = .2; });
    el.addEventListener('pointerleave', () => { l.alvo = 1; });
    if (el.dataset.fixo) return l;
    let ult = null, andou = 0;
    el.addEventListener('pointerdown', e => { ult = [e.clientX, e.clientY]; andou = 0; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => {
      if (!ult) return;
      const dx = e.clientX - ult[0], dy = e.clientY - ult[1];
      andou += Math.abs(dx) + Math.abs(dy);
      ult = [e.clientX, e.clientY];
      l.vy = dx * .011; l.vx = e.pointerType === 'touch' ? 0 : dy * .011;
      l.gy += l.vy; l.gx += l.vx;
      l.preso = true;
    });
    const solta = () => { if (ult && andou < 6) { l.vy = .32; l.bate = 0; } ult = null; l.preso = false; };
    el.addEventListener('pointerup', solta);
    el.addEventListener('pointercancel', () => { ult = null; l.preso = false; });
    return l;
  });

  let mx = 0, my = 0, px = innerWidth / 2, py = innerHeight / 2, antes = 0;
  const mover = e => { px = e.clientX; py = e.clientY; mx = px / innerWidth - .5; my = py / innerHeight - .5; };
  addEventListener('pointermove', mover, { passive: true });
  addEventListener('pointerdown', mover, { passive: true });

  function quadro(agora) {
    requestAnimationFrame(quadro);
    const t = agora / 1000, dt = Math.min(.05, t - antes);
    antes = t;
    const base = moldura.getBoundingClientRect();
    render.setScissor(0, 0, larg, alt);
    render.setViewport(0, 0, larg, alt);
    render.clear();
    let novo = false;
    for (const l of lugares) {
      const r = l.el.getBoundingClientRect();
      if (r.width < 2 || r.bottom < base.top || r.top > base.bottom) continue;
      if (!l.tipo) { if (novo) continue; l.trocar(l.el.dataset['3d']); novo = true; } // monta um por quadro
      const k = 1 - Math.exp(-dt * 7);
      l.escala += (l.alvo - l.escala) * k;
      if (!l.preso) {
        l.gx += l.vx; l.gy += l.vy;
        l.vx *= .94; l.vy *= .94;
        // volta devagar para a pose de frente, pelo caminho mais curto
        const volta = 1 - Math.exp(-dt * 1.1);
        l.gx -= l.gx * volta;
        l.gy -= Math.atan2(Math.sin(l.gy), Math.cos(l.gy)) * volta;
      }
      if (l.bate < 1) { l.bate += dt; l.obj.userData.bater?.(Math.min(1, l.bate)); }
      const [ax, ay, az] = l.obj.userData.giro, f = parado ? 0 : 1, fase = t * .8 + l.n * 1.9;
      l.eixo.rotation.set(l.gx + (Math.sin(fase) * .07 + my * .28) * f, l.gy + (Math.cos(fase * .8) * .12 + mx * .45) * f, 0);
      l.obj.rotation.set(ax, ay, az);
      l.eixo.position.y = Math.sin(fase * 1.3) * .07 * f;
      l.eixo.scale.setScalar(l.escala);
      const x = r.left - base.left, y = alt - (r.bottom - base.top);
      render.setViewport(x, y, r.width, r.height);
      render.setScissor(x, y, r.width, r.height);
      l.cam.aspect = r.width / r.height;
      l.cam.updateProjectionMatrix();
      render.render(l.cena, l.cam);
    }
  }
  render.autoClear = false;
  requestAnimationFrame(quadro);
}
// espera a letra carregar, porque os rótulos dos objetos são desenhados com ela
Promise.race([document.fonts.load('800 100px Archivo', 'João'), new Promise(r => setTimeout(r, 2500))]).then(iniciar, iniciar);
}
