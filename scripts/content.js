window.addEventListener("load", () => {
  const hostname = window.location.hostname || "";
  console.log("[SB EXT] content script loaded on", hostname, "url:", window.location.href);

  if (hostname.endsWith("storyblocks.com")) {
    console.log("[SB EXT] matched storyblocks.com");

    const ensureStyle = () => {
      if (document.getElementById("sb-ext-style")) return;
      const style = document.createElement("style");
      style.id = "sb-ext-style";
      style.textContent =
        ".sb-ext-btn{position:absolute;top:8px;right:8px;z-index:1000;padding:4px 8px;border-radius:9999px;border:none;background:rgba(0,0,0,0.7);color:#fff;font-size:12px;cursor:pointer;opacity:0;transition:opacity 0.15s ease-in-out;pointer-events:auto}" +
        ".justified-gallery-item:hover .sb-ext-btn{opacity:1}" +
        ".justified-gallery-item.sb-ext-selected{outline:3px solid #22c55e;outline-offset:2px;border-radius:0.75rem;}";
      document.head.appendChild(style);
    };

    ensureStyle();

    const bindItem = (item) => {
      if (!item || item.dataset.sbExtBound === "1") return;
      item.dataset.sbExtBound = "1";

      item.addEventListener("click", (e) => {
        const checkbox = item.querySelector('input[type="checkbox"]');
        if (!checkbox) return;
        if (e.target === checkbox) return;
        if (checkbox.disabled) return;
        if (!checkbox.checked) {
          checkbox.click();
        }
      });

      const buttonHost = item.querySelector(".stock-item") || item;
      if (buttonHost && !buttonHost.querySelector(".sb-ext-btn")) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "sb-ext-btn";
        button.textContent = "Select";
        button.addEventListener("click", (e) => {
          e.stopPropagation();
          e.preventDefault();
          const checkbox = item.querySelector('input[type="checkbox"]');
          if (checkbox && !checkbox.disabled) {
            checkbox.click();
          }
          item.classList.toggle("sb-ext-selected");
        });
        buttonHost.appendChild(button);
      }
    };

    const items = document.querySelectorAll(".justified-gallery-item");
    console.log("[SB EXT] found justified-gallery-item count:", items.length);
    items.forEach(bindItem);

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const n of m.addedNodes) {
          if (!(n instanceof Element)) continue;
          if (n.matches(".justified-gallery-item")) bindItem(n);
          n.querySelectorAll?.(".justified-gallery-item").forEach(bindItem);
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
});
