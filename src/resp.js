document.addEventListener('DOMContentLoaded', function(){
    const btn = document.querySelector('#navBtn');
    const icon = document.querySelector('#navMenu');
    const loader = document.querySelector('.preloader');
    const header = document.querySelector('#intro-section h1');
    const intro = document.querySelector('#intro-section p');
    const projectsContainer = document.querySelector('#projects');
    const projectsToggle = document.querySelector('#projects-title');
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Preloader and Hero entrance sequence (with fallbacks so slow CDNs or disabled motion never hide hero text)
    let loaderHandled = false;
    let heroRevealed = false;
    let introRevealed = false;
    let loadTimer;
    let loaderEndTimer;
    let introTimer;

    const revealIntro = () => {
        if (introRevealed) return;
        introRevealed = true;
        clearTimeout(introTimer);
        if (intro) {
            intro.classList.add('intro-animation');
        }
    };

    const revealHero = () => {
        if (heroRevealed) return;
        heroRevealed = true;
        if (header) {
            header.classList.add('h-animation');
            if (prefersReducedMotion) {
                revealIntro();
            } else {
                header.addEventListener('animationend', revealIntro, { once: true });
                introTimer = setTimeout(revealIntro, 700);
            }
        } else {
            revealIntro();
        }
    };

    const hideLoader = () => {
        if (loaderHandled) return;
        loaderHandled = true;
        clearTimeout(loadTimer);

        if (!loader) {
            revealHero();
            return;
        }

        if (prefersReducedMotion) {
            if (loader.parentNode) {
                loader.parentNode.removeChild(loader);
            }
            revealHero();
            return;
        }

        loader.classList.add('preloader-hidden');
        const finishLoader = () => {
            clearTimeout(loaderEndTimer);
            if (loader.parentNode) {
                loader.parentNode.removeChild(loader);
            }
            revealHero();
        };
        loader.addEventListener('transitionend', finishLoader, { once: true });
        loaderEndTimer = setTimeout(finishLoader, 750);
    };

    if (document.readyState === 'complete') {
        hideLoader();
    } else {
        window.addEventListener('load', hideLoader, { once: true });
        loadTimer = setTimeout(hideLoader, 2500);
    }

    // 2. Hamburger icon state handler (pure class toggling - preserves DOM)
    const updateNavIcon = () => {
        if (!btn || !icon) return;
        if (btn.checked) {
            icon.classList.add('nav-open');
        } else {
            icon.classList.remove('nav-open');
            if (projectsContainer) {
                projectsContainer.classList.remove('dropdown-open');
            }
        }
    };

    if (btn) {
        btn.addEventListener('change', updateNavIcon);
        updateNavIcon();
    }

    // 3. Mobile Projects dropdown accordion toggle
    if (projectsToggle && projectsContainer) {
        projectsToggle.addEventListener('click', (e) => {
            // Only handle click accordion on mobile viewports
            if (window.innerWidth <= 768) {
                e.preventDefault();
                e.stopPropagation();
                const isOpen = projectsContainer.classList.toggle('dropdown-open');
                projectsToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            }
        });
    }

    // 4. Auto-close mobile drawer when any navigation link is clicked
    const navLinks = document.querySelectorAll('#navigation a');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (btn && btn.checked) {
                btn.checked = false;
                updateNavIcon();
            }
        });
    });

    // 5. Close mobile navigation if user taps outside
    document.addEventListener('click', (e) => {
        if (btn && btn.checked) {
            const headerEl = document.querySelector('header');
            if (headerEl && !headerEl.contains(e.target)) {
                btn.checked = false;
                updateNavIcon();
            }
        }
    });
});
