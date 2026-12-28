/* Shared Drawer / Proof Preview / Threaded Comment Review Helper for ISLEC Role Portals */
(function (global) {
  "use strict";
  let previewUrl = null;
  const openCommentBoxes = new Set();
  let inspFilter = "all"; // "all" | "proofs" | "flagged"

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
        <div class="modal-foot" id="erpPrevFoot" style="display:none;"></div>
      </div>`;
    document.body.appendChild(div);
    const close = () => {
      div.classList.remove("open");
      document.getElementById("erpPrevBody").innerHTML = "";
      document.getElementById("erpPrevFoot").style.display = "none";
      document.getElementById("erpPrevFoot").innerHTML = "";
      if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
    };
    document.getElementById("erpPrevClose").onclick = close;
    div.onclick = (e) => { if (e.target.id === "erpPrevModal") close(); };
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && div.classList.contains("open")) close(); });
  }

  async function previewVersion(vr, titleLabel, notify, reviewCtx) {
    ensurePreviewModal();
    const m = document.getElementById("erpPrevModal");
    const t = document.getElementById("erpPrevTitle");
    const b = document.getElementById("erpPrevBody");
    const f = document.getElementById("erpPrevFoot");
    const dl = document.getElementById("erpPrevDl");
    t.textContent = `${titleLabel} · v${vr.v} · ${vr.name}`;
    dl.style.display = "none";
    f.style.display = "none";
    f.innerHTML = "";

    if (vr.demo || !vr.key) {
      b.innerHTML = `<div class="alert-box copper"><strong>Sample placeholder (${ERP.esc(vr.name)}).</strong> When faculty uploads a real PDF, image, Word, Excel, or PPT file in this browser, its actual pages open right here.</div>`;
    } else {
      try {
        const rec = await ERP.getFile(vr.key);
        if (!rec || !rec.blob) {
          b.innerHTML = `<div class="alert-box red">File bytes not found in this browser's IndexedDB. (Cross-device sharing needs a cloud backend.)</div>`;
        } else {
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
            b.innerHTML = `<pre style="background:var(--alt);border:1px solid var(--border);border-radius:8px;padding:12px;white-space:pre-wrap;font-size:12px;margin:0;max-height:56dvh;overflow:auto;">${ERP.esc(txt.slice(0, 20000))}</pre>`;
          } else {
            b.innerHTML = `<div class="alert-box"><strong>${ERP.esc(rec.name)}</strong> (${ERP.esc(ERP.fmtBytes(rec.size))})<br />Click <strong>Download</strong> above to open this Office file locally.</div>`;
          }
        }
      } catch {
        b.innerHTML = `<div class="alert-box red">Could not preview this file.</div>`;
      }
    }

    // Inline Reviewer Comment / Mark Wrong bar directly below the proof!
    if (reviewCtx && (reviewCtx.canComment || reviewCtx.canFlag)) {
      f.style.display = "block";
      f.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;">
          <textarea id="erpPrevNote" maxlength="1000" placeholder="Write what is wrong or leave a review comment on ${ERP.esc(titleLabel)}..." style="flex:1;min-width:220px;min-height:46px;border:1px solid var(--border-strong);border-radius:7px;padding:7px 9px;font-size:12.5px;background:#fff;"></textarea>
          ${reviewCtx.canComment ? `<button type="button" class="btn btn-sm btn-primary" id="erpPrevCmtBtn">Add Comment</button>` : ""}
          ${reviewCtx.canFlag ? `<button type="button" class="btn btn-sm btn-danger" id="erpPrevFlagBtn">Mark Wrong &amp; Flag</button>` : ""}
        </div>`;
      const go = (type) => {
        const txt = document.getElementById("erpPrevNote").value.trim();
        if (!txt) { if (notify) notify("Write a comment first"); return; }
        reviewCtx.onSubmit(type, txt);
        m.classList.remove("open");
        document.getElementById("erpPrevBody").innerHTML = "";
        f.style.display = "none";
      };
      const cb = document.getElementById("erpPrevCmtBtn");
      if (cb) cb.onclick = () => go("comment");
      const fb = document.getElementById("erpPrevFlagBtn");
      if (fb) fb.onclick = () => go("flag");
    }

    m.classList.add("open");
  }

  function renderCommentsHtml(comments) {
    if (!comments || !comments.length) return "";
    const esc = ERP.esc;
    return `<div class="cmt-list">${comments.map((cm) => {
      const cls = cm.type === "flag" ? "flag" : cm.type === "reply" ? "reply" : cm.type === "resolved" ? "resolved" : "";
      const tag = cm.type === "flag" ? " · Flagged Wrong" : cm.type === "reply" ? " · Faculty Reply" : cm.type === "resolved" ? " · Re-uploaded" : "";
      return `<div class="cmt-bubble ${cls}"><div class="cmt-meta">${esc(cm.by)} (${esc(cm.role)})${tag} · ${esc(cm.at || "")}</div><div>${esc(cm.text)}</div></div>`;
    }).join("")}</div>`;
  }

  function renderItemsInspector(c, opts) {
    // opts: { canFlag, canComment, canApproveNa, onSubmitComment(sno, type, text), onNaDecision(sno, ok), notify }
    const esc = ERP.esc;
    const allCount = ERP.ITEMS.length;
    const proofCount = ERP.ITEMS.filter(([s]) => (c.items[s]?.versions || []).length > 0).length;
    const flagCount = ERP.ITEMS.filter(([s]) => c.items[s]?.status === "flagged" || (c.items[s]?.comments || []).length > 0).length;

    const filterBar = `
      <div class="insp-filters">
        <button type="button" class="insp-pill ${inspFilter === "all" ? "active" : ""}" data-if="all">All (${allCount})</button>
        <button type="button" class="insp-pill ${inspFilter === "proofs" ? "active" : ""}" data-if="proofs">Uploaded Proofs (${proofCount})</button>
        <button type="button" class="insp-pill ${inspFilter === "flagged" ? "active" : ""}" data-if="flagged">Flagged / Comments (${flagCount})</button>
      </div>`;

    const sections = ERP.GROUPS.map(([gno, glbl]) => {
      const list = ERP.ITEMS.filter((x) => {
        if (x[1] !== gno) return false;
        const it = c.items[x[0]] || {};
        if (inspFilter === "proofs") return (it.versions || []).length > 0;
        if (inspFilter === "flagged") return it.status === "flagged" || (it.comments || []).length > 0;
        return true;
      });
      if (!list.length) return "";
      return `
        <div class="panel" style="margin-bottom:12px;">
          <div class="panel-head" style="padding:10px 14px;"><h2 style="font-size:13.5px;">${esc(glbl)}</h2></div>
          <div>
            ${list.map(([s, , title, type]) => {
              const it = c.items[s] || { status: "pending", versions: [], comments: [], val: "", note: "", naReason: "" };
              const vers = it.versions || [];
              const last = vers[vers.length - 1];
              const cls = it.status === "done" ? "b-green" : it.status === "flagged" ? "b-red" : it.status === "na_pending" ? "b-copper" : "b-amber";
              const lbl = it.status === "done" ? "Done" : it.status === "flagged" ? "Wrong / Flagged" : it.status === "na_pending" ? "N/A Pending" : it.status === "na_approved" ? "N/A OK" : "Pending";
              const isOpen = openCommentBoxes.has(`${c.id}:${s}`);
              const canReview = (opts.canFlag || opts.canComment) && type !== "auto" && type !== "master";
              return `
                <div class="item-card ${it.status === "flagged" ? "is-flag" : ""}">
                  <div class="item-top">
                    <div style="flex:1;min-width:200px;">
                      <strong style="color:var(--navy);">#${s}</strong> ${esc(title)}
                      ${last ? `<div style="font-size:11.5px;color:var(--green);margin-top:2px;">Proof (${vers.length} ver): <strong>${esc(last.name)}</strong> (${esc(last.sizeLabel)} · v${last.v}${last.demo ? " sample" : ""})</div>` : ""}
                      ${!last && it.val && type !== "auto" && type !== "master" ? `<div style="font-size:11.5px;color:var(--ink-2);margin-top:2px;">${esc(String(it.val).slice(0, 140))}</div>` : ""}
                      ${it.naReason ? `<div style="font-size:11.5px;color:var(--copper);margin-top:2px;"><strong>N/A Reason:</strong> ${esc(it.naReason)}</div>` : ""}
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <span class="badge ${cls}">${lbl}</span>
                      ${last ? `<button type="button" class="btn btn-primary btn-sm" data-ui-prev="${s}" data-ui-v="${last.v}">View Proof</button><button type="button" class="btn btn-sm" data-ui-dl="${s}" data-ui-v="${last.v}">Download</button>` : ""}
                      ${opts.canApproveNa && it.status === "na_pending" ? `<button type="button" class="btn btn-green btn-sm" data-ui-na-ok="${s}">Approve N/A</button><button type="button" class="btn btn-danger btn-sm" data-ui-na-no="${s}">Reject</button>` : ""}
                      ${canReview ? `<button type="button" class="btn ${it.status === "flagged" ? "btn-danger" : ""} btn-sm" data-ui-toggle-cmt="${s}">${isOpen ? "Hide" : "Comment / Flag"}</button>` : ""}
                    </div>
                  </div>
                  ${renderCommentsHtml(it.comments)}
                  ${canReview && isOpen ? `
                    <div class="cmt-box">
                      <textarea id="cmtTxt_${s}" placeholder="Tell the faculty what is wrong or missing for #${s}..."></textarea>
                      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
                        ${opts.canComment ? `<button type="button" class="btn btn-sm btn-primary" data-ui-send-cmt="${s}" data-ui-type="comment">Post Comment</button>` : ""}
                        ${opts.canFlag ? `<button type="button" class="btn btn-sm btn-danger" data-ui-send-cmt="${s}" data-ui-type="flag">Mark Wrong &amp; Flag</button>` : ""}
                      </div>
                    </div>` : ""}
                </div>`;
            }).join("")}
          </div>
        </div>`;
    }).join("");

    return filterBar + (sections || `<div class="alert-box">No items match this filter yet.</div>`);
  }

  function bindItemsInspector(container, c, opts) {
    container.querySelectorAll("[data-if]").forEach((b) => {
      b.onclick = () => {
        inspFilter = b.dataset.if;
        if (opts.onRerender) opts.onRerender();
      };
    });
    container.querySelectorAll("[data-ui-prev]").forEach((b) => {
      b.onclick = () => {
        const s = Number(b.dataset.uiPrev), v = Number(b.dataset.uiV);
        const vr = (c.items[s].versions || []).find((x) => x.v === v);
        if (!vr) return;
        const canMod = opts.onSubmitComment && (opts.canComment || opts.canFlag);
        previewVersion(vr, `#${s}`, opts.notify, canMod ? {
          canComment: opts.canComment,
          canFlag: opts.canFlag,
          onSubmit: (type, text) => opts.onSubmitComment(s, type, text)
        } : null);
      };
    });
    container.querySelectorAll("[data-ui-dl]").forEach((b) => {
      b.onclick = () => {
        const s = Number(b.dataset.uiDl), v = Number(b.dataset.uiV);
        const vr = (c.items[s].versions || []).find((x) => x.v === v);
        if (vr) ERP.downloadUploadedFile(vr, opts.notify);
      };
    });
    container.querySelectorAll("[data-ui-toggle-cmt]").forEach((b) => {
      b.onclick = () => {
        const key = `${c.id}:${b.dataset.uiToggleCmt}`;
        if (openCommentBoxes.has(key)) openCommentBoxes.delete(key);
        else openCommentBoxes.add(key);
        if (opts.onRerender) opts.onRerender();
      };
    });
    container.querySelectorAll("[data-ui-send-cmt]").forEach((b) => {
      b.onclick = () => {
        const s = Number(b.dataset.uiSendCmt);
        const type = b.dataset.uiType;
        const inp = document.getElementById(`cmtTxt_${s}`);
        const text = inp ? inp.value.trim() : "";
        if (!text) { if (opts.notify) opts.notify("Write a comment first"); return; }
        openCommentBoxes.delete(`${c.id}:${s}`);
        if (opts.onSubmitComment) opts.onSubmitComment(s, type, text);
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

  global.ERPUI = { previewVersion, renderItemsInspector, renderCommentsHtml, bindItemsInspector, buildLogoMark };
})(window);
