(() => {
  "use strict";
  const safeUrl = value => {
    try { const url = new URL(value); return url.protocol === "https:" ? url.href : null; }
    catch { return null; }
  };
  const makeLink = (label, value) => {
    const href = safeUrl(value);
    if (!href) return null;
    const link = document.createElement("a");
    link.className = "download";
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = label;
    return link;
  };
  const element = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  };
  async function load() {
    const response = await fetch("./data/catalog.json", { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json();
    if (Array.isArray(data.items) && data.items.length) {
      const section = element("section", "guide-section");
      const heading = element("div", "section-heading");
      const titleBlock = element("div");
      titleBlock.append(element("div", "eyebrow", "إضافات MORS"), element("h2", "", "أدوات ومواقع إضافية"), element("p", "", "مواقع وأدوات أضيفت من لوحة التحكم."));
      heading.append(titleBlock);
      const grid = element("div", "grid");
      for (const item of data.items) {
        const card = element("article", "card");
        const top = element("div", "cardhead");
        const icon = element("div", "icon", item.kind === "موقع" ? "↗" : "⚙");
        icon.style.cssText = "background:#a0323f;color:#fff";
        const tag = element("span", "windows", item.category || item.kind || "MORS");
        top.append(icon, tag);
        const title = element("h2", "name", item.title || "");
        const desc = element("p", "desc", item.description || "");
        const foot = element("div", "foot");
        const web = makeLink("زيارة الموقع", item.websiteUrl);
        const download = makeLink("تحميل", item.downloadUrl);
        if (web) foot.append(web);
        if (download) foot.append(download);
        card.append(top, title, desc, foot);
        grid.append(card);
      }
      section.append(heading, grid);
      document.querySelector(".guide-section")?.before(section);
    }
    const target = document.querySelector(".guide-section");
    if (target && Array.isArray(data.tutorials) && data.tutorials.length) {
      target.querySelector(".guide-empty")?.remove();
      const grid = element("div", "social-grid");
      for (const guide of data.tutorials) {
        const card = element("article", "social-card");
        const info = element("span");
        info.append(element("strong", "", guide.title || "شرح"), element("small", "", guide.description || ""));
        card.append(info);
        const link = makeLink("مشاهدة الشرح", guide.url);
        if (link) card.append(link);
        grid.append(card);
      }
      target.append(grid);
    }
  }
  load().catch(() => {});
})();