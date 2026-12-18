// Home hero: image trail that follows the cursor (desktop only).
window.VekoIX.push(function () {
  function initImageTrail(config = {}) {
    const options = {
      minWidth: config.minWidth ?? 992,
      moveDistance: config.moveDistance ?? 15
    };
    const wrapper = document.querySelector('[data-trail="wrapper"]');
    const trailImages = [...document.querySelectorAll('[data-trail="item"]')];
    if (!wrapper || !trailImages.length || window.innerWidth < options.minWidth) return;
    if (getComputedStyle(wrapper).position === "static") {
      wrapper.style.position = "relative";
    }
    trailImages.forEach(item => {
      item.style.position = "absolute";
      item.style.pointerEvents = "none";
      gsap.set(item, { autoAlpha: 0 });
    });
    const state = {
      index: 0,
      last: { x: 0, y: 0 },
      active: false
    };
    function handleMove(e) {
      if (!state.active) return;
      const rect = wrapper.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const distance = Math.hypot(
        x - state.last.x,
        y - state.last.y
      );
      if (distance < window.innerWidth / options.moveDistance) return;
      const item = trailImages[state.index % trailImages.length];
      state.index++;
      const img = item.querySelector("img");
      gsap.killTweensOf(item);
      if (img) gsap.killTweensOf(img);
      const itemRect = item.getBoundingClientRect();
      const startX = state.last.x - itemRect.width / 2;
      const startY = state.last.y - itemRect.height / 2;
      const endX = x - itemRect.width / 2;
      const endY = y - itemRect.height / 2;
      gsap.set(item, {
        left: startX,
        top: startY,
        zIndex: state.index
      });
      if (img) {
        gsap.set(img, {
          opacity: 1,
          scale: 1
        });
      }
      const tl = gsap.timeline();
      tl.fromTo(
        item,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.2 }
      );
      tl.to(
        item,
        {
          left: endX,
          top: endY,
          duration: 0.5
        },
        "<"
      );
      if (img) {
        tl.to(img, {
          opacity: 0,
          scale: 0.6,
          duration: 0.2
        });
      } else {
        tl.to(item, {
          autoAlpha: 0,
          scale: 0.6,
          duration: 0.2
        });
      }
      state.last = { x, y };
    }
    function start() {
      if (state.active) return;
      state.active = true;
      wrapper.addEventListener("mousemove", handleMove);
    }
    function stop() {
      if (!state.active) return;
      state.active = false;
      wrapper.removeEventListener("mousemove", handleMove);
    }
    ScrollTrigger.create({
      trigger: wrapper,
      start: "top bottom",
      end: "bottom top",
      onEnter: start,
      onEnterBack: start,
      onLeave: stop,
      onLeaveBack: stop
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth < options.minWidth) {
        stop();
      } else {
        start();
      }
    });
  }
  initImageTrail({
    minWidth: 992,
    moveDistance: 15
  });
});
