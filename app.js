
function enterSite() {
  if (entered) return;

  entered = true;

  intro.classList.remove("show");
  intro.classList.add("hide");

  hud.classList.add("show");

  setTimeout(() => {
    intro.style.display = "none";
  }, 1300);

  startBuild();
  playMusic();
}
