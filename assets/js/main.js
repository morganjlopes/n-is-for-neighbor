{
  const header = document.querySelector("[data-header]");
  const nav = document.getElementById("site-nav");
  const toggle = document.querySelector("[data-nav-toggle]");
  const pageRegions = [document.getElementById("main"), document.querySelector(".site-footer")];
  const desktop = window.matchMedia("(min-width: 1081px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const isMenuOpen = () => toggle.getAttribute("aria-expanded") === "true";

  const setMenu = (open, { restoreFocus = false } = {}) => {
    if (open === isMenuOpen()) return;
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    document.documentElement.classList.toggle("menu-open", open);
    pageRegions.forEach((region) => { if (region) region.inert = open; });
    if (open) nav.querySelector("a")?.focus();
    else if (restoreFocus) toggle.focus();
  };

  if (toggle && nav) {
    toggle.addEventListener("click", () => setMenu(!isMenuOpen()));
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isMenuOpen()) setMenu(false, { restoreFocus: true });
    });
    desktop.addEventListener("change", (event) => {
      if (event.matches) setMenu(false);
    });
  }

  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  const track = document.querySelector("[data-peek-track]");
  if (track) {
    const slides = [...track.children];
    const prev = document.querySelector("[data-peek-prev]");
    const next = document.querySelector("[data-peek-next]");
    const current = document.querySelector("[data-peek-current]");

    const indexNow = () => Math.round(track.scrollLeft / Math.max(1, slides[0].offsetWidth + 20));

    const update = () => {
      const i = Math.min(slides.length - 1, Math.max(0, indexNow()));
      current.textContent = String(i + 1);
      prev.disabled = i === 0;
      next.disabled = i === slides.length - 1;
    };

    const goTo = (i) => {
      const n = Math.min(slides.length - 1, Math.max(0, i));
      track.scrollTo({ left: slides[n].offsetLeft - slides[0].offsetLeft, behavior: reducedMotion.matches ? "auto" : "smooth" });
    };

    let ticking = false;
    track.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { update(); ticking = false; });
    }, { passive: true });

    prev.addEventListener("click", () => goTo(indexNow() - 1));
    next.addEventListener("click", () => goTo(indexNow() + 1));
    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") { event.preventDefault(); goTo(indexNow() - 1); }
      if (event.key === "ArrowRight") { event.preventDefault(); goTo(indexNow() + 1); }
    });

    document.querySelectorAll("[data-peek-to]").forEach((link) => {
      link.addEventListener("click", (event) => {
        const i = slides.findIndex((slide) => slide.id === `peek-${link.dataset.peekTo}`);
        if (i < 0) return;
        event.preventDefault();
        document.getElementById("peek").scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth" });
        goTo(i);
      });
    });

    update();
  }

  const scene = document.querySelector("[data-parallax]");
  if (scene) {
    let queued = false;
    let last = -1;
    const paint = () => {
      queued = false;
      const progress = Math.min(1, Math.max(0, window.scrollY / scene.offsetHeight));
      if (progress === last) return;
      last = progress;
      scene.style.setProperty("--p", progress.toFixed(4));
      scene.classList.toggle("is-away", progress === 1);
    };
    const queue = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(paint);
    };
    const follow = () => {
      if (reducedMotion.matches) {
        window.removeEventListener("scroll", queue);
        scene.style.removeProperty("--p");
        last = -1;
      } else {
        window.addEventListener("scroll", queue, { passive: true });
        paint();
      }
    };
    follow();
    reducedMotion.addEventListener("change", follow);
  }

  document.querySelectorAll("[data-subscribe]").forEach((form) => {
    const status = form.querySelector("[data-subscribe-status]");
    const button = form.querySelector("button[type=submit]");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.hasAttribute("action")) {
        status.textContent = "Thanks! This prototype isn't connected to a mailing list yet, so your address wasn't saved.";
        return;
      }
      button.disabled = true;
      status.textContent = "Signing you up…";
      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error(response.statusText);
        form.reset();
        status.textContent = "Thanks! You're on the list. We'll email you when there's news.";
      } catch {
        status.textContent = "Sorry, that didn't go through. Please try again in a moment.";
      } finally {
        button.disabled = false;
      }
    });
  });
}
