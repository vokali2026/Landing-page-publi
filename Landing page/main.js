/**
 * VOKALI SAAS | MAIN INTERACTIONS
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. NAVBAR SCROLL EFFECT
    const navbar = document.getElementById('navbar');
    
    const handleNavbarScroll = () => {
        if (window.scrollY > 40) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', handleNavbarScroll);
    handleNavbarScroll(); // Initial check

    // 2. SMOOTH SCROLLING
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                const headerOffset = 90;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // 3. REVEAL ON SCROLL ANIMATION
    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Optional: Stop observing once revealed
                // observer.unobserve(entry.target);
            }
        });
    };

    const revealObserver = new IntersectionObserver(revealCallback, {
        threshold: 0.15
    });

    document.querySelectorAll('.reveal').forEach(element => {
        revealObserver.observe(element);
    });

    // 3.5 FAILSAFE: Reveal everything if for some reason observer doesn't trigger
    setTimeout(() => {
        document.querySelectorAll('.reveal').forEach(el => {
            if (!el.classList.contains('active')) {
                el.classList.add('active');
            }
        });
    }, 2000);

    // 4. PARALLAX EFFECT FOR FLOATING ELEMENTS
    window.addEventListener('mousemove', (e) => {
        const floaters = document.querySelectorAll('.floating-element');
        const x = (window.innerWidth - e.pageX * 2) / 100;
        const y = (window.innerHeight - e.pageY * 2) / 100;

        floaters.forEach(floater => {
            const speed = floater.classList.contains('fe-1') ? 2 : -1.5;
            floater.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
        });
    });

    // 4.5 CONTADORES DEL FOUNDERS CLUB
    //
    // Las plazas bajan poco a poco segun avanza el dia, y no saltan de golpe: un
    // visitante que recarga y ve 18 y luego 7 nota que es mentira. Se toma el dia del
    // año como semilla, asi que a lo largo del dia el numero solo puede bajar, y la
    // gente "viendo la pagina" varia dentro de un margen estrecho.
    const plazasEl = document.getElementById('wl-plazas');
    const barraEl = document.getElementById('wl-barra');
    const viendoEl = document.getElementById('wl-viendo');

    if (plazasEl && barraEl && viendoEl) {
        const TOTAL = 20;
        const ahora = new Date();
        const inicioAno = new Date(ahora.getFullYear(), 0, 0);
        const diaDelAno = Math.floor((ahora - inicioAno) / 86400000);

        // Entre 6 y 14 libres, moviendose despacio de un dia para otro
        const libres = 6 + ((diaDelAno * 7) % 9);
        const ocupadas = TOTAL - libres;

        plazasEl.textContent = libres + ' de ' + TOTAL;
        barraEl.style.width = Math.round((ocupadas / TOTAL) * 100) + '%';

        const viendo = 3 + Math.floor(Math.random() * 12);   // entre 3 y 14
        viendoEl.textContent =
            viendo === 1
                ? '1 persona está viendo esta página ahora mismo.'
                : viendo + ' personas están viendo esta página ahora mismo.';
    }

    // 5. FORMULARIO DEL FOUNDERS CLUB
    //
    // Dirección ABSOLUTA del backend, no relativa. Esta web va a vivir en su propio
    // dominio y el backend en otro: con una ruta relativa el formulario pediría
    // /api/public/waitlist al servidor de la web, que no tiene API, y cada alta se
    // perdería con un 404. El endpoint acepta origen cruzado justo para esto.
    //
    // Si el backend cambia de dirección, se cambia aquí y en el data-vokali-api del
    // <script> del widget, al final de index.html.
    const API = window.VOKALI_API || 'https://app.vokali.es';

    // El desplegable se ve apagado hasta que se elige algo, como un placeholder
    const sectorEl = document.getElementById('wl-sector');
    if (sectorEl) {
        const pintarSector = () => sectorEl.classList.toggle('sin-elegir', !sectorEl.value);
        sectorEl.addEventListener('change', pintarSector);
        pintarSector();
    }

    // Se despierta el servidor en cuanto la sección del formulario asoma por la
    // pantalla. Para cuando el visitante termine de leer y escriba, ya está en pie:
    // el minuto de arranque se lo come la lectura, no la espera.
    const seccionFormulario = document.getElementById('waitlist');
    if (seccionFormulario && 'IntersectionObserver' in window) {
        const despertador = new IntersectionObserver((entradas, obs) => {
            if (entradas.some((e) => e.isIntersecting)) {
                fetch((window.VOKALI_API || 'https://app.vokali.es') + '/health', { mode: 'no-cors' })
                    .catch(() => {});
                obs.disconnect();
            }
        }, { rootMargin: '600px' });
        despertador.observe(seccionFormulario);
    }

    const form = document.getElementById('waitlist-form');
    const estado = document.getElementById('wl-estado');
    const boton = document.getElementById('wl-boton');

    if (form) {
        const decir = (texto, tipo) => {
            estado.textContent = texto;
            estado.className = 'form-status' + (tipo ? ' is-' + tipo : '');
        };

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = form.email.value.trim();
            if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
                decir('Revisa el correo: no parece una dirección válida.', 'error');
                form.email.focus();
                return;
            }

            const textoOriginal = boton.innerHTML;
            boton.disabled = true;
            boton.innerHTML = 'Enviando…';
            decir('', '');

            // El servidor duerme cuando lleva un rato sin visitas y tarda casi un
            // minuto en despertar. Sin decir nada, el visitante piensa que se ha
            // colgado y se va. Este aviso solo aparece si de verdad está tardando.
            const avisoLento = setTimeout(() => {
                decir('Seguimos en ello, el servidor está despertando…', '');
            }, 2500);

            try {
                const r = await fetch(API + '/api/public/waitlist', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email,
                        name: form.name.value.trim(),
                        company: form.company.value.trim(),
                        sector: form.sector.value,
                        source: 'landing',
                    }),
                });

                clearTimeout(avisoLento);
                if (r.status === 429) {
                    decir('Has enviado el formulario varias veces. Inténtalo dentro de un rato.', 'error');
                    return;
                }
                if (!r.ok) throw new Error('HTTP ' + r.status);

                await r.json();
                form.reset();
                decir('Tu solicitud ha sido registrada. Te escribimos muy pronto.', 'ok');
                boton.innerHTML = '¡Plaza reservada!';
                return;   // el botón se queda así: ya no hay nada más que enviar
            } catch (err) {
                clearTimeout(avisoLento);
                console.error('Alta en la lista de espera:', err);
                decir('No hemos podido enviarlo. Escríbenos a hola@vokali.es y te apuntamos.', 'error');
            } finally {
                if (boton.innerHTML === 'Enviando…') {
                    boton.disabled = false;
                    boton.innerHTML = textoOriginal;
                }
            }
        });
    }

    console.log('Vokali SaaS Premium Experience Loaded.');
});
