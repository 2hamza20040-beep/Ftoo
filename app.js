
(() => {
  const stars = document.getElementById("stars");
  if (!stars) return;

  // نجوم صغيرة متلألئة
  for (let i = 0; i < 85; i++) {
    const star = document.createElement("span");
    star.className = "star";
    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 100 + "%";
    star.style.animationDelay = Math.random() * 3 + "s";
    star.style.animationDuration = (1.5 + Math.random() * 3) + "s";
    stars.appendChild(star);
  }

  // ذرات وردية مضيئة تطفو حول الزهور
  const scene = document.getElementById("scene");

  for (let i = 0; i < 30; i++) {
    const particle = document.createElement("span");
    particle.style.position = "absolute";
    particle.style.left = Math.random() * 100 + "%";
    particle.style.top = Math.random() * 100 + "%";
    particle.style.width = (2 + Math.random() * 4) + "px";
    particle.style.height = particle.style.width;
    particle.style.borderRadius = "50%";
    particle.style.background = "#ffc4e9";
    particle.style.boxShadow = "0 0 12px 3px #e75cae";
    particle.style.opacity = ".7";
    particle.style.pointerEvents = "none";
    particle.style.animation = `floatParticle ${4 + Math.random() * 6}s ease-in-out ${Math.random() * -6}s infinite alternate`;
    scene.appendChild(particle);
  }

  const style = document.createElement("style");
  style.textContent = `
    @keyframes floatParticle {
      0% { transform: translate3d(0, 0, 0); opacity: .15; }
      50% { opacity: .9; }
      100% { transform: translate3d(18px, -45px, 0); opacity: .25; }
    }
  `;
  document.head.appendChild(style);
})();
