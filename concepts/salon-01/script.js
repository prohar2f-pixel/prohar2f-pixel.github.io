export function validateBooking(values) {
  const errors = {};
  if (!values.name || values.name.trim().length < 2) {
    errors.name = "Введите имя";
  }
  const phoneDigits = (values.phone || "").replace(/\D/g, "");
  if (phoneDigits.length < 10) {
    errors.phone = "Введите телефон полностью";
  }
  if (!values.service) {
    errors.service = "Выберите ритуал";
  }
  if (!values.demoConsent) {
    errors.demoConsent = "Подтвердите демонстрационный режим";
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

const galleryItems = [
  ["gallery-01", "Демонстрационная сцена маникюра в нейтральной палитре"],
  ["gallery-02", "Демонстрационная сцена укладки волос"],
  ["gallery-03", "Демонстрационная сцена нанесения макияжа"],
  ["gallery-04", "Каменная раковина и зеркало в интерьере SALON 01"],
  ["gallery-05", "Светлый кабинет концептуального салона"],
  ["gallery-06", "Янтарные флаконы и фактурные материалы салона"],
];

function setupMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  if (!toggle || !nav) return;
  let returnFocus = false;

  const close = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
    if (returnFocus) toggle.focus();
    returnFocus = false;
  };

  toggle.addEventListener("click", () => {
    const nextOpen = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(nextOpen));
    nav.classList.toggle("is-open", nextOpen);
    document.body.classList.toggle("menu-open", nextOpen);
    if (nextOpen) nav.querySelector("a")?.focus();
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) close();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      returnFocus = true;
      close();
    }
  });
}

function setupGallery() {
  const dialog = document.querySelector("#gallery-dialog");
  const image = document.querySelector("#dialog-image");
  const source = document.querySelector("#dialog-source");
  const caption = document.querySelector("#dialog-caption");
  if (!dialog || !image || !source || !caption) return;
  let index = 0;
  let opener = null;

  const render = () => {
    const [name, alt] = galleryItems[index];
    source.srcset = `assets/${name}.avif`;
    image.src = `assets/${name}.webp`;
    image.alt = alt;
    caption.textContent = `${index + 1} / ${galleryItems.length} · ${alt}`;
  };

  const move = (direction) => {
    index = (index + direction + galleryItems.length) % galleryItems.length;
    render();
  };

  document.querySelectorAll("[data-gallery]").forEach((button) => {
    button.addEventListener("click", () => {
      opener = button;
      index = Number(button.dataset.gallery);
      render();
      dialog.showModal();
      dialog.querySelector(".dialog-close")?.focus();
    });
  });

  dialog.querySelector(".dialog-close")?.addEventListener("click", () => dialog.close());
  dialog.querySelector(".dialog-prev")?.addEventListener("click", () => move(-1));
  dialog.querySelector(".dialog-next")?.addEventListener("click", () => move(1));
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  });
  dialog.addEventListener("close", () => opener?.focus());
}

function setupBooking() {
  const form = document.querySelector("#booking-form");
  const result = document.querySelector("#form-result");
  if (!form || !result) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const values = {
      name: String(data.get("name") || ""),
      phone: String(data.get("phone") || ""),
      service: String(data.get("service") || ""),
      demoConsent: data.get("demoConsent") === "on",
    };
    const validation = validateBooking(values);

    form.querySelectorAll("[data-error]").forEach((node) => { node.textContent = ""; });
    form.querySelectorAll("[aria-invalid]").forEach((node) => node.removeAttribute("aria-invalid"));

    if (!validation.valid) {
      Object.entries(validation.errors).forEach(([field, message]) => {
        const error = form.querySelector(`[data-error="${field}"]`);
        const input = form.elements.namedItem(field);
        if (error) error.textContent = message;
        if (input instanceof HTMLElement) input.setAttribute("aria-invalid", "true");
      });
      const firstInvalid = form.querySelector("[aria-invalid='true']");
      firstInvalid?.focus();
      return;
    }

    const submit = form.querySelector("button[type='submit']");
    submit.disabled = true;
    result.className = "form-result is-processing";
    result.textContent = "Собираем демонстрационную запись...";
    await new Promise((resolve) => window.setTimeout(resolve, 650));

    form.reset();
    submit.disabled = false;
    result.className = "form-result";
    result.innerHTML = `
      <div class="result-card">
        <h3>Сценарий завершён</h3>
        <p>Спасибо! В реальном проекте администратор получил бы заявку и связался с вами. Здесь данные никуда не отправлены и уже очищены.</p>
        <a class="text-link" href="/cases/website-redesign/">Хочу такой сценарий для своего сайта ↗</a>
      </div>`;
    result.focus();
  });
}

function setupReveals() {
  const items = document.querySelectorAll(".reveal");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach((item) => observer.observe(item));
}

if (typeof document !== "undefined") {
  setupMenu();
  setupGallery();
  setupBooking();
  setupReveals();
}
