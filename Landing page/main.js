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

    // 5. FORMULARIO DEL FOUNDERS CLUB
    //
    // Dirección ABSOLUTA del backend, no relativa. Esta web va a vivir en su propio
    // dominio y el backend en otro: con una ruta relativa el formulario pediría
    // /api/public/waitlist al servidor de la web, que no tiene API, y cada alta se
    // perdería con un 404. El endpoint acepta origen cruzado justo para esto.
    //
    // Si el backend cambia de dirección, se cambia aquí y en el data-vokali-api del
    // <script> del widget, al final de index.html.
    const API = window.VOKALI_API || 'https://leadmedix.onrender.com';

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
