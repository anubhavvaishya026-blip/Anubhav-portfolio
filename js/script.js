document.addEventListener("DOMContentLoaded", () => {
    const menuBtn = document.querySelector(".menu-btn");
    const navLinks = document.querySelector("nav ul");

    if (menuBtn && navLinks) {
        const closeMenu = () => {
            navLinks.classList.remove("active");
            menuBtn.setAttribute("aria-expanded", "false");
        };
        menuBtn.addEventListener("click", () => {
            const isOpen = navLinks.classList.toggle("active");
            menuBtn.setAttribute("aria-expanded", String(isOpen));
        });
        navLinks.addEventListener("click", (event) => {
            if (event.target.closest("a")) closeMenu();
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeMenu();
        });
    }

    const themeBtn = document.getElementById("themeBtn");
    const setTheme = (theme) => {
        const isDark = theme === "dark";
        document.documentElement.classList.toggle("dark-mode", isDark);
        if (themeBtn) {
            themeBtn.textContent = isDark ? "☀️" : "🌙";
            themeBtn.setAttribute("aria-pressed", String(isDark));
        }
    };
    setTheme(localStorage.getItem("theme") === "dark" ? "dark" : "light");
    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            const nextTheme = document.documentElement.classList.contains("dark-mode") ? "light" : "dark";
            localStorage.setItem("theme", nextTheme);
            setTheme(nextTheme);
        });
    }

    const scrollTopBtn = document.querySelector(".scroll-top");
    if (scrollTopBtn) {
        const updateScrollTop = () => {
            scrollTopBtn.classList.toggle("is-visible", window.scrollY > 500);
        };
        window.addEventListener("scroll", updateScrollTop, { passive: true });
        updateScrollTop();
        scrollTopBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    if (document.body.classList.contains("single-page")) {
        const sections = Array.from(document.querySelectorAll("main > section[id]"));
        const sectionLinks = Array.from(document.querySelectorAll('nav a[href^="#"]'));
        const updateCurrentSection = () => {
            const marker = window.innerHeight * 0.35;
            let current = sections[0];
            for (const section of sections) {
                if (section.getBoundingClientRect().top <= marker) current = section;
            }
            sectionLinks.forEach((link) => {
                if (link.hash === `#${current.id}`) link.setAttribute("aria-current", "location");
                else link.removeAttribute("aria-current");
            });
        };
        window.addEventListener("scroll", updateCurrentSection, { passive: true });
        window.addEventListener("resize", updateCurrentSection);
        updateCurrentSection();

        const revealTargets = document.querySelectorAll(
            "main > section, .skill-card, .project-item, .resume-block"
        );
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduceMotion || !("IntersectionObserver" in window)) {
            revealTargets.forEach((element) => element.classList.add("is-visible"));
        } else {
            const revealObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                });
            }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
            revealTargets.forEach((element) => {
                element.classList.add("reveal");
                revealObserver.observe(element);
            });
        }
    }

    const contactForm = document.getElementById("contactForm");
    if (!contactForm) return;
    contactForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const formMessage = document.getElementById("formMessage");
        const fields = [
            ["name", "Please enter your name."],
            ["email", "Please enter your email."],
            ["subject", "Please enter a subject."],
            ["message", "Please enter your message."]
        ];
        for (const [id, error] of fields) {
            const field = document.getElementById(id);
            if (!field.value.trim()) {
                formMessage.textContent = error;
                formMessage.className = "error";
                field.focus();
                return;
            }
        }
        const email = document.getElementById("email").value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            formMessage.textContent = "Please enter a valid email address.";
            formMessage.className = "error";
            document.getElementById("email").focus();
            return;
        }
        const submitButton = contactForm.querySelector('button[type="submit"]');
        formMessage.textContent = "Sending your message…";
        formMessage.className = "";
        if (submitButton) submitButton.disabled = true;

        fetch(contactForm.action, {
            method: "POST",
            body: new FormData(contactForm),
            headers: { Accept: "application/json" }
        }).then((response) => {
            if (!response.ok) throw new Error("Message could not be sent.");
            formMessage.textContent = "Thanks! Your message has been sent.";
            formMessage.className = "success";
            contactForm.reset();
        }).catch(() => {
            formMessage.textContent = "Sorry, your message could not be sent. Please try again or email me directly.";
            formMessage.className = "error";
        }).finally(() => {
            if (submitButton) submitButton.disabled = false;
        });
    });
});
