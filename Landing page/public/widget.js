/**
 * Widget de demostración de Vokali para la web comercial.
 *
 *   <script src="https://TU-DOMINIO/widget.js"
 *           data-vokali-api="https://TU-DOMINIO"
 *           data-vokali-sector="dental"
 *           data-vokali-negocio="Clínica Sonrisa"
 *           data-vokali-modo="launcher"   <!-- launcher | inline -->
 *           defer></script>
 *
 * En modo `inline` se monta dentro de <div id="vokali-demo"></div>.
 *
 * Decisiones que conviene no deshacer:
 *
 * - **Shadow DOM.** Todo el widget vive aislado. Se incrusta en una web ajena cuyos
 *   estilos no controlamos: sin aislamiento, cualquier `* { box-sizing }` o un reset
 *   agresivo del landing lo rompería, y al revés.
 * - **Sin dependencias ni build.** Un fichero que se copia y funciona. Meter React o
 *   una librería de iconos aquí obligaría a mantener un pipeline aparte para algo que
 *   solo tiene que cargar rápido en una landing.
 * - **La voz usa la Web Speech API del navegador**, no ElevenLabs. Una demo pública
 *   conectada a una API de pago es una factura abierta a quien quiera abusar. El
 *   visitante habla y escucha de verdad; el motor de producción es otro y se dice.
 * - **Se avisa cuando la respuesta es simulada.** Si el backend no tiene clave de IA
 *   responde con un guion, y el widget lo marca. Vender como IA lo que no lo es
 *   destruye la confianza justo con quien estás intentando ganártela.
 */
