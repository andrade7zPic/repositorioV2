/* ============================================================
   João Andrade, portfólio
   ============================================================ */

/* Os temas: cada um é um objeto 3D na página inicial e um filtro em Trabalhos.
   icone: objeto 3D (lista no topo do objetos.js).
   mesa:  onde o ícone fica, em % da tela: computador [x, y], celular [x, y]. */
const TEMAS = [
  { nome: 'Jogo',       icone: 'bola',     mesa: [[31, 20], [18, 26]] },
  { nome: 'Treino',     icone: 'cone',     mesa: [[53, 18], [50, 20]] },
  { nome: 'Comunidade', icone: 'megafone', mesa: [[91, 35], [86, 72]] },
  { nome: 'Bastidores', icone: 'haltere',  mesa: [[9, 66], [14, 72]] },
  { nome: 'Campeão',    icone: 'trofeu',   mesa: [[74, 21], [38, 78]] },
  { nome: 'Retrato',    icone: 'oculos',   mesa: [[27, 82], [83, 25]] },
  { nome: 'Hotel',      icone: 'boia',     mesa: [[50, 84], [62, 78]] },
];

/* Para somar uma foto, copie uma linha e troque os dados. A ordem daqui é a ordem no site;
   a primeira foto de cada tema é a capa.
   arquivo: nome em /fotos. Precisa existir a versão grande (jogo.jpg)
            e a pequena, com uns 640 px (jogo-p.jpg).
   prop:    largura dividida pela altura.
   foco:    parte da foto que aparece quando ela é cortada na prévia. */
const FOTOS = [
  { arquivo: 'jogo',         tema: 'Jogo',       prop: .666,  foco: '50% 60%', legenda: 'O instante antes do chute, em jogo noturno do Resende.' },
  { arquivo: 'bastidores',   tema: 'Bastidores', prop: 1.333, foco: '50% 45%', legenda: 'Atletas do elenco em momento de descontração na academia.' },
  { arquivo: 'retrato',      tema: 'Retrato',    prop: .75,   foco: '50% 45%', legenda: 'Torcedor de olho no campo.' },
  { arquivo: 'treino',       tema: 'Treino',     prop: .75,   foco: '50% 65%', legenda: 'Domínio de bola no treino do Resende.' },
  { arquivo: 'campeao',      tema: 'Campeão',    prop: 1.25,  foco: '50% 30%', legenda: 'Campeão Carioca Sub-17 com o Resende.' },
  { arquivo: 'comunidade',   tema: 'Comunidade', prop: .75,   foco: '50% 75%', legenda: 'Festa da torcida na arquibancada.' },
  { arquivo: 'treino-2',     tema: 'Treino',     prop: .667,  foco: '50% 45%', legenda: 'Corrida no treino do Resende, com a serra ao fundo.' },
  { arquivo: 'comunidade-3', tema: 'Comunidade', prop: .75,   foco: '50% 55%', legenda: 'Torcida em pé na arquibancada, no fim da tarde.' },
  { arquivo: 'jogo-2',       tema: 'Jogo',       prop: .667,  foco: '50% 30%', legenda: 'Jogador do Resende em jogo noturno.' },
  { arquivo: 'comunidade-2', tema: 'Comunidade', prop: .75,   foco: '50% 60%', legenda: 'Torcedores do Resende na arquibancada.' },
  { arquivo: 'hotel',        tema: 'Hotel',      prop: .75,   foco: '50% 70%', legenda: 'Piscina e fachada, em ensaio de hotelaria.' },
];
const doTema = nome => FOTOS.filter(f => nome === 'Todos' || f.tema === nome);
const quantas = n => n === 1 ? '1 foto' : `${n} fotos`;
const WHATSAPP = '5524992626327';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const limitar = (v, min, max) => Math.max(min, Math.min(max, v));
const criar = (tag, classe, texto) => {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto) el.textContent = texto;
  return el;
};
const moldura = $('.moldura');
const mouse = { x: innerWidth / 2, y: innerHeight / 2, vx: 0, vivo: false };

/* ---------- 1. Menu: letras que rolam ---------- */
$$('.rola, .chama').forEach(a => {
  const no = a.lastChild, texto = no.textContent, caixa = criar('span', 'letras');
  a.setAttribute('aria-label', texto);
  [...texto].forEach((l, i) => {
    const s = criar('span', '', l);
    s.style.setProperty('--i', i);
    caixa.append(s);
  });
  no.replaceWith(caixa);
});

