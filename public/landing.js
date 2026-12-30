(() => {
  const root = document.documentElement;
  root.classList.add("js");

  const header = document.querySelector("[data-nav]");
  const toggle = document.querySelector("[data-nav-toggle]");
  const menu = document.querySelector("[data-nav-menu]");

  const setMenu = (open) => {
    header?.classList.toggle("is-open", open);
    toggle?.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("nav-open", open);
  };

  toggle?.addEventListener("click", () => {
    setMenu(!header.classList.contains("is-open"));
  });

  menu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  const onScroll = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 10);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = document.querySelectorAll("[data-reveal]");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((item) => item.classList.add("is-in"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" },
    );
    reveals.forEach((item) => observer.observe(item));
  }

  document.querySelectorAll("[data-todo]").forEach((button) => {
    button.addEventListener("click", () => {
      const done = button.classList.toggle("is-done");
      button.setAttribute("aria-pressed", String(done));
    });
  });

  const early = document.querySelector("[data-early-access]");
  const earlyForm = document.querySelector("[data-early-form]");
  const earlyStatus = document.querySelector("[data-early-status]");
  let earlyOpener = null;

  const setEarly = (open) => {
    if (!early) return;
    early.hidden = !open;
    document.body.classList.toggle("early-open", open);
    if (open) {
      if (earlyStatus) earlyStatus.textContent = "";
      early.querySelector("input[name='email']")?.focus();
    } else {
      earlyOpener?.focus();
    }
  };

  document.querySelectorAll("[data-early-open]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      earlyOpener = link;
      setEarly(true);
    });
  });

  early?.querySelectorAll("[data-early-close]").forEach((control) => {
    control.addEventListener("click", () => setEarly(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && early && !early.hidden) setEarly(false);
  });

  earlyForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submit = earlyForm.querySelector("button[type='submit']");
    const data = new FormData(earlyForm);
    if (earlyStatus) earlyStatus.textContent = "";
    submit.disabled = true;
    try {
      const response = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") || "").trim(),
          email: String(data.get("email") || "").trim(),
          device: String(data.get("device") || "").trim(),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Could not send the request.");
      earlyForm.reset();
      if (earlyStatus) earlyStatus.textContent = "You are on the list. We will email you when Android early access opens.";
    } catch (error) {
      if (earlyStatus) earlyStatus.textContent = error.message || "Could not send the request.";
    } finally {
      submit.disabled = false;
    }
  });
})();