(function () {
  'use strict';

  if (window.__vokaliWidgetCargado) return;
  window.__vokaliWidgetCargado = true;

  const script = document.currentScript || document.querySelector('script[src*="widget.js"]');
  const cfg = {
    api: (script?.dataset.vokaliApi || new URL(script?.src || location.href).origin).replace(/\/$/, ''),
    sector: script?.dataset.vokaliSector || 'dental',
    negocio: script?.dataset.vokaliNegocio || '',
    modo: script?.dataset.vokaliModo || 'launcher',
  };

  const SECTORES = [
    ['dental', 'Clínica dental'], ['medical', 'Consulta médica'], ['beauty', 'Estética'],
    ['physio', 'Fisioterapia'], ['veterinary', 'Veterinaria'], ['hair', 'Peluquería'],
    ['restaurant', 'Restaurante'], ['workshop', 'Taller'], ['generic', 'Otro sector'],
  ];

  const SUGERENCIAS = {
    dental: ['Quiero pedir cita para una limpieza', '¿Cuánto cuesta un blanqueamiento?', '¿Qué horario tenéis?'],
    medical: ['Necesito una consulta esta semana', '¿Atendéis sin cita previa?', 'Quiero cancelar mi cita'],
    beauty: ['¿Tenéis hueco para manicura el viernes?', '¿Cuánto vale una limpieza facial?', '¿Dónde estáis?'],
    physio: ['Me duele la espalda, ¿tenéis hueco?', '¿Cuánto dura una sesión?', '¿Trabajáis con mutuas?'],
    veterinary: ['Mi perro necesita vacuna', '¿Atendéis urgencias?', '¿Cuánto cuesta una revisión?'],
    hair: ['Quiero corte y color el sábado', '¿Cuánto cuesta un tinte?', '¿Hasta qué hora abrís?'],
    restaurant: ['Mesa para 4 el viernes a las 21h', '¿Tenéis menú sin gluten?', '¿Hay terraza?'],
    workshop: ['Necesito cita para la revisión', '¿Cuánto cuesta un cambio de aceite?', '¿Dais coche de sustitución?'],
    generic: ['Quiero pedir una cita', '¿Qué precios tenéis?', '¿Cuál es vuestro horario?'],
  };

  const ICONO = {
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" width="17" height="17"><path d="M17.5 14.4c-.3-.1-1.7-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.7 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.5c.1-.2.2-.3.3-.5 0-.2 0-.4-.1-.5l-.9-2.1c-.2-.5-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1.1 2.8 1.2 3c.1.2 2.1 3.2 5 4.4.7.3 1.2.5 1.7.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.3.2-.7.2-1.2.2-1.3-.1-.2-.3-.2-.5-.3zM12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.4 1.3 4.9L2 22l5.3-1.4C8.7 21.5 10.3 22 12 22c5.5 0 10-4.5 10-10S17.5 2 12 2z"/></svg>',
    voz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" width="17" height="17"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/></svg>',
    enviar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18"><path d="m22 2-7 20-4-9-9-4 20-7z"/></svg>',
    cerrar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" width="18" height="18"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    logo: '<svg viewBox="0 0 32 32" fill="currentColor" width="24" height="24"><circle cx="10" cy="10" r="6.4"/><circle cx="22" cy="10" r="6.4"/><circle cx="10" cy="22" r="6.4"/><circle cx="22" cy="22" r="6.4"/></svg>',
  };

  const CSS = `
  :host { all: initial; }
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
  .wrap { position: fixed; bottom: 24px; right: 24px; z-index: 2147483000; display: flex; flex-direction: column; align-items: flex-end; gap: 14px; }
  .wrap.inline { position: static; align-items: stretch; }

  .launcher { width: 60px; height: 60px; border-radius: 50%; border: 0; cursor: pointer;
    background: linear-gradient(135deg, #6366F1, #A855F7); color: #fff;
    box-shadow: 0 12px 32px -8px rgba(99,102,241,.6); display: flex; align-items: center; justify-content: center;
    transition: transform .2s ease, box-shadow .2s ease; }
  .launcher:hover { transform: scale(1.06); box-shadow: 0 16px 40px -8px rgba(99,102,241,.7); }
  .launcher .pulse { position: absolute; width: 60px; height: 60px; border-radius: 50%;
    background: #6366F1; opacity: .5; animation: pulse 2.4s ease-out infinite; }
  @keyframes pulse { 0% { transform: scale(1); opacity:.45 } 70%,100% { transform: scale(1.9); opacity: 0 } }

  .panel { width: 384px; max-width: calc(100vw - 32px); height: 620px; max-height: calc(100vh - 120px);
    background: #fff; border-radius: 20px; overflow: hidden; display: none; flex-direction: column;
    box-shadow: 0 32px 80px -20px rgba(15,23,42,.32), 0 0 0 1px rgba(15,23,42,.05);
    animation: subir .28s cubic-bezier(.16,1,.3,1); }
  .panel.abierto { display: flex; }
  .wrap.inline .panel { display: flex; width: 100%; height: 600px; box-shadow: 0 20px 50px -12px rgba(99,102,241,.12); }
  @keyframes subir { from { opacity: 0; transform: translateY(16px) scale(.98) } to { opacity: 1; transform: none } }

  .cab { background: linear-gradient(135deg, #4F46E5, #7E22CE); color: #fff; padding: 16px 18px; }
  .cab-top { display: flex; align-items: center; gap: 10px; }
  .cab h3 { font-size: 15px; font-weight: 800; letter-spacing: -.01em; flex: 1; }
  .cab p { font-size: 11.5px; opacity: .82; margin-top: 2px; }
  .x { background: rgba(255,255,255,.16); border: 0; color: #fff; width: 28px; height: 28px;
    border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
  .x:hover { background: rgba(255,255,255,.28); }
  .wrap.inline .x { display: none; }

  .tabs { display: flex; gap: 6px; margin-top: 14px; }
  .tab { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px;
    padding: 8px; border-radius: 10px; border: 0; cursor: pointer; font-size: 12.5px; font-weight: 600;
    background: rgba(255,255,255,.14); color: rgba(255,255,255,.85); transition: all .18s; }
  .tab:hover { background: rgba(255,255,255,.22); }
  .tab.on { background: #fff; color: #4F46E5; }

  .sector { padding: 10px 14px; background: #F8FAFC; border-bottom: 1px solid #EEF2F7;
    display: flex; align-items: center; gap: 8px; }
  .sector label { font-size: 11px; color: #64748B; font-weight: 500; white-space: nowrap; }
  .sector select { flex: 1; padding: 9px 10px; font-size: 12.5px; min-height: 38px; border: 1px solid #E2E8F0;
    border-radius: 8px; background: #fff; color: #0F172A; cursor: pointer; outline: none; }
  .sector select:focus { border-color: #6366F1; }

  .vista { flex: 1; display: none; flex-direction: column; min-height: 0; }
  .vista.on { display: flex; }

  .chat { flex: 1; overflow-y: auto; padding: 16px 14px; background: #F1F5F9; display: flex; flex-direction: column; gap: 8px; }
  .msg { max-width: 82%; padding: 9px 12px; border-radius: 14px; font-size: 13.5px; line-height: 1.45;
    white-space: pre-wrap; word-break: break-word; animation: entra .2s ease; }
  @keyframes entra { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
  .msg.bot { background: #fff; color: #0F172A; align-self: flex-start; border-bottom-left-radius: 4px;
    box-shadow: 0 1px 2px rgba(15,23,42,.08); }
  .msg.yo { background: #6366F1; color: #fff; align-self: flex-end; border-bottom-right-radius: 4px; }
  .hora { font-size: 10px; opacity: .55; margin-top: 3px; text-align: right; }

  .escribiendo { display: flex; gap: 3px; padding: 11px 14px; background: #fff; border-radius: 14px;
    border-bottom-left-radius: 4px; align-self: flex-start; box-shadow: 0 1px 2px rgba(15,23,42,.08); }
  .escribiendo i { width: 6px; height: 6px; border-radius: 50%; background: #94A3B8; animation: bota 1.3s infinite; }
  .escribiendo i:nth-child(2) { animation-delay: .18s } .escribiendo i:nth-child(3) { animation-delay: .36s }
  @keyframes bota { 0%,60%,100% { transform: none; opacity:.4 } 30% { transform: translateY(-5px); opacity:1 } }

  .sug { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 14px 10px; background: #F1F5F9; }
  .sug button { padding: 9px 13px; min-height: 34px; font-size: 12px; border: 1px solid #C7D2FE;
    background: #fff; color: #4F46E5; border-radius: 999px; cursor: pointer; transition: all .15s; }
  .sug button:hover { background: #EEF2FF; border-color: #6366F1; }

  .barra { padding: 10px 12px; background: #fff; border-top: 1px solid #EEF2F7; display: flex; gap: 8px; }
  .barra input { flex: 1; padding: 10px 12px; font-size: 13.5px; border: 1px solid #E2E8F0;
    border-radius: 999px; outline: none; color: #0F172A; }
  .barra input:focus { border-color: #6366F1; }
  .barra button { width: 40px; height: 40px; border-radius: 50%; border: 0; cursor: pointer;
    background: #6366F1; color: #fff; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .barra button:hover { background: #4F46E5; }
  .barra button:disabled { opacity: .45; cursor: not-allowed; }

  @media (max-width: 380px) {
    .sector { padding: 8px 10px; }
    .sector label { font-size: 10.5px; }
    .barra { padding: 8px 10px; gap: 6px; }
    .barra input { font-size: 16px; padding: 10px; }
    .barra button { width: 42px; height: 42px; }
    .tab { padding: 9px 6px; font-size: 12px; }
    .orbe { width: 96px; height: 96px; }
  }

  .voz { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 18px; padding: 26px 22px; background: linear-gradient(165deg, #F8FAFC, #EEF2FF); text-align: center; }
  .orbe { width: 118px; height: 118px; border-radius: 50%; border: 0; cursor: pointer; color: #fff;
    background: linear-gradient(135deg, #6366F1, #A855F7); display: flex; align-items: center; justify-content: center;
    box-shadow: 0 18px 44px -12px rgba(99,102,241,.55); transition: transform .2s; position: relative; }
  .orbe:hover { transform: scale(1.04); }
  .orbe svg { width: 42px; height: 42px; }
  .orbe.escuchando { animation: latir 1.4s ease-in-out infinite; }
  @keyframes latir { 0%,100% { transform: scale(1) } 50% { transform: scale(1.07) } }
  .orbe .aro { position: absolute; inset: -10px; border-radius: 50%; border: 2px solid #A855F7; opacity: 0; }
  .orbe.escuchando .aro { animation: aro 1.6s ease-out infinite; }
  @keyframes aro { 0% { transform: scale(.9); opacity:.7 } 100% { transform: scale(1.35); opacity: 0 } }

  .voz h4 { font-size: 15px; font-weight: 700; color: #0F172A; }
  .voz p { font-size: 12.5px; color: #64748B; line-height: 1.5; max-width: 270px; }
  .transcripcion { width: 100%; background: #fff; border-radius: 12px; padding: 12px 14px; text-align: left;
    font-size: 13px; color: #0F172A; min-height: 76px; max-height: 150px; overflow-y: auto;
    box-shadow: 0 1px 2px rgba(15,23,42,.08); }
  .transcripcion .quien { font-size: 10.5px; font-weight: 700; text-transform: uppercase;
    letter-spacing: .04em; color: #6366F1; margin-bottom: 3px; }
  .transcripcion .linea + .linea { margin-top: 9px; padding-top: 9px; border-top: 1px solid #F1F5F9; }

  .aviso { padding: 8px 14px; font-size: 11px; color: #92400E; background: #FFFBEB;
    border-top: 1px solid #FDE68A; display: none; }
  .aviso.on { display: block; }

  .pie { padding: 9px 14px; background: #fff; border-top: 1px solid #EEF2F7; text-align: center;
    font-size: 10.5px; color: #94A3B8; }
  .pie b { color: #6366F1; font-weight: 700; }
  `;

  const ahora = () => new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

  function construir() {
    const host = document.createElement('div');
    const raiz = host.attachShadow({ mode: 'open' });
    const estilo = document.createElement('style');
    estilo.textContent = CSS;

    const wrap = document.createElement('div');
    wrap.className = 'wrap' + (cfg.modo === 'inline' ? ' inline' : '');
    wrap.innerHTML = `
      <div class="panel${cfg.modo === 'inline' ? ' abierto' : ''}">
        <div class="cab">
          <div class="cab-top">
            ${ICONO.logo}
            <div style="flex:1">
              <h3>Asistente Vokali</h3>
              <p>Pruébalo como si fueras tu cliente</p>
            </div>
            <button class="x" aria-label="Cerrar">${ICONO.cerrar}</button>
          </div>
          <div class="tabs">
            <button class="tab on" data-v="chat">${ICONO.whatsapp} WhatsApp</button>
            <button class="tab" data-v="voz">${ICONO.voz} Voz</button>
          </div>
        </div>

        <div class="sector">
          <label for="vk-sector">Tu sector</label>
          <select id="vk-sector">
            ${SECTORES.map(([k, l]) => `<option value="${k}"${k === cfg.sector ? ' selected' : ''}>${l}</option>`).join('')}
          </select>
        </div>

        <div class="vista on" data-v="chat">
          <div class="chat"></div>
          <div class="sug"></div>
          <div class="barra">
            <input type="text" placeholder="Escribe como lo haría tu cliente…" maxlength="500" />
            <button class="enviar" aria-label="Enviar">${ICONO.enviar}</button>
          </div>
        </div>

        <div class="vista" data-v="voz">
          <div class="voz">
            <button class="orbe" aria-label="Hablar"><span class="aro"></span>${ICONO.voz}</button>
            <div>
              <h4 class="voz-titulo">Pulsa y habla</h4>
              <p class="voz-texto">Di algo como «quiero pedir cita para el jueves». El asistente te responderá en voz alta.</p>
            </div>
            <div class="transcripcion"><p style="color:#94A3B8;font-size:12.5px">La conversación aparecerá aquí.</p></div>
          </div>
        </div>

        <div class="aviso"></div>
        <div class="pie">Demostración de <b>Vokali</b> · no se guarda ninguna conversación</div>
      </div>
      ${cfg.modo === 'inline' ? '' : `<button class="launcher" aria-label="Abrir demo"><span class="pulse"></span>${ICONO.logo}</button>`}
    `;

    raiz.append(estilo, wrap);
    return { host, raiz, wrap };
  }

  function iniciar() {
    const { host, raiz, wrap } = construir();
    (cfg.modo === 'inline' ? (document.getElementById('vokali-demo') || document.body) : document.body).appendChild(host);

    const $ = (s) => raiz.querySelector(s);
    const panel = $('.panel');
    const chat = $('.chat');
    const sug = $('.sug');
    const input = $('.barra input');
    const btnEnviar = $('.enviar');
    const selSector = $('#vk-sector');
    const aviso = $('.aviso');
    const orbe = $('.orbe');
    const transcripcion = $('.transcripcion');

    let sesion = '';
    let ocupado = false;

    // ── Chat ────────────────────────────────────────────────────────────────
    function pinta(texto, quien) {
      const d = document.createElement('div');
      d.className = 'msg ' + quien;
      d.innerHTML = `${texto.replace(/[<>]/g, (c) => ({ '<': '&lt;', '>': '&gt;' }[c]))}<div class="hora">${ahora()}</div>`;
      chat.appendChild(d);
      chat.scrollTop = chat.scrollHeight;
      return d;
    }

    function sugerencias() {
      const lista = SUGERENCIAS[selSector.value] || SUGERENCIAS.generic;
      sug.innerHTML = lista.map((t) => `<button>${t}</button>`).join('');
      sug.querySelectorAll('button').forEach((b) => {
        b.onclick = () => { input.value = b.textContent; enviar(); };
      });
    }

    async function enviar() {
      const texto = input.value.trim();
      if (!texto || ocupado) return;
      ocupado = true;
      btnEnviar.disabled = true;
      input.value = '';
      sug.innerHTML = '';
      pinta(texto, 'yo');

      const esperando = document.createElement('div');
      esperando.className = 'escribiendo';
      esperando.innerHTML = '<i></i><i></i><i></i>';
      chat.appendChild(esperando);
      chat.scrollTop = chat.scrollHeight;

      try {
        const r = await fetch(cfg.api + '/api/public/demo/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: texto, sector: selSector.value,
            business_name: cfg.negocio, session_id: sesion,
          }),
        });
        const d = await r.json();
        esperando.remove();

        if (!r.ok) {
          pinta(d.detail || 'No he podido responder ahora mismo. Inténtalo en un momento.', 'bot');
        } else {
          sesion = d.session_id || sesion;
          pinta(d.reply, 'bot');
          aviso.classList.toggle('on', Boolean(d.simulated));
          if (d.simulated) {
            aviso.textContent = 'Respuesta de ejemplo: esta demo está sin conectar al motor de IA. '
              + 'Con él activo, el asistente entiende cualquier frase.';
          }
        }
      } catch {
        esperando.remove();
        pinta('No he podido conectar con el asistente. Revisa tu conexión.', 'bot');
      } finally {
        ocupado = false;
        btnEnviar.disabled = false;
        input.focus();
        if (!chat.querySelector('.msg')) sugerencias();
      }
    }

    btnEnviar.onclick = enviar;
    input.onkeydown = (e) => { if (e.key === 'Enter') enviar(); };

    function saludo() {
      chat.innerHTML = '';
      const nombre = cfg.negocio || 'tu negocio';
      pinta(`¡Hola! Soy el asistente de ${nombre}. Puedo darte cita, consultar precios y horarios, `
        + 'o cancelar una reserva. ¿Qué necesitas?', 'bot');
      sugerencias();
    }

    selSector.onchange = () => { sesion = ''; aviso.classList.remove('on'); saludo(); };

    // ── Pestañas ────────────────────────────────────────────────────────────
    raiz.querySelectorAll('.tab').forEach((t) => {
      t.onclick = () => {
        raiz.querySelectorAll('.tab').forEach((x) => x.classList.toggle('on', x === t));
        raiz.querySelectorAll('.vista').forEach((v) => v.classList.toggle('on', v.dataset.v === t.dataset.v));
        if (t.dataset.v !== 'voz') pararVoz();
      };
    });

    // ── Voz ─────────────────────────────────────────────────────────────────
    const Reconocimiento = window.SpeechRecognition || window.webkitSpeechRecognition;
    const sintesis = window.speechSynthesis;
    let rec = null;
    let escuchando = false;

    function lineaVoz(quien, texto) {
      if (transcripcion.querySelector('p')) transcripcion.innerHTML = '';
      const d = document.createElement('div');
      d.className = 'linea';
      d.innerHTML = `<div class="quien">${quien}</div><div>${texto}</div>`;
      transcripcion.appendChild(d);
      transcripcion.scrollTop = transcripcion.scrollHeight;
    }

    function hablar(texto) {
      if (!sintesis) return;
      sintesis.cancel();
      const u = new SpeechSynthesisUtterance(texto);
      u.lang = 'es-ES';
      u.rate = 1.02;
      u.pitch = 1.05;
      // Se prefiere una voz española del sistema; si no hay, la que toque
      const vs = sintesis.getVoices().filter((v) => v.lang?.startsWith('es'));
      if (vs.length) u.voice = vs.find((v) => /female|mujer|mónica|monica|elvira/i.test(v.name)) || vs[0];
      sintesis.speak(u);
    }

    function pararVoz() {
      if (rec && escuchando) { try { rec.stop(); } catch {} }
      escuchando = false;
      orbe.classList.remove('escuchando');
      if (sintesis) sintesis.cancel();
    }

    if (!Reconocimiento) {
      $('.voz-titulo').textContent = 'Tu navegador no reconoce voz';
      $('.voz-texto').textContent = 'El reconocimiento de voz funciona en Chrome, Edge y Safari. '
        + 'Mientras tanto, prueba la demo de WhatsApp: es el mismo asistente.';
      orbe.style.opacity = '.45';
      orbe.style.cursor = 'not-allowed';
    } else {
      orbe.onclick = () => {
        if (escuchando) { pararVoz(); return; }
        rec = new Reconocimiento();
        rec.lang = 'es-ES';
        rec.interimResults = false;
        rec.maxAlternatives = 1;

        rec.onstart = () => {
          escuchando = true;
          orbe.classList.add('escuchando');
          $('.voz-titulo').textContent = 'Te escucho…';
          $('.voz-texto').textContent = 'Habla con normalidad. Pulsa otra vez para parar.';
        };

        rec.onresult = async (e) => {
          const dicho = e.results[0][0].transcript;
          lineaVoz('Tú', dicho);
          $('.voz-titulo').textContent = 'Pensando…';
          $('.voz-texto').textContent = '';
          try {
            const r = await fetch(cfg.api + '/api/public/demo/chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                message: dicho, sector: selSector.value,
                business_name: cfg.negocio, session_id: sesion,
              }),
            });
            const d = await r.json();
            const texto = r.ok ? d.reply : 'Ahora mismo no puedo responder.';
            if (r.ok) sesion = d.session_id || sesion;
            lineaVoz('Asistente', texto);
            hablar(texto);
            aviso.classList.toggle('on', Boolean(d.simulated));
            if (d.simulated) {
              aviso.textContent = 'Respuesta de ejemplo. La voz que oyes es la del navegador; '
                + 'en producción se usa una voz natural de estudio.';
            }
          } catch {
            lineaVoz('Asistente', 'No he podido conectar.');
          }
          $('.voz-titulo').textContent = 'Pulsa y habla';
          $('.voz-texto').textContent = 'Puedes seguir la conversación: recuerda lo que le has dicho.';
        };

        rec.onerror = (e) => {
          pararVoz();
          $('.voz-titulo').textContent = e.error === 'not-allowed' ? 'Micrófono bloqueado' : 'No te he oído';
          $('.voz-texto').textContent = e.error === 'not-allowed'
            ? 'Da permiso al micrófono en la barra del navegador para probar la voz.'
            : 'Inténtalo otra vez y habla un poco más alto.';
        };

        rec.onend = () => { escuchando = false; orbe.classList.remove('escuchando'); };

        try { rec.start(); } catch { pararVoz(); }
      };
    }

    // ── Apertura y cierre ───────────────────────────────────────────────────
    const launcher = $('.launcher');
    if (launcher) {
      launcher.onclick = () => {
        panel.classList.toggle('abierto');
        if (panel.classList.contains('abierto')) {
          if (!chat.querySelector('.msg')) saludo();
          setTimeout(() => input.focus(), 250);
        } else pararVoz();
      };
      $('.x').onclick = () => { panel.classList.remove('abierto'); pararVoz(); };
    }

    if (cfg.modo === 'inline') saludo();

    // Las voces del navegador se cargan de forma diferida en algunos navegadores
    if (sintesis) sintesis.onvoiceschanged = () => {};

    window.VokaliWidget = {
      abrir: () => { panel.classList.add('abierto'); if (!chat.querySelector('.msg')) saludo(); },
      cerrar: () => { panel.classList.remove('abierto'); pararVoz(); },
      sector: (s) => { selSector.value = s; selSector.onchange(); },
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
