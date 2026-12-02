// Small touches only: the avatar blinks, birds fly out of the screen once, videos load on click.
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Avatar blinks every few seconds.
  document.querySelectorAll(".avatar").forEach(function (av) {
    if (reduce) return;
    (function loop() {
      setTimeout(function () {
        av.classList.add("blinking");
        setTimeout(function () { av.classList.remove("blinking"); loop(); }, 160);
      }, 2600 + Math.random() * 3200);
    })();
  });

  // Birds fly from the computer screen to the wire, once per visit.
  var pc = document.querySelector(".hero .pc");
  var birds = document.querySelectorAll(".birds .bird");
  var played = false;
  try { played = sessionStorage.getItem("birdsFlew") === "1"; } catch (e) {}
  if (pc && birds.length && !reduce && !played && Element.prototype.animate) {
    var s = pc.getBoundingClientRect();
    // The glass sits at x 10..54 and y 5..35 of the 64 x 70 sprite.
    var sx = s.left + s.width * (32 / 64), sy = s.top + s.height * (18 / 70);
    birds.forEach(function (bird, i) {
      var svg = bird.querySelector(".bird-svg");
      var b = svg.getBoundingClientRect();
      var dx = sx - (b.left + b.width / 2), dy = sy - (b.top + b.height / 2);
      bird.classList.add("flying");
      var anim = svg.animate([
        { transform: "translate(" + dx + "px," + dy + "px) scale(.3)", opacity: 0 },
        { transform: "translate(" + dx * 0.45 + "px," + (dy * 0.45 - 60) + "px) scale(.8)", opacity: 1, offset: 0.55 },
        { transform: "translate(0,0) scale(1)", opacity: 1 }
      ], { duration: 1300, delay: 250 + i * 170, easing: "cubic-bezier(.3,.6,.4,1)", fill: "backwards" });
      anim.onfinish = function () { bird.classList.remove("flying"); };
    });
    try { sessionStorage.setItem("birdsFlew", "1"); } catch (e) {}
  }

  // Clicking a disk on the home page slides it into the drive, then opens the page.
  var drive = document.querySelector(".drive");
  if (drive && !reduce && Element.prototype.animate) {
    document.querySelectorAll(".floppies .floppy").forEach(function (disk) {
      disk.addEventListener("click", function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
        var slot = drive.querySelector(".slot").getBoundingClientRect();
        if (!slot.width) return;               // drive hidden (phones): just follow the link
        ev.preventDefault();
        var d = disk.getBoundingClientRect();
        var dx = slot.left + slot.width / 2 - (d.left + d.width / 2);
        var dy = slot.top + slot.height / 2 - (d.top + d.height / 2);
        disk.style.pointerEvents = "none";
        disk.style.zIndex = "2";
        // Fly to just above the slot, turn shutter-first, then flatten into the slot.
        disk.animate([
          { transform: "rotate(0deg)" },
          { transform: "translate(" + dx + "px," + (dy - 80) + "px) rotate(90deg) scale(.5)", offset: .65 },
          { transform: "translate(" + dx + "px," + dy + "px) rotate(90deg) scale(.03, .5)", opacity: .7 }
        ], { duration: 700, easing: "cubic-bezier(.4,.1,.3,1)", fill: "forwards" });
        setTimeout(function () { drive.classList.add("busy"); }, 520);
        setTimeout(function () { window.location.href = disk.href; }, 900);
      });
    });
  }
  // Coming back with the browser's Back button: show the disks again.
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    document.querySelectorAll(".floppy").forEach(function (d) { d.getAnimations().forEach(function (a) { a.cancel(); }); d.style.pointerEvents = ""; d.style.zIndex = ""; });
    if (drive) drive.classList.remove("busy");
  });

  // Load the YouTube player only when asked, so pages stay light.
  document.querySelectorAll(".video button[data-id]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + btn.dataset.id + "?autoplay=1";
      f.title = btn.getAttribute("aria-label");
      f.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture";
      f.allowFullscreen = true;
      btn.replaceWith(f);
    });
  });
})();
