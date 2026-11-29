(() => {
  "use strict";
  const safeUrl = value => { try { const u = new URL(value); return u.protocol === "https:" ? u.href : null; } catch { return null; } };
  const makeLink = (text, value) => {
    const href = safeUrl(value); if (!href) return null;
    const a = document.createElement("a"); a.className = "download"; a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = text; return a;
  };
  async function load() {
    const response = await fetch(new URL("./data/catalog.json", document.currentScript.src), { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json();
    if (Array.isArray(data.items) && data.items.length) {
      const section = document.createElement("section"); section.className = "guide-section";
      const heading = document.createElement("div"); heading.className = "section-heading";
      heading.innerHTML = '<div><div class="eyebrow">���埢 MORS</div><h2>���� 횧ퟢ �����</h2><p>�럭� ���� �� ���� �颥��.</p></div>';
      const grid = document.createElement("div"); grid.className = "grid";
      for (const item of data.items) {
        const card = document.createElement("article"); card.className = "card";
        const top = document.createElement("div"); top.className = "cardhead";
        const icon = document.createElement("div"); icon.className = "icon"; icon.textContent = item.kind === "����" ? "?" : "?"; icon.style.cssText = "background:#a0323f;color:#fff";
        const imageUrl = safeUrl(item.imageUrl);
        if (imageUrl) {
          const image = document.createElement("img");
          image.src = imageUrl; image.alt = item.title || ""; image.loading = "lazy"; image.referrerPolicy = "no-referrer";
          image.addEventListener("error", () => image.remove(), { once: true });
          icon.replaceChildren(image);
        }
        const tag = document.createElement("span"); tag.className = "windows"; tag.textContent = item.category || item.kind || "MORS"; top.append(icon, tag);
        const title = document.createElement("h2"); title.className = "name"; title.textContent = item.title || "";
        const desc = document.createElement("p"); desc.className = "desc"; desc.textContent = item.description || "";
        const foot = document.createElement("div"); foot.className = "foot";
        const web = makeLink("�� ������", item.websiteUrl); if (web) foot.append(web);
        const download = makeLink("����", item.downloadUrl); if (download) foot.append(download);
        card.append(top, title, desc, foot); grid.append(card);
      }
      section.append(heading, grid); document.querySelector(".guide-section")?.before(section);
    }
    if (Array.isArray(data.tutorials) && data.tutorials.length) {
      const target = document.querySelector(".guide-section"); if (!target) return;
      target.querySelector(".guide-empty")?.remove();
      const grid = document.createElement("div"); grid.className = "social-grid";
      for (const guide of data.tutorials) {
        const card = document.createElement("article"); card.className = "social-card";
        const info = document.createElement("span"); const title = document.createElement("strong"); title.textContent = guide.title || "���";
        const desc = document.createElement("small"); desc.textContent = guide.description || ""; info.append(title, desc); card.append(info);
        const video = makeLink("꬟짡 �鬩�", guide.url); if (video) card.append(video);
        grid.append(card);
      }
      target.append(grid);
    }
  }
  load().catch(() => {});
})();


