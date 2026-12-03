/**
 * Harshvardhan — Light Engineering Portfolio Interactions
 */

function initPortfolio() {
    initNavigation();
    initScrollProgress();
    initBackgroundAnimation();
    initReveal();
    initCardSheen();
    initDelegatedInteractions();
    initContactForm();
    initBackToTop();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPortfolio);
} else {
    initPortfolio();
}

/* --------------------------------------------------------------------------
   1. Navigation & Mobile Drawer
   -------------------------------------------------------------------------- */
function initNavigation() {
    const hamburger = document.getElementById("hamburgerBtn");
    const navMenu = document.getElementById("navMenu");
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll("section[id]");

    if (hamburger && navMenu) {
        hamburger.addEventListener("click", () => {
            const isOpen = navMenu.classList.toggle("open");
            hamburger.classList.toggle("is-open", isOpen);
            hamburger.setAttribute("aria-expanded", String(isOpen));
        });

        navLinks.forEach((link) => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("open");
                hamburger.classList.remove("is-open");
                hamburger.setAttribute("aria-expanded", "false");
            });
        });
    }

    const updateActiveNav = () => {
        const scrollPos = window.scrollY + 130;
        let matched = false;
        sections.forEach((section) => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute("id");
            const activeLink = document.querySelector(`.nav-link[href="#${id}"]`);

            if (activeLink && scrollPos >= top && scrollPos < top + height) {
                navLinks.forEach((item) => item.classList.remove("active"));
                activeLink.classList.add("active");
                matched = true;
            }
        });
        if (!matched) {
            navLinks.forEach((item) => item.classList.remove("active"));
        }
    };

    window.addEventListener("scroll", updateActiveNav, { passive: true });
    updateActiveNav();
}

/* --------------------------------------------------------------------------
   1B. Scroll Reading Progress Line
   -------------------------------------------------------------------------- */
function initScrollProgress() {
    const bar = document.getElementById("scrollProgress");
    if (!bar) return;

    let ticking = false;
    const updateProgress = () => {
        const doc = document.documentElement;
        const maxScroll = doc.scrollHeight - window.innerHeight;
        const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
        bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
        ticking = false;
    };

    window.addEventListener(
        "scroll",
        () => {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(updateProgress);
            }
        },
        { passive: true }
    );
    updateProgress();
}

/* --------------------------------------------------------------------------
   2. Progressive Below-the-Fold Reveal with Subtle Stagger
   -------------------------------------------------------------------------- */
function initReveal() {
    const elements = document.querySelectorAll(".reveal");
    if (!elements.length || !("IntersectionObserver" in window)) return;

    // Assign tight 45ms stagger to sibling cards in grids/lists
    const gridContainers = document.querySelectorAll(".skills-grid, .projects-grid, .certs-grid, .edu-list");
    gridContainers.forEach((container) => {
        const items = container.querySelectorAll(".reveal");
        items.forEach((item, idx) => {
            item.style.setProperty("--reveal-delay", `${Math.min(idx * 45, 225)}ms`);
        });
    });

    const viewportBottom = window.innerHeight || document.documentElement.clientHeight;
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.05, rootMargin: "40px 0px 40px 0px" }
    );

    elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top > viewportBottom) {
            el.classList.add("will-animate");
            observer.observe(el);
        }
    });
}

/* --------------------------------------------------------------------------
   2B. Fine-Pointer Brushed Surface Sheen (Desktop Hover Only)
   -------------------------------------------------------------------------- */
function initCardSheen() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    document.addEventListener(
        "mousemove",
        (event) => {
            const target = event.target instanceof Element ? event.target.closest(".card, .fact-tile") : null;
            if (!target) return;
            const rect = target.getBoundingClientRect();
            target.style.setProperty("--mx", `${(event.clientX - rect.left).toFixed(1)}px`);
            target.style.setProperty("--my", `${(event.clientY - rect.top).toFixed(1)}px`);
        },
        { passive: true }
    );
}

/* --------------------------------------------------------------------------
   3. Delegated Click & Keyboard Handlers (Filters, Modal, Clipboard)
   -------------------------------------------------------------------------- */
