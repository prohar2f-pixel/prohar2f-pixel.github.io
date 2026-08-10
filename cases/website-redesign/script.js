(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    reveals.forEach((item) => item.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    reveals.forEach((item) => observer.observe(item));
  }

  const copyButton = document.querySelector("[data-copy-brief]");
  const copyStatus = document.querySelector(".copy-status");
  const brief = "Здравствуйте! Хочу первичную оценку редизайна сайта. Ссылка: [вставьте URL]. Примерное число страниц: [число]. Главная проблема: [скорость / адаптив / дизайн / развитие].";
  copyButton?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(brief);
      copyStatus.textContent = "Шаблон скопирован. Вставьте его в Telegram и заполните три поля.";
    } catch {
      copyStatus.textContent = brief;
    }
  });
})();
