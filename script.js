console.log("%c ASYNCO CRAFT v1.21", "background: #fff; color: #000; font-size: 24px; padding: 10px; border-radius: 5px;");

const clickSound = new Audio("data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU");
clickSound.volume = 0.2;

window.addEventListener("load", () => {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
    }

    const tl = gsap.timeline({
        onComplete: () => {
            initWebsiteLogic();
        }
    });

    tl.to(".loader-line", { height: "100%", duration: 0.8, ease: "power2.inOut" })
      .to(".loader-text", { opacity: 0, duration: 0.2 })
      .to(".loader-line", { opacity: 0, duration: 0.2 })
      .to(".curtain-left", { x: "-100%", duration: 1, ease: "expo.inOut" }, "open")
      .to(".curtain-right", { x: "100%", duration: 1, ease: "expo.inOut" }, "open")
      .set(".loader", { display: "none" });

    initCursor();
});

function initWebsiteLogic() {
    if (typeof Lenis !== 'undefined') {
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smooth: true
        });
        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
    }

    const sections = document.querySelectorAll('.stream-section');
    sections.forEach((section) => {
        ScrollTrigger.create({
            trigger: section,
            start: "top 60%", 
            end: "bottom 60%",
            onEnter: () => updateSidebar(section.dataset.index, section.dataset.name),
            onEnterBack: () => updateSidebar(section.dataset.index, section.dataset.name),
        });
    });
    ScrollTrigger.refresh();

    gsap.utils.toArray('.reveal').forEach(elem => {
        gsap.fromTo(elem, 
            { y: 50, opacity: 0 },
            {
                scrollTrigger: {
                    trigger: elem,
                    start: "top 85%"
                },
                y: 0, opacity: 1, duration: 1, ease: "power3.out"
            }
        );
    });

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        
        const x = document.getElementById('coord-x');
        const y = document.getElementById('coord-y');
        const z = document.getElementById('coord-z');
        if(x) x.innerText = Math.floor(124 + scrollY * 0.5);
        if(y) y.innerText = Math.floor(64 + scrollY * 0.1);
        if(z) z.innerText = Math.floor(-402 + scrollY * 0.8);

        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        const progressBar = document.querySelector(".progress-bar");
        if(progressBar) progressBar.style.width = scrolled + "%";

        const toTopBtn = document.querySelector('.to-top');
        if(toTopBtn) {
            if (window.scrollY > 800) {
                toTopBtn.classList.add('active');
            } else {
                toTopBtn.classList.remove('active');
            }
        }
    });

    checkServerStatus();       
    setInterval(checkServerStatus, 60000); 
    
    initMagneticButtons();
}

function initMagneticButtons() {
    const magnets = document.querySelectorAll('.tg-banner, .copy-btn, .to-top');

    magnets.forEach((magnet) => {
        magnet.addEventListener('mousemove', (e) => {
            const rect = magnet.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            gsap.to(magnet, {
                x: x * 0.2,
                y: y * 0.2,
                duration: 0.3,
                ease: "power2.out"
            });
        });

        magnet.addEventListener('mouseleave', () => {
            gsap.to(magnet, {
                x: 0,
                y: 0,
                duration: 0.8,
                ease: "elastic.out(1, 0.3)"
            });
        });
    });
}

function checkServerStatus() {
    const serverIP = "asynco.ru"; 
    
    const statusText = document.querySelector('.ping-text');
    const statusDot = document.querySelector('.dot');
    const tpsVal = document.getElementById('tps-val');

    fetch(`https://api.mcsrvstat.us/3/${serverIP}`)
        .then(response => response.json())
        .then(data => {
            if (data.online) {
                statusText.innerText = `:: ${data.players.online} ONLINE`;
                statusDot.style.background = "#0f0";
                statusDot.style.boxShadow = "0 0 5px #0f0";
                if(tpsVal) tpsVal.innerText = "20.0"; 
            } else {
                statusText.innerText = ":: OFFLINE";
                statusDot.style.background = "#f00";
                statusDot.style.boxShadow = "0 0 5px #f00";
                if(tpsVal) tpsVal.innerText = "0.0";
            }
        })
        .catch(err => {
            console.error("Status API Error:", err);
            statusText.innerText = ":: ERROR";
        });
}

function updateSidebar(num, name) {
    const numDisplay = document.getElementById('current-section');
    const nameDisplay = document.getElementById('section-name');
    
    if (numDisplay && numDisplay.innerText !== num) {
        clickSound.currentTime = 0;
        clickSound.play().catch(() => {});

        gsap.to([numDisplay, nameDisplay], { opacity: 0, duration: 0.1, onComplete: () => {
            numDisplay.innerText = num;
            nameDisplay.innerText = name;
            gsap.to([numDisplay, nameDisplay], { opacity: 1, duration: 0.1 });
        }});
        gsap.fromTo(numDisplay, { color: "#fff" }, { color: "#222", duration: 0.5 });
    }
}

function initCursor() {
    const cursor = document.getElementById('cursor-big');
    let isVisible = false;

    window.addEventListener('mousemove', (e) => {
        if (!isVisible) {
            gsap.to(cursor, { opacity: 1, duration: 0.3 });
            isVisible = true;
        }
        gsap.to(cursor, { 
            x: e.clientX, y: e.clientY, duration: 0.1 
        });
    });

    const hoverables = document.querySelectorAll('a, button, .feature-row, .join-box, .tg-banner, .to-top');
    hoverables.forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
    });

    const copyBtn = document.getElementById('copy-btn');
    if(copyBtn) {
        copyBtn.addEventListener('click', function() {
            const ipToCopy = "asynco.ru";
            navigator.clipboard.writeText(ipToCopy);
            
            const span = this.querySelector('span');
            const oldText = span.innerText;
            span.innerText = "COPIED!";
            this.style.background = "#fff";
            this.style.color = "#000";
            
            setTimeout(() => {
                span.innerText = oldText;
                this.style.background = "transparent";
                this.style.color = "#e0e0e0";
            }, 2000);
        });
    }
}