function initDelegatedInteractions() {
    const modal = document.getElementById("cvModal");

    const openModal = () => {
        if (!modal) return;
        modal.hidden = false;
        document.body.style.overflow = "hidden";
    };

    const closeModal = () => {
        if (!modal) return;
        modal.hidden = true;
        document.body.style.overflow = "";
    };

    const applyFilter = (selectedBtn) => {
        const selected = selectedBtn.getAttribute("data-filter") || "all";
        const filterButtons = document.querySelectorAll(".filter-btn");
        const cards = document.querySelectorAll(".project-card");

        filterButtons.forEach((btn) => {
            const isActive = btn === selectedBtn;
            btn.classList.toggle("active", isActive);
            btn.setAttribute("aria-selected", String(isActive));
        });

        cards.forEach((card) => {
            const categories = (card.getAttribute("data-category") || "").split(/\s+/);
            const matches = selected === "all" || categories.includes(selected);
            card.classList.remove("is-reflowing");
            card.classList.toggle("is-hidden", !matches);
            card.hidden = !matches;
            if (matches) {
                card.classList.add("is-visible");
                void card.offsetWidth;
                card.classList.add("is-reflowing");
            }
        });
    };

    document.addEventListener("click", (event) => {
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;

        // Project filter tabs
        const filterBtn = target.closest(".filter-btn");
        if (filterBtn) {
            applyFilter(filterBtn);
            return;
        }

        // Open CV Modal
        if (target.closest("#openCvModalBtn, #heroPreviewCvBtn")) {
            openModal();
            return;
        }

        // Close CV Modal via button or backdrop click
        if (target.closest("#closeCvModalBtn, [data-modal-close]") || target === modal) {
            closeModal();
            return;
        }

        // Clipboard Copy
        const copyBtn = target.closest(".copy-btn");
        if (copyBtn) {
            const value = copyBtn.getAttribute("data-clipboard");
            if (value) copyToClipboard(value);
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && modal && !modal.hidden) {
            closeModal();
        }
    });
}

/* --------------------------------------------------------------------------
   4. Clipboard Helper
   -------------------------------------------------------------------------- */
function copyToClipboard(value) {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard
            .writeText(value)
            .then(() => showToast(`Copied ${value}`))
            .catch(() => legacyCopy(value));
    } else {
        legacyCopy(value);
    }
}

function legacyCopy(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    try {
        document.execCommand("copy");
        showToast(`Copied ${text}`);
    } catch {
        showToast("Use Ctrl+C to copy");
    }
    document.body.removeChild(textarea);
}

/* --------------------------------------------------------------------------
   5. Contact Form (Mailto Composer)
   -------------------------------------------------------------------------- */