/* ---------- 2. Vistas: cada item do menu troca a tela ---------- */
const vistas = $$('.vista');
function abrirVista() {
  const nome = location.hash.slice(1) || 'inicio';
  const vista = document.getElementById('v-' + nome) || $('#v-inicio');
  vistas.forEach(v => { v.hidden = v !== vista; v.classList.remove('entra'); });
  vista.scrollTop = 0;
  if (vista.id === 'v-inicio' && letras.length) medirLetras();
  if (vista.id !== 'v-inicio') vista.classList.add('entra');
  document.title = vista.dataset.nome;
  $$('.menu .rola').forEach(a => '#' + vista.id.slice(2) === a.hash ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  fecharPrevia();
}
$('.desce').addEventListener('click', () => $('#v-sobre').scrollTo({ top: $('.orbita').getBoundingClientRect().top - $('.rosto-fixo').getBoundingClientRect().bottom + $('#v-sobre').scrollTop }));

/* ---------- 3. Foto ampliada ---------- */
const ampliada = $('#ampliada');
let grupo = FOTOS, atual = 0;
// lista: as fotos por onde Anterior e Próxima passam
function ampliar(i, lista = grupo) {
  grupo = lista;
  atual = (i + grupo.length) % grupo.length;
  const f = grupo[atual], img = $('img', ampliada);
  img.src = `fotos/${f.arquivo}.jpg`;
  img.alt = f.legenda;
  $('p', ampliada).textContent = grupo.length > 1 ? `${f.legenda} (${atual + 1} de ${grupo.length})` : f.legenda;
  $$('[data-passo]', ampliada).forEach(b => { b.hidden = grupo.length < 2; });
  if (!ampliada.open) {
    ampliada.showModal();
    ampliada.append(...$$('#cursor, #etiqueta')); // o cursor precisa ficar por cima da janela
  }
}
ampliada.addEventListener('close', () => document.body.append(...$$('#cursor, #etiqueta')));
ampliada.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b?.dataset.passo) ampliar(atual + Number(b.dataset.passo));
  else if (b || e.target === ampliada) ampliada.close();
});
ampliada.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') ampliar(atual + 1);
  if (e.key === 'ArrowLeft') ampliar(atual - 1);
});

/* ---------- 4. Ícones 3D da mesa, com prévia ---------- */
const icones = $('#icones');
const previa = $('#previa');
const estreita = matchMedia('(max-width: 640px)');

function abrirPrevia(botao, tema) {
  const fotos = doTema(tema.nome), f = fotos[0];
  $('img', previa).src = `fotos/${f.arquivo}-p.jpg`;
  $('img', previa).style.objectPosition = f.foco;
  $('b', previa).textContent = tema.nome;
  $('span', previa).textContent = quantas(fotos.length);
  $('.previa-legenda', previa).textContent = f.legenda;
  const m = moldura.getBoundingClientRect(), r = botao.getBoundingClientRect(), l = 250, a = previa.offsetHeight;
  const x = limitar(r.left - m.left + r.width / 2 - l / 2, 10, m.width - l - 10);
  let y = r.bottom - m.top + 6;
  if (y + a > m.height - 10) y = Math.max(64, r.top - m.top - a - 2);
  previa.style.transform = `translate(${x}px,${y}px)`;
  previa.classList.add('abre');
}
function fecharPrevia() { previa.classList.remove('abre'); }

