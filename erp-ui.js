/* Shared Drawer / File Preview / Item Review Helper for ISLEC Role Portals */
(function (global) {
  "use strict";
  let previewUrl = null;

  function ensurePreviewModal() {
    if (document.getElementById("erpPrevModal")) return;
    const div = document.createElement("div");
    div.id = "erpPrevModal";
    div.className = "modal-bg";
    div.innerHTML = `
      <div class="modal-box">
        <div class="modal-head">
          <h3 id="erpPrevTitle">File Preview</h3>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-primary btn-sm" id="erpPrevDl" style="display:none;">Download</button>
            <button type="button" class="btn btn-sm" id="erpPrevClose">Close</button>
          </div>
        </div>
        <div class="modal-body" id="erpPrevBody"></div>
      </div>`;
    document.body.appendChild(div);
    const close = () => {
      div.classList.remove("open");
      document.getElementById("erpPrevBody").innerHTML = "";
      if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
    };
    document.getElementById("erpPrevClose").onclick = close;
    div.onclick = (e) => { if (e.target.id === "erpPrevModal") close(); };
  }

  async function previewVersion(vr, titleLabel, notify) {
    ensurePreviewModal();
    const m = document.getElementById("erpPrevModal");
    const t = document.getElementById("erpPrevTitle");
    const b = document.getElementById("erpPrevBody");
    const dl = document.getElementById("erpPrevDl");
    t.textContent = `${titleLabel} · v${vr.v} · ${vr.name}`;
    dl.style.display = "none";
    if (vr.demo || !vr.key) {
      b.innerHTML = `<div class="alert-box copper"><strong>Sample record (${ERP.esc(vr.name)}).</strong> When faculty uploads a real file on this browser, you can preview and download its exact bytes here.</div>`;
      m.classList.add("open");
      return;
    }
    try {
      const rec = await ERP.getFile(vr.key);
      if (!rec || !rec.blob) {
        b.innerHTML = `<div class="alert-box red">File bytes not found in this browser's IndexedDB. (Cross-device sharing needs a cloud backend.)</div>`;
        m.classList.add("open");
        return;
      }
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = URL.createObjectURL(rec.blob);
      dl.style.display = "inline-flex";
      dl.onclick = () => ERP.downloadUploadedFile(vr, notify);
      const mt = (rec.type || "").toLowerCase();
      const nm = (rec.name || "").toLowerCase();
      if (mt === "application/pdf" || nm.endsWith(".pdf")) {
        b.innerHTML = `<iframe class="preview-frame" src="${previewUrl}" title="${ERP.esc(rec.name)}"></iframe>`;
      } else if (mt.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/.test(nm)) {
        b.innerHTML = `<img class="preview-img" src="${previewUrl}" alt="${ERP.esc(rec.name)}" />`;
      } else if (mt.startsWith("text/") || /\.(txt|csv)$/.test(nm)) {
        const txt = await rec.blob.text();
        b.innerHTML = `<pre style="background:var(--alt);border:1px solid var(--border);border-radius:8px;padding:12px;white-space:pre-wrap;font-size:12px;margin:0;max-height:60dvh;overflow:auto;">${ERP.esc(txt.slice(0, 20000))}</pre>`;
      } else {
        b.innerHTML = `<div class="alert-box"><strong>${ERP.esc(rec.name)}</strong> (${ERP.esc(ERP.fmtBytes(rec.size))})<br />Click <strong>Download</strong> above to open this Office file locally.</div>`;
      }
      m.classList.add("open");
    } catch {
      if (notify) notify("Preview error");
    }
  }

  function renderItemsInspector(c, opts) {
    // opts: { canFlag, canApproveNa, onFlag(sno,note), onNaDecision(sno,approve), notify }
    const esc = ERP.esc;
    return ERP.GROUPS.map(([gno, glbl]) => {
      const list = ERP.ITEMS.filter((x) => x[1] === gno);
      return `
        <div class="panel" style="margin-bottom:12px;">
          <div class="panel-head" style="padding:10px 14px;"><h2 style="font-size:13.5px;">${esc(glbl)}</h2></div>
          <div>
            ${list.map(([s, , title, type]) => {
              const it = c.items[s] || { status: "pending", versions: [], val: "", note: "", naReason: "" };
              const last = (it.versions || [])[(it.versions || []).length - 1];
              const cls = it.status === "done" ? "b-green" : it.status === "flagged" ? "b-red" : it.status === "na_pending" ? "b-copper" : "b-amber";
              const lbl = it.status === "done" ? "Done" : it.status === "flagged" ? "Flagged" : it.status === "na_pending" ? "N/A Pending" : it.status === "na_approved" ? "N/A OK" : "Pending";
              return `
                <div class="item-row">
                  <div style="flex:1;min-width:200px;">
                    <strong style="color:var(--navy);">#${s}</strong> ${esc(title)}
                    ${last ? `<div style="font-size:11.5px;color:var(--green);margin-top:2px;">File: <strong>${esc(last.name)}</strong> (${esc(last.sizeLabel)} · v${last.v}${last.demo ? " sample" : ""})</div>` : ""}
                    ${!last && it.val && type !== "auto" && type !== "master" ? `<div style="font-size:11.5px;color:var(--ink-2);margin-top:2px;">${esc(String(it.val).slice(0, 110))}</div>` : ""}
                    ${it.note ? `<div style="font-size:11.5px;color:var(--red);margin-top:2px;"><strong>Flag:</strong> ${esc(it.note)}</div>` : ""}
                    ${it.naReason ? `<div style="font-size:11.5px;color:var(--copper);margin-top:2px;"><strong>N/A Reason:</strong> ${esc(it.naReason)}</div>` : ""}
                  </div>
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span class="badge ${cls}">${lbl}</span>
                    ${last ? `<button type="button" class="btn btn-sm" data-ui-prev="${s}" data-ui-v="${last.v}">View</button><button type="button" class="btn btn-sm" data-ui-dl="${s}" data-ui-v="${last.v}">Download</button>` : ""}
                    ${opts.canApproveNa && it.status === "na_pending" ? `<button type="button" class="btn btn-green btn-sm" data-ui-na-ok="${s}">Approve N/A</button><button type="button" class="btn btn-danger btn-sm" data-ui-na-no="${s}">Reject</button>` : ""}
                    ${opts.canFlag && type !== "auto" && type !== "master" ? `<button type="button" class="btn btn-danger btn-sm" data-ui-flag="${s}">Flag</button>` : ""}
                  </div>
                </div>`;
            }).join("")}
          </div>
        </div>`;
    }).join("");
  }

  function bindItemsInspector(container, c, opts) {
    container.querySelectorAll("[data-ui-prev]").forEach((b) => {
      b.onclick = () => {
        const s = Number(b.dataset.uiPrev), v = Number(b.dataset.uiV);
        const vr = (c.items[s].versions || []).find((x) => x.v === v);
        if (vr) previewVersion(vr, `#${s}`, opts.notify);
      };
    });
    container.querySelectorAll("[data-ui-dl]").forEach((b) => {
      b.onclick = () => {
        const s = Number(b.dataset.uiDl), v = Number(b.dataset.uiV);
        const vr = (c.items[s].versions || []).find((x) => x.v === v);
        if (vr) ERP.downloadUploadedFile(vr, opts.notify);
      };
    });
    container.querySelectorAll("[data-ui-flag]").forEach((b) => {
      b.onclick = () => {
        const s = Number(b.dataset.uiFlag);
        const note = prompt(`Correction note for #${s}:`, c.items[s].note || "");
        if (note === null || !note.trim()) return;
        if (opts.onFlag) opts.onFlag(s, note.trim());
      };
    });
    container.querySelectorAll("[data-ui-na-ok]").forEach((b) => {
      b.onclick = () => opts.onNaDecision && opts.onNaDecision(Number(b.dataset.uiNaOk), true);
    });
    container.querySelectorAll("[data-ui-na-no]").forEach((b) => {
      b.onclick = () => opts.onNaDecision && opts.onNaDecision(Number(b.dataset.uiNaNo), false);
    });
  }

  function buildLogoMark() {
    return `<svg viewBox="0 0 36 36" width="26" height="26"><rect width="36" height="36" rx="5" fill="#111a5a"/><circle cx="18" cy="7.5" r="3.4" fill="#fff"/><polygon points="16.4,12.5 16.4,28 8,28" fill="#fff"/><polygon points="19.6,12.5 19.6,28 28,28" fill="#fff"/><polygon points="6,30.5 13,22 10.5,30.5" fill="#c95e24"/><polygon points="30,30.5 23,22 25.5,30.5" fill="#c95e24"/></svg>`;
  }

  global.ERPUI = { previewVersion, renderItemsInspector, bindItemsInspector, buildLogoMark };
})(window);