function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = document.getElementById("contactName").value.trim();
        const email = document.getElementById("contactEmail").value.trim();
        const subject = document.getElementById("contactSubject").value.trim();
        const message = document.getElementById("contactMessage").value.trim();

        const body = `Hi Harshvardhan,\n\n${message}\n\nBest regards,\n${name} (${email})`;
        const mailtoUrl = `mailto:sutharharshvardhan180@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        window.location.href = mailtoUrl;
        showToast("Opened email draft in your mail client.");
        form.reset();
    });
}

/* --------------------------------------------------------------------------
   6. Back-to-Top Floating Button
   -------------------------------------------------------------------------- */
function initBackToTop() {
    const btn = document.getElementById("backToTopBtn");
    if (!btn) return;

    const toggleVisibility = () => {
        btn.classList.toggle("visible", window.scrollY > 420);
    };

    window.addEventListener("scroll", toggleVisibility, { passive: true });
    toggleVisibility();

    btn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

/* --------------------------------------------------------------------------
   7. Light Engineering Background Canvas Animation
      Dynamic Low-Poly Triangle Mesh, Floating Rotating Triangles & Signal Pulses
      (Zero straight horizontal/grid lines)
   -------------------------------------------------------------------------- */
function initBackgroundAnimation() {
    const canvas = document.getElementById("bgCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes = [];
    let floaters = [];
    let pulses = [];
    let ripples = [];
    let rafId = null;
    let time = 0;

    const pointer = {
        x: -9999,
        y: -9999,
        smoothX: -9999,
        smoothY: -9999,
        active: false
    };

    const palette = ["cobalt", "cyan", "indigo", "slate"];

    const createScene = () => {
        nodes = [];
        floaters = [];
        pulses = [];

        const nodeCount = width < 640 ? 32 : width < 1024 ? 52 : 76;
        for (let i = 0; i < nodeCount; i++) {
            const speed = 0.24 + Math.random() * 0.36;
            const angle = Math.random() * Math.PI * 2;
            nodes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                r: 1.8 + Math.random() * 1.5,
                tone: palette[i % palette.length],
                ringed: i % 5 === 0,
                phase: Math.random() * Math.PI * 2
            });
        }

        const floaterCount = width < 640 ? 12 : width < 1024 ? 18 : 24;
        for (let i = 0; i < floaterCount; i++) {
            const speed = 0.14 + Math.random() * 0.24;
            const dir = Math.random() * Math.PI * 2;
            floaters.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: Math.cos(dir) * speed,
                vy: Math.sin(dir) * speed,
                size: 10 + Math.random() * 20,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.009,
                tone: palette[i % palette.length],
                filled: i % 2 === 0,
                phase: Math.random() * Math.PI * 2
            });
        }
    };

    const resize = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        createScene();
    };

    const drawPointerHalo = () => {
        if (!pointer.active || !finePointer) return;
        const grad = ctx.createRadialGradient(
            pointer.smoothX,
            pointer.smoothY,
            0,
            pointer.smoothX,
            pointer.smoothY,
            195
        );
        grad.addColorStop(0, "rgba(37, 99, 235, 0.11)");
        grad.addColorStop(0.55, "rgba(14, 165, 233, 0.045)");
        grad.addColorStop(1, "rgba(37, 99, 235, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pointer.smoothX, pointer.smoothY, 195, 0, Math.PI * 2);
        ctx.fill();
    };

    const toneRgba = (tone, alpha) => {
        if (tone === "cobalt") return `rgba(37, 99, 235, ${alpha.toFixed(3)})`;
        if (tone === "cyan") return `rgba(14, 165, 233, ${alpha.toFixed(3)})`;
        if (tone === "indigo") return `rgba(99, 102, 241, ${alpha.toFixed(3)})`;
        return `rgba(71, 85, 105, ${alpha.toFixed(3)})`;
    };

    const drawFloatingTriangles = (animate) => {
        for (let i = 0; i < floaters.length; i++) {
            const f = floaters[i];
            if (animate) {
                f.x += f.vx;
                f.y += f.vy;
                f.rot += f.rotSpeed;

                if (pointer.active && finePointer) {
                    const dx = f.x - pointer.smoothX;
                    const dy = f.y - pointer.smoothY;
                    const dist = Math.hypot(dx, dy);
                    if (dist < 180 && dist > 1) {
                        const push = (1 - dist / 180) * 0.45;
                        f.x += (dx / dist) * push;
                        f.y += (dy / dist) * push;
                        f.rot += 0.008 * (1 - dist / 180);
                    }
                }

                if (f.x < -40) f.x = width + 40;
                if (f.x > width + 40) f.x = -40;
                if (f.y < -40) f.y = height + 40;
                if (f.y > height + 40) f.y = -40;
            }

            const pulseAlpha = 0.08 + (Math.sin(time * 1.4 + f.phase) + 1) * 0.035;
            ctx.save();
            ctx.translate(f.x, f.y);
            ctx.rotate(f.rot);
            ctx.beginPath();
            for (let v = 0; v < 3; v++) {
                const a = (v * Math.PI * 2) / 3 - Math.PI / 2;
                const vx = Math.cos(a) * f.size;
                const vy = Math.sin(a) * f.size;
                if (v === 0) ctx.moveTo(vx, vy);
                else ctx.lineTo(vx, vy);
            }
            ctx.closePath();

            if (f.filled) {
                ctx.fillStyle = toneRgba(f.tone, pulseAlpha * 0.65);
                ctx.fill();
            }
            ctx.strokeStyle = toneRgba(f.tone, pulseAlpha * 1.7);
            ctx.lineWidth = 1.15;
            ctx.stroke();
            ctx.restore();
        }
    };

    const renderFrame = (animate) => {
        ctx.clearRect(0, 0, width, height);
        if (animate) {
            time += 0.018;
            if (pointer.active) {
                pointer.smoothX += (pointer.x - pointer.smoothX) * 0.16;
                pointer.smoothY += (pointer.y - pointer.smoothY) * 0.16;
            }
        }

        drawPointerHalo();
        drawFloatingTriangles(animate);

        const maxLinkDist = width < 640 ? 135 : 185;
        const nCount = nodes.length;

        // Update node positions
        for (let i = 0; i < nCount; i++) {
            const n = nodes[i];
            if (animate) {
                n.x += n.vx;
                n.y += n.vy;

                if (pointer.active && finePointer) {
                    const dx = pointer.smoothX - n.x;
                    const dy = pointer.smoothY - n.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < 195 && dist > 1) {
                        const force = (1 - dist / 195) * 0.45;
                        n.x += (dx / dist) * force * 0.45 + (-dy / dist) * force * 0.28;
                        n.y += (dy / dist) * force * 0.45 + (dx / dist) * force * 0.28;
                    }
                }

                if (n.x < -20) n.x = width + 20;
                if (n.x > width + 20) n.x = -20;
                if (n.y < -20) n.y = height + 20;
                if (n.y > height + 20) n.y = -20;
            }
        }

        // Build neighbor graph for triangular mesh
        const adj = Array.from({ length: nCount }, () => []);
        const edges = [];

        for (let i = 0; i < nCount; i++) {
            const a = nodes[i];
            for (let j = i + 1; j < nCount; j++) {
                const b = nodes[j];
                const dist = Math.hypot(a.x - b.x, a.y - b.y);
                if (dist < maxLinkDist) {
                    adj[i].push(j);
                    edges.push({ i, j, dist });
                }
            }
        }

        // Fill faceted geometric triangles (i < j < k)
        for (let i = 0; i < nCount; i++) {
            const neighbors = adj[i];
            for (let aIdx = 0; aIdx < neighbors.length; aIdx++) {
                const j = neighbors[aIdx];
                for (let bIdx = aIdx + 1; bIdx < neighbors.length; bIdx++) {
                    const k = neighbors[bIdx];
                    const b = nodes[j];
                    const c = nodes[k];
                    const dBC = Math.hypot(b.x - c.x, b.y - c.y);
                    if (dBC < maxLinkDist) {
                        const a = nodes[i];
                        const cx = (a.x + b.x + c.x) / 3;
                        const cy = (a.y + b.y + c.y) / 3;

                        let triAlpha = 0.024 + (Math.sin(time * 1.3 + (i + j + k) * 0.45) + 1) * 0.014;
                        if (pointer.active && finePointer) {
                            const pDist = Math.hypot(pointer.smoothX - cx, pointer.smoothY - cy);
                            if (pDist < 210) {
                                triAlpha += (1 - pDist / 210) * 0.05;
                            }
                        }

                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.lineTo(c.x, c.y);
                        ctx.closePath();
                        ctx.fillStyle = toneRgba(a.tone, triAlpha);
                        ctx.fill();
                    }
                }
            }
        }

        // Draw click concentric ripples
        for (let i = ripples.length - 1; i >= 0; i--) {
            const rp = ripples[i];
            rp.radius += 3.6;
            rp.alpha *= 0.945;
            if (rp.radius > rp.maxRadius || rp.alpha < 0.015) {
                ripples.splice(i, 1);
                continue;
            }
            ctx.beginPath();
            ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(37, 99, 235, ${rp.alpha.toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.stroke();
        }

        // Draw triangle edges and spawn telemetry pulses
        for (let eIdx = 0; eIdx < edges.length; eIdx++) {
            const { i, j, dist } = edges[eIdx];
            const a = nodes[i];
            const b = nodes[j];
            const alpha = (1 - dist / maxLinkDist) * 0.25;

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle =
                a.tone !== "slate" || b.tone !== "slate"
                    ? `rgba(37, 99, 235, ${alpha.toFixed(3)})`
                    : `rgba(100, 116, 139, ${(alpha * 0.9).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            if (animate && pulses.length < 14 && Math.random() < 0.0016) {
                pulses.push({ a, b, progress: 0, speed: 0.016 + Math.random() * 0.012 });
            }
        }

        // Draw comet-tail signal pulses along triangle edges
        for (let i = pulses.length - 1; i >= 0; i--) {
            const p = pulses[i];
            p.progress += p.speed;
            if (p.progress >= 1 || Math.hypot(p.a.x - p.b.x, p.a.y - p.b.y) > maxLinkDist * 1.15) {
                pulses.splice(i, 1);
                continue;
            }
            const tailStart = Math.max(0, p.progress - 0.14);
            const tx = p.a.x + (p.b.x - p.a.x) * tailStart;
            const ty = p.a.y + (p.b.y - p.a.y) * tailStart;
            const px = p.a.x + (p.b.x - p.a.x) * p.progress;
            const py = p.a.y + (p.b.y - p.a.y) * p.progress;

            const grad = ctx.createLinearGradient(tx, ty, px, py);
            grad.addColorStop(0, "rgba(37, 99, 235, 0)");
            grad.addColorStop(1, "rgba(37, 99, 235, 0.72)");
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(px, py);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(px, py, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(14, 165, 233, 0.88)";
            ctx.fill();
        }

        // Draw crisp triangle vertices
        for (let i = 0; i < nCount; i++) {
            const n = nodes[i];
            const breathe = Math.sin(time * 2 + n.phase) * 0.15;
            let boost = 0;
            if (pointer.active && finePointer) {
                const pDist = Math.hypot(pointer.smoothX - n.x, pointer.smoothY - n.y);
                if (pDist < 190) {
                    boost = (1 - pDist / 190) * 0.35;
                }
            }

            const radius = n.r + boost * 1.3;
            const alpha = Math.min(0.85, 0.42 + breathe * 0.32 + boost);

            ctx.beginPath();
            ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
            ctx.fillStyle = toneRgba(n.tone, alpha);
            ctx.fill();

            if (n.ringed || boost > 0.15) {
                ctx.beginPath();
                ctx.arc(n.x, n.y, radius + 3.2, 0, Math.PI * 2);
                ctx.strokeStyle = toneRgba(n.tone, alpha * 0.42);
                ctx.lineWidth = 0.9;
                ctx.stroke();
            }
        }

        if (animate && !document.hidden) {
            rafId = window.requestAnimationFrame(() => renderFrame(true));
        }
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    if (finePointer) {
        window.addEventListener(
            "mousemove",
            (event) => {
                pointer.x = event.clientX;
                pointer.y = event.clientY;
                if (!pointer.active) {
                    pointer.smoothX = event.clientX;
                    pointer.smoothY = event.clientY;
                }
                pointer.active = true;
            },
            { passive: true }
        );
        window.addEventListener("mouseleave", () => {
            pointer.active = false;
        });
    }

    window.addEventListener(
        "click",
        (event) => {
            if (reducedMotion) return;
            ripples.push({
                x: event.clientX,
                y: event.clientY,
                radius: 8,
                maxRadius: 190,
                alpha: 0.38
            });
        },
        { passive: true }
    );

    if (reducedMotion) {
        renderFrame(false);
        return;
    }

    document.addEventListener("visibilitychange", () => {
        if (document.hidden && rafId !== null) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
        } else if (!document.hidden && rafId === null) {
            renderFrame(true);
        }
    });

    renderFrame(true);
}

/* --------------------------------------------------------------------------
   8. Toast Helper
   -------------------------------------------------------------------------- */
function showToast(message) {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<i class="fas fa-check-circle" aria-hidden="true"></i> <span></span>`;
    toast.querySelector("span").textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(8px)";
        setTimeout(() => toast.remove(), 220);
    }, 2400);
}