TEMAS.forEach((f, i) => {
  const b = criar('button');
  b.type = 'button';
  b.style.setProperty('--n', i);
  b.dataset.rotulo = `Ver ${quantas(doTema(f.nome).length)}`;
  const obj = criar('span');
  obj.dataset['3d'] = f.icone;
  obj.dataset.fixo = '1';
  b.append(obj, criar('b', '', f.nome));
  const por = () => {
    const [x, y] = f.mesa[estreita.matches ? 1 : 0];
    b.style.setProperty('--x', x + '%');
    b.style.setProperty('--y', y + '%');
  };
  por();
  estreita.addEventListener('change', por);

  const passar = tipo => obj.dispatchEvent(new PointerEvent(tipo, { pointerType: 'mouse' }));
  let ini = null, andou = false;
  b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !ini) { abrirPrevia(b, f); passar('pointerenter'); } });
  b.addEventListener('pointerleave', () => { fecharPrevia(); passar('pointerleave'); });
  b.addEventListener('focus', () => { if (b.matches(':focus-visible')) abrirPrevia(b, f); });
  b.addEventListener('blur', fecharPrevia);
  // arrastar muda o ícone de lugar, como numa mesa
  b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); ini = { x: e.clientX, y: e.clientY, l: b.offsetLeft, t: b.offsetTop }; andou = false; });
  b.addEventListener('pointermove', e => {
    if (!ini) return;
    const dx = e.clientX - ini.x, dy = e.clientY - ini.y;
    if (!andou && Math.hypot(dx, dy) < 6) return;
    andou = true;
    fecharPrevia();
    b.classList.add('move');
    b.style.setProperty('--x', limitar((ini.l + dx) / moldura.clientWidth * 100, 3, 97) + '%');
    b.style.setProperty('--y', limitar((ini.t + dy) / moldura.clientHeight * 100, 8, 95) + '%');
  });
  const soltar = () => { ini = null; b.classList.remove('move'); };
  b.addEventListener('pointerup', soltar);
  b.addEventListener('pointercancel', soltar);
  b.addEventListener('click', () => { if (!andou) ampliar(0, doTema(f.nome)); andou = false; });
  icones.append(b);
});

/* ---------- 5. Trabalhos ---------- */
const mural = $('#mural');
const filtros = $('#filtros');
let tema = 'Todos';

function montarMural() {
  const fotos = doTema(tema), cheia = estreita.matches ? 1.9 : 2.6;
  // junta fotos até a fileira encher; a última fecha com o convite
  const fileiras = [[]];
  let soma = 0;
  fotos.forEach(f => {
    if (soma >= cheia) { fileiras.push([]); soma = 0; }
    fileiras.at(-1).push(f);
    soma += f.prop;
  });
  if (soma > cheia - .6) { fileiras.push([]); soma = 0; }
  fileiras.at(-1).push({ convite: true, prop: soma ? cheia + .15 - soma : 3.4 });

  mural.replaceChildren(...fileiras.map(linha => {
    const fileira = criar('div', 'fileira');
    linha.forEach(f => {
      const caixa = criar('div'), el = criar(f.convite ? 'a' : 'button', 'obra' + (f.convite ? ' convite' : ''));
      el.style.setProperty('--p', f.prop);
      if (f.convite) {
        el.href = '#contato';
        caixa.textContent = 'A próxima pode ser a sua.';
        el.append(caixa, criar('b', '', 'Seu projeto'), criar('span', '', 'Me chama'));
      } else {
        const img = new Image();
        el.type = 'button';
        el.dataset.rotulo = 'Ampliar';
        img.alt = f.legenda;
        img.sizes = `${Math.round(f.prop * 340)}px`;
        img.srcset = `fotos/${f.arquivo}-p.jpg ${Math.round(Math.min(640, 640 * f.prop))}w, fotos/${f.arquivo}.jpg ${Math.round(Math.min(1800, 1800 * f.prop))}w`;
        img.src = `fotos/${f.arquivo}-p.jpg`;
        caixa.append(img);
        el.append(caixa, criar('b', '', f.tema));
        el.addEventListener('click', () => ampliar(fotos.indexOf(f), fotos));
      }
      fileira.append(el);
    });
    return fileira;
  }));
}
['Todos', ...TEMAS.map(t => t.nome)].forEach(nome => {
  const b = criar('button', '', nome);
  b.type = 'button';
  b.append(criar('sup', '', String(doTema(nome).length)));
  b.setAttribute('aria-pressed', nome === tema);
  b.addEventListener('click', () => {
    tema = nome;
    $$('button', filtros).forEach(o => o.setAttribute('aria-pressed', o === b));
    montarMural();
    if (!semMovimento) mural.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
  });
  filtros.append(b);
});
estreita.addEventListener('change', montarMural);
montarMural();

/* ---------- 5b. Sobre: os títulos somem ao passar por trás do rosto ---------- */
const sobre = $('#v-sobre');
const somem = [$('.abertura h2'), $('.desce'), ...$$('.some')];
sobre.addEventListener('scroll', () => {
  const r = $('.rosto-fixo').getBoundingClientRect(), folga = r.height * .06;
  somem.forEach(el => {
    const e = el.getBoundingClientRect(), dist = Math.max(e.top - r.bottom + folga, r.top + folga - e.bottom);
    el.style.opacity = limitar(dist / 46 + .1, 0, 1);
  });
}, { passive: true });

