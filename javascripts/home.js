const revealElements = document.querySelectorAll(".reveal-up");
const materialSection = document.querySelector(".home-materials");
const materialCards = document.querySelectorAll(".reveal-material");
const usecaseSection = document.querySelector(".home-usecases");
const usecaseItems = document.querySelectorAll(".reveal-usecase, .reveal-usecase-text");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.35,
      rootMargin: "0px 0px -12% 0px"
    }
  );

  revealElements.forEach((element) => revealObserver.observe(element));

  if (materialSection && materialCards.length > 0) {
    const materialObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            materialCards.forEach((card, index) => {
              window.setTimeout(() => {
                card.classList.add("is-visible");
              }, index * 620);
            });

            materialObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.28,
        rootMargin: "0px 0px -10% 0px"
      }
    );

    materialObserver.observe(materialSection);
  }

  if (usecaseSection && usecaseItems.length > 0) {
    const usecaseObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            usecaseItems.forEach((item, index) => {
              window.setTimeout(() => {
                item.classList.add("is-visible");
              }, index * 120);
            });

            usecaseObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.28,
        rootMargin: "0px 0px -8% 0px"
      }
    );

    usecaseObserver.observe(usecaseSection);
  }
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
  materialCards.forEach((card) => card.classList.add("is-visible"));
  usecaseItems.forEach((item) => item.classList.add("is-visible"));
}
