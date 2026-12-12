(() => {
  "use strict";

  function initialize() {
    // Keep existing links to the former one-page homepage working.
    const legacySections = {
      "#publications": ["publications", ""],
      "#-publications": ["publications", ""],
      "#experience": ["experience", ""],
      "#-educations": ["experience", "#-educations"],
      "#-invited-talks": ["experience", "#-invited-talks"],
      "#-services": ["experience", "#-services"],
      "#-teaching": ["experience", "#-teaching"],
    };
    if (document.body.dataset.page === "home" && window.location.hash === "#contact") {
      document.querySelector(".header-email")?.focus();
    }
    if (document.body.dataset.page === "home" && legacySections[window.location.hash]) {
      const [page, anchor] = legacySections[window.location.hash];
      const link = document.querySelector(`[data-nav="${page}"]`);
      if (link) {
        window.location.replace(link.href + anchor);
        return;
      }
    }

    const viewer = document.querySelector(".figure-viewer");
    if (viewer?.showModal) {
      const enlarged = viewer.querySelector("img");
      const title = viewer.querySelector("#figure-title");
      const canvas = viewer.querySelector(".figure-canvas");
      const zoom = viewer.querySelector(".zoom-figure");
      function setZoom(zoomed) {
        canvas.classList.toggle("zoomed", zoomed);
        zoom.textContent = zoomed ? "Fit to window" : "Zoom in";
        canvas.scrollTo(0, 0);
      }
      zoom.addEventListener("click", () => setZoom(!canvas.classList.contains("zoomed")));
      document.querySelectorAll(".paper-figure").forEach((link) => {
        link.setAttribute("aria-haspopup", "dialog");
        link.addEventListener("click", (event) => {
          if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
          event.preventDefault();
          const preview = link.querySelector("img");
          title.textContent = link.dataset.caption;
          enlarged.alt = preview.alt;
          enlarged.src = link.href;
          viewer.showModal();
          setZoom(false);
        });
      });
      viewer.addEventListener("click", (event) => {
        if (event.target === viewer) viewer.close();
      });
      viewer.addEventListener("close", () => enlarged.removeAttribute("src"));
    }

    const publications = [...document.querySelectorAll("[data-publication]")];
    const publicationGroups = [...document.querySelectorAll("[data-publication-group]")];
    const search = document.getElementById("publication-search");
    const reset = document.getElementById("publication-reset");
    const empty = document.getElementById("publication-empty");
    const resultCount = document.getElementById("publication-count");

    const normalize = (value) => value
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase()
      .replace(/\s+/g, " ")
      .trim();

    const publicationText = new Map(publications.map((publication) => [
      publication,
      normalize(publication.textContent || ""),
    ]));

    function updatePublications() {
      const query = normalize(search?.value || "");
      const words = query.split(" ").filter(Boolean);
      let visibleCount = 0;

      publications.forEach((publication) => {
        publication.hidden = !words.every((word) => publicationText.get(publication).includes(word));
        if (!publication.hidden) visibleCount += 1;
      });

      publicationGroups.forEach((group) => {
        group.hidden = ![...group.querySelectorAll("[data-publication]")]
          .some((publication) => !publication.hidden);
      });

      if (resultCount) resultCount.textContent = !query ? "" : `${visibleCount} ${visibleCount === 1 ? "work" : "works"}`;
      if (empty) empty.hidden = visibleCount !== 0;
      if (reset) reset.hidden = !query;
    }

    const tools = document.querySelector(".publication-tools");
    if (tools) tools.hidden = false;
    search?.addEventListener("input", updatePublications);
    reset?.addEventListener("click", () => {
      if (search) search.value = "";
      updatePublications();
      search?.focus();
    });

    if (publications.length) updatePublications();

    const currentPage = document.body.dataset.page;
    document.querySelectorAll(".nav-link[data-nav]").forEach((link) => {
      const isActive = Boolean(currentPage) && link.dataset.nav === currentPage;
      if (isActive) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    const copyStatus = document.querySelector("[data-copy-status]");
    document.querySelectorAll("[data-copy-email]").forEach((button) => {
      const email = button.dataset.copyEmail;
      if (!email) return;
      const originalLabel = button.getAttribute("aria-label");
      let resetTimer;

      button.addEventListener("click", async () => {
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(email);
          } else {
            const input = document.createElement("textarea");
            input.value = email;
            input.setAttribute("readonly", "");
            input.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
            document.body.appendChild(input);
            input.select();
            const copied = document.execCommand("copy");
            input.remove();
            button.focus({ preventScroll: true });
            if (!copied) throw new Error("Copy unavailable");
          }

          window.clearTimeout(resetTimer);
          button.classList.add("is-copied");
          button.setAttribute("aria-label", "Email address copied");
          if (copyStatus) copyStatus.textContent = "Email address copied.";
          resetTimer = window.setTimeout(() => {
            button.classList.remove("is-copied");
            if (originalLabel) button.setAttribute("aria-label", originalLabel);
            else button.removeAttribute("aria-label");
            if (copyStatus) copyStatus.textContent = "";
          }, 2500);
        } catch {
          if (copyStatus) copyStatus.textContent = `Please copy the email address: ${email}`;
        }
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
})();