/* ---------- 6. Palavras gigantes ----------
   Cada par ocupa duas linhas. As letras fogem do mouse e trocam com desfoque. */
const PALAVRAS = [
  ['Produção', 'multimídia'],
  ['Fotografia', 'esportiva'],
  ['Edição', 'de vídeo'],
  ['Cobertura', 'de eventos'],
  ['Criação', 'de conteúdo'],
  ['Retrato', 'e ensaio'],
  ['Direção', 'de luz'],
];
const digita = $('#digita');
const linhas = $$('#palavras > div');
let letras = [], par = 0;

function mostrarPalavras() {
  linhas.forEach((linha, n) => {
    const velha = linha.lastElementChild;
    if (velha) { velha.classList.add('fora'); setTimeout(() => velha.remove(), 1300); }
    const p = criar('p', 'fora');
    [...PALAVRAS[par][n]].forEach(l => {
      const s = criar('span'), i = criar('i', '', l);
      i.style.setProperty('--a', Math.random() * .42 + 's');
      s.append(i);
      p.append(s);
    });
    linha.append(p);
    setTimeout(() => p.classList.remove('fora'), velha ? 260 : 30);
  });
  par = (par + 1) % PALAVRAS.length;
  medirLetras();
}
function medirLetras() {
  // guarda o centro de cada letra parada, para não medir a página a cada quadro
  const m = $('#palavras').getBoundingClientRect(), antigas = new Map(letras.map(l => [l.el, l]));
  letras = $$('#palavras span').map(el => {
    const p = el.offsetParent.getBoundingClientRect(), v = antigas.get(el);
    return { el, x: p.left - m.left + el.offsetLeft + el.offsetWidth / 2, y: p.top - m.top + el.offsetTop + el.offsetHeight / 2, dx: v?.dx || 0, dy: v?.dy || 0, vx: 0, vy: 0 };
  });
}
addEventListener('resize', medirLetras);
document.fonts.ready.then(medirLetras);

const FORCA = 1; // o quanto as letras fogem do mouse: 0 é parado, 2 é bem forte
(function mexerLetras() {
  requestAnimationFrame(mexerLetras);
  if (semMovimento || $('#v-inicio').hidden) return;
  const m = moldura.getBoundingClientRect(), alcance = Math.max(90, innerWidth * .11);
  for (const l of letras) {
    const x = l.x - (mouse.x - m.left), y = l.y - (mouse.y - m.top), d = Math.hypot(x, y) || 1, f = mouse.vivo ? Math.exp(-((d / alcance) ** 2)) : 0;
    l.vx = (l.vx + (x / d * f * alcance * .1 * FORCA - l.dx) * .08) * .78;
    l.vy = (l.vy + (y / d * f * alcance * .16 * FORCA - l.dy) * .08) * .78;
    l.dx += l.vx; l.dy += l.vy;
    if (Math.abs(l.dx) + Math.abs(l.dy) + Math.abs(l.vx) + Math.abs(l.vy) < .02) { if (l.mexeu) { l.el.style.transform = ''; l.mexeu = false; } continue; }
    l.mexeu = true;
    l.el.style.transform = `translate(${l.dx.toFixed(2)}px,${l.dy.toFixed(2)}px) skew(${(l.vx * .8).toFixed(2)}deg,${(l.dx * .16).toFixed(2)}deg)`;
  }
})();

function digitar() {
  const texto = digita.dataset.texto.replace('|', '\n');
  if (semMovimento) { digita.textContent = texto; return; }
  let i = 0;
  digita.classList.add('escrevendo');
  const passo = () => {
    digita.textContent = texto.slice(0, ++i);
    if (i < texto.length) setTimeout(passo, 34);
    else setTimeout(() => digita.classList.remove('escrevendo'), 1400);
  };
  passo();
}
(function carregar() {
  let prontas = 0, visto = 0;
  FOTOS.forEach(f => {
    const img = new Image();
    img.onload = img.onerror = () => { prontas++; };
    img.src = `fotos/${f.arquivo}-p.jpg`;
  });
  const comeco = performance.now();
  let ultimo = comeco;
  const passo = () => {
    // conta o que já chegou de verdade: fotos pequenas e o 3D
    const total = FOTOS.length + 3, feito = prontas + ($('.folha3d') || $('.sem3d') ? 3 : 0), agora = performance.now();
    visto = Math.min(agora - comeco > 7000 ? 100 : feito / total * 100, visto + (agora - ultimo) * .12);
    ultimo = agora;
    digita.textContent = `carregando ${Math.round(visto)}%`;
    if (visto < 100) return requestAnimationFrame(passo);
    icones.classList.add('pronto');
    digitar();
  };
  requestAnimationFrame(passo);
  mostrarPalavras();
  setInterval(() => { if (!document.hidden && !$('#v-inicio').hidden) mostrarPalavras(); }, 3200);
})();

/* ---------- 7. Fotografar: um clique solta uma foto, segurar vira rajada ---------- */
const ar = $('#ar');
const inicio = $('#v-inicio');
let proxima = 0;

function soltarFoto(cx, cy, vx = 0) {
  if (ar.childElementCount > 26) ar.firstChild.remove();
  const f = FOTOS[proxima++ % FOTOS.length], m = moldura.getBoundingClientRect(), img = new Image();
  img.src = `fotos/${f.arquivo}-p.jpg`;
  img.style.left = cx - m.left + 'px';
  img.style.top = cy - m.top + 'px';
  ar.append(img);
  const g = Math.random() * 30 - 15, dx = limitar(vx * 5, -160, 160) + Math.random() * 90 - 45;
  const t = (x, y, r, s) => `translate(-50%,-50%) translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
  img.animate([
    { transform: t(0, 0, 0, .1), opacity: 1, easing: 'cubic-bezier(.2,.9,.25,1.1)' },
    { transform: t(dx * .5, -70, g, 1), opacity: 1, offset: .22, easing: 'ease-in-out' },
    { transform: t(dx * .75, -56, g * 1.2, 1), opacity: 1, offset: .55, easing: 'cubic-bezier(.6,0,.9,.6)' },
    { transform: t(dx, m.height, g * 3, .9), opacity: 1 },
  ], { duration: semMovimento ? 900 : 2300 }).finished.then(() => img.remove(), () => {});
}
const cursor = $('#cursor');
let espera, rajada, houveRajada = false;
addEventListener('pointermove', e => { mouse.vx = e.movementX || 0; mouse.x = e.clientX; mouse.y = e.clientY; mouse.vivo = true; }, { passive: true });

inicio.addEventListener('pointerdown', e => {
  if (e.button || e.target.closest('a, #icones button')) return;
  mouse.x = e.clientX; mouse.y = e.clientY;
  houveRajada = false;
  espera = setTimeout(() => {
    houveRajada = true;
    cursor.classList.add('rajada');
    const tiro = () => soltarFoto(mouse.x, mouse.y, mouse.vx);
    tiro();
    rajada = setInterval(tiro, semMovimento ? 420 : 140);
  }, 300);
  const fim = ev => {
    clearTimeout(espera);
    clearInterval(rajada);
    cursor.classList.remove('rajada');
    removeEventListener('pointerup', fim);
    removeEventListener('pointercancel', fim);
    if (houveRajada || ev.type !== 'pointerup') return;
    soltarFoto(ev.clientX, ev.clientY);
  };
  addEventListener('pointerup', fim);
  addEventListener('pointercancel', fim);
});
inicio.addEventListener('contextmenu', e => { if (!e.target.closest('a')) e.preventDefault(); });

/* ---------- 8. Cursor: uma gota que estica e se solta em bolinhas ---------- */
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.documentElement.classList.add('tem-cursor');
  const traco = $('path', cursor), etiqueta = $('#etiqueta');
  const TAMANHOS = [7.5, 5.6, 4.2, 2.6], FORCA = [.6, .36, .34, .32];
  const bolas = TAMANHOS.map(() => ({ x: mouse.x, y: mouse.y })), e = { x: mouse.x, y: mouse.y };
  let antes = performance.now(), aumento = 1, alvoAumento = 1;
  const circulo = (x, y, r) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0Z`;
  (function quadro(agora) {
    const q = Math.min(3, (agora - antes) / 16.7) || 1;
    antes = agora;
    const v = f => semMovimento ? 1 : 1 - Math.pow(1 - f, q);
    aumento += (alvoAumento - aumento) * v(.2);
    let d = '';
    bolas.forEach((b, i) => {
      const guia = i ? bolas[i - 1] : mouse, r = i ? TAMANHOS[i] : TAMANHOS[0] * aumento;
      b.x += (guia.x - b.x) * v(FORCA[i]); b.y += (guia.y - b.y) * v(FORCA[i]);
      d += circulo(b.x, b.y, r);
      if (!i) return;
      // perto da bola da frente, uma ponte liga as duas; longe, ela se solta
      const R = i === 1 ? TAMANHOS[0] * aumento : TAMANHOS[i - 1], dx = guia.x - b.x, dy = guia.y - b.y, dist = Math.hypot(dx, dy), limite = (R + r) * 1.3;
      if (dist < 1 || dist > limite || dist < R - r) return;
      const nx = -dy / dist, ny = dx / dist, fino = 1 - .45 * (dist / limite) ** 2, P = (x, y, k) => `${(x + nx * k).toFixed(1)} ${(y + ny * k).toFixed(1)}`, mx = (guia.x + b.x) / 2, my = (guia.y + b.y) / 2, m = (R + r) / 2 * fino;
      d += `M${P(guia.x, guia.y, -R * .98)}Q${P(mx, my, -m)} ${P(b.x, b.y, -r * .98)}L${P(b.x, b.y, r * .98)}Q${P(mx, my, m)} ${P(guia.x, guia.y, R * .98)}Z`;
    });
    traco.setAttribute('d', d);
    e.x += (mouse.x - e.x) * v(.11); e.y += (mouse.y - e.y) * v(.11);
    etiqueta.style.transform = `translate(${Math.min(e.x + 24, innerWidth - etiqueta.offsetWidth - 8)}px,${Math.min(e.y + 22, innerHeight - 44)}px)`;
    requestAnimationFrame(quadro);
  })(antes);

  let sobre = 1;
  const olhar = alvo => {
    sobre = alvo.closest?.('a, button, [role=switch]') ? 2.9 : 1;
    alvoAumento = sobre;
    cursor.classList.toggle('some', !!alvo.closest?.('textarea'));
    const rotulo = alvo.closest?.('[data-rotulo]')?.dataset.rotulo;
    if (rotulo) etiqueta.textContent = rotulo;
    etiqueta.classList.toggle('abre', !!rotulo);
  };
  addEventListener('pointerover', ev => { cursor.classList.add('vivo'); olhar(ev.target); });
  addEventListener('hashchange', () => setTimeout(() => olhar(document.elementFromPoint(mouse.x, mouse.y) || document.body), 60));
  document.documentElement.addEventListener('pointerleave', () => { mouse.vivo = false; cursor.classList.remove('vivo'); etiqueta.classList.remove('abre'); });
  addEventListener('pointerdown', () => { alvoAumento = sobre > 1 ? 1.7 : 2.1; });
  addEventListener('pointercancel', () => { alvoAumento = sobre; });
  addEventListener('pointerup', ev => {
    alvoAumento = sobre;
    if (semMovimento) return;
    const o = criar('i', 'onda');
    o.style.left = ev.clientX + 'px';
    o.style.top = ev.clientY + 'px';
    (ampliada.open ? ampliada : document.body).append(o);
    o.addEventListener('animationend', () => o.remove());
  });
}

/* ---------- 9. Tema claro e escuro ---------- */
const raiz = document.documentElement;
const botaoTema = $('#tema');
function pintarTema(tema) {
  raiz.dataset.tema = tema;
  botaoTema.setAttribute('aria-checked', tema === 'escuro');
  $('meta[name=theme-color]').content = tema === 'escuro' ? '#000000' : '#ffffff';
}
pintarTema(raiz.dataset.tema);
botaoTema.addEventListener('click', async () => {
  const tema = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro';
  try { localStorage.setItem('tema', tema); } catch {}
  if (!document.startViewTransition || semMovimento) return pintarTema(tema);
  const r = botaoTema.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  try {
    await document.startViewTransition(() => pintarTema(tema)).ready;
    raiz.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), innerHeight)}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(.5,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
  } catch {}
});

/* ---------- 9b. Som das abas ----------
   Um clique curto feito pelo próprio navegador, sem arquivo de áudio.
   Cada aba tem uma nota. Para mudar o volume, troque VOLUME (0 desliga). */
const VOLUME = .3;
const NOTAS = [523.25, 587.33, 659.25, 783.99, 880, 987.77, 1046.5, 1174.66];
let audio;
function clique(ctx, nota) {
  const t = ctx.currentTime + .005, saida = ctx.createGain();
  saida.gain.value = VOLUME;
  saida.connect(ctx.destination);
  // o estalo do botão
  const n = Math.round(ctx.sampleRate * .014), ruido = ctx.createBuffer(1, n, ctx.sampleRate), d = ruido.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const estalo = ctx.createBufferSource(), filtro = ctx.createBiquadFilter();
  estalo.buffer = ruido;
  filtro.type = 'bandpass'; filtro.frequency.value = 2600; filtro.Q.value = .8;
  estalo.connect(filtro).connect(saida);
  estalo.start(t);
  // a nota, que cai rápido como uma gota
  const tom = ctx.createOscillator(), v = ctx.createGain();
  tom.frequency.setValueAtTime(nota * 1.35, t);
  tom.frequency.exponentialRampToValueAtTime(nota, t + .035);
  v.gain.setValueAtTime(.0001, t);
  v.gain.exponentialRampToValueAtTime(.55, t + .004);
  v.gain.exponentialRampToValueAtTime(.0001, t + .16);
  tom.connect(v).connect(saida);
  tom.start(t); tom.stop(t + .18);
}
function tocar(i) {
  if (!VOLUME) return;
  try {
    audio ??= new AudioContext();
    const nota = NOTAS[i % NOTAS.length];
    audio.state === 'running' ? clique(audio, nota) : audio.resume().then(() => clique(audio, nota)).catch(() => {});
  } catch {}
}
$$('.menu .rola').forEach((a, i) => a.addEventListener('click', () => tocar(i)));
$('.marca').addEventListener('click', () => tocar(0));
$('.chama').addEventListener('click', () => tocar(3));
$$('button', filtros).forEach((b, i) => b.addEventListener('click', () => tocar(i)));

/* ---------- 10. Chat: a mensagem abre pronta no WhatsApp ---------- */
const conversa = $('#conversa');
const mensagem = $('#mensagem');
const ajustar = () => { mensagem.style.height = 'auto'; mensagem.style.height = Math.min(110, mensagem.scrollHeight + 2) + 'px'; };
mensagem.addEventListener('input', ajustar);
mensagem.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#escrever').requestSubmit(); } });
$$('#atalhos button').forEach(b => b.addEventListener('click', () => {
  mensagem.value = `Oi, João! Queria falar sobre ${b.textContent.toLowerCase()}. `;
  ajustar();
  mensagem.focus();
}));
$('#escrever').addEventListener('submit', e => {
  e.preventDefault();
  const texto = mensagem.value.trim();
  if (!texto) return;
  conversa.append(criar('p', 'minha', texto));
  mensagem.value = '';
  ajustar();
  conversa.scrollTop = conversa.scrollHeight;
  setTimeout(() => {
    const link = criar('a', '', 'Enviar pelo WhatsApp');
    link.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
    link.target = '_blank';
    link.rel = 'noopener';
    conversa.append(criar('p', '', 'Fechado! Falta só um toque para ela chegar em mim:'), link);
    conversa.scrollTop = conversa.scrollHeight;
  }, 650);
});
$('#copiar').addEventListener('click', async e => {
  const b = e.currentTarget;
  try {
    await navigator.clipboard.writeText(b.dataset.email);
    b.textContent = 'E-mail copiado';
    setTimeout(() => { b.textContent = b.dataset.email; }, 2000);
  } catch { location.href = 'mailto:' + b.dataset.email; }
});

/* ---------- 11. Dia e hora de Resende, no menu ---------- */
const hora = $('#hora');
const relogio = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
(function marcar() {
  const p = Object.fromEntries(relogio.formatToParts(new Date()).map(x => [x.type, x.value.replace('.', '')]));
  hora.textContent = `${p.weekday[0].toUpperCase() + p.weekday.slice(1)}, ${p.day} ${p.month}, ${p.hour}:${p.minute}`;
  setTimeout(marcar, 60050 - Date.now() % 60000);
})();

addEventListener('hashchange', abrirVista);
abrirVista();
