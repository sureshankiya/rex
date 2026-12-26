/* REX ENGINEERING - shared site behaviour (no dependencies). */
(function () {
  "use strict";
  var F = window.FIRM || {};
  var P = window.PROJECTS || [];
  var CATS = window.CATEGORIES || [];
  var body = document.body;
  var page = body.getAttribute("data-page") || "";
  var BASE = body.getAttribute("data-base") || "";          // "../" on pages inside /projects/

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function mail(subject, text) {
    return "mailto:" + F.email + "?subject=" + encodeURIComponent(subject) + (text ? "&body=" + encodeURIComponent(text) : "");
  }
  function byId(id) { return P.filter(function (p) { return p.id === id; })[0]; }
  function where(p) { return p.city ? p.city : "Location withheld"; }
  function projectUrl(p) { return BASE + "projects/" + encodeURIComponent(p.id) + ".html"; }
  /* wide-flange section */
  var MARK = '<svg viewBox="0 0 26 30" aria-hidden="true"><path d="M0 0h26v6H16v18h10v6H0v-6h10V6H0z"/></svg>';

  var NAV = [
    ["projects.html", "Projects", "projects"],
    ["services.html", "Services", "services"],
    ["faq.html", "FAQ", "faq"],
    ["about.html", "About", "about"],
    ["contact.html", "Contact", "contact"]
  ];

  /* ------------------------------------------------------------ header / footer */
  function renderHeader() {
    var host = $("#site-header");
    if (!host) return;
    var links = NAV.map(function (n) {
      var cur = page === n[2] || (page === "project" && n[2] === "projects");
      return '<a href="' + BASE + n[0] + '"' + (cur ? ' aria-current="page"' : "") + ">" + n[1] + "</a>";
    }).join("");
    host.className = "site-header";
    host.innerHTML = '<div class="wrap"><a class="brand" href="' + BASE + 'index.html" aria-label="' + esc(F.name) + ' home">' + MARK + esc(F.name) + "</a>" +
      '<button class="nav-toggle" aria-expanded="false" aria-controls="nav">Menu</button>' +
      '<nav class="nav" id="nav" aria-label="Main">' + links + '<a class="btn" href="' + BASE + 'contact.html">Request a quote</a></nav></div>';
    var btn = $(".nav-toggle", host), nav = $("#nav", host);
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
      btn.textContent = open ? "Close" : "Menu";
    });
  }

  function renderFooter() {
    var host = $("#site-footer");
    if (!host) return;
    host.className = "site-footer";
    var contact = '<li><a href="mailto:' + esc(F.email) + '">' + esc(F.email) + "</a></li>" +
      (F.phone ? '<li><a href="tel:' + esc(F.phone.replace(/[^+\d]/g, "")) + '">' + esc(F.phone) + "</a></li>" : "") +
      (F.fiverr && F.fiverr.url ? '<li><a href="' + esc(F.fiverr.url) + '" rel="noopener" target="_blank">Fiverr profile</a></li>' : "") +
      (F.serviceArea ? "<li>" + esc(F.serviceArea) + "</li>" : "");
    host.innerHTML = '<div class="wrap"><div class="cols">' +
      '<div><a class="brand" href="' + BASE + 'index.html">' + MARK + esc(F.name) + "</a><p>" + esc(F.tagline) + "</p></div>" +
      "<ul>" + NAV.map(function (n) { return '<li><a href="' + BASE + n[0] + '">' + n[1] + "</a></li>"; }).join("") + "</ul>" +
      "<ul>" + contact + "</ul></div>" +
      '<p class="fine">&copy; ' + new Date().getFullYear() + " " + esc(F.name) + ". Sheets shown are portfolio samples, not for construction.</p></div>";
  }

  /* ------------------------------------------------------------ lightbox */
  var lb, lbItems = [], lbIndex = 0, lbOpener = null;
  function ensureLightbox() {
    if (lb) return lb;
    lb = document.createElement("dialog");
    lb.className = "lightbox";
    lb.setAttribute("aria-label", "Drawing viewer");
    lb.innerHTML = '<div class="lb"><div class="lb__bar"><span id="lbCount"></span><span>' +
      '<button id="lbPrev" aria-label="Previous sheet">Previous</button> ' +
      '<button id="lbNext" aria-label="Next sheet">Next</button> ' +
      '<button id="lbClose" aria-label="Close viewer">Close</button></span></div>' +
      '<div class="lb__stage" id="lbStage"><img id="lbImg" alt=""></div><div class="lb__cap" id="lbCap"></div></div>';
    body.appendChild(lb);
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
    $("#lbClose", lb).addEventListener("click", function () { lb.close(); });
    $("#lbPrev", lb).addEventListener("click", function () { step(-1); });
    $("#lbNext", lb).addEventListener("click", function () { step(1); });
    $("#lbStage", lb).addEventListener("click", function (e) { if (e.target.id === "lbImg") this.classList.toggle("zoom"); });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { step(1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { step(-1); e.preventDefault(); }
    });
    lb.addEventListener("close", function () { if (lbOpener && lbOpener.focus) lbOpener.focus(); });
    return lb;
  }
  function show() {
    var it = lbItems[lbIndex];
    $("#lbStage", lb).classList.remove("zoom");
    var img = $("#lbImg", lb);
    img.src = it.src; img.alt = it.alt;
    $("#lbCap", lb).textContent = it.caption;
    $("#lbCount", lb).textContent = "Sheet " + (lbIndex + 1) + " of " + lbItems.length + ". Select the image to zoom.";
    $("#lbPrev", lb).disabled = $("#lbNext", lb).disabled = lbItems.length < 2;
  }
  function step(d) { lbIndex = (lbIndex + d + lbItems.length) % lbItems.length; show(); }
  function openLightbox(items, i, opener) {
    ensureLightbox();
    lbItems = items; lbIndex = i; lbOpener = opener || null;
    show();
    if (!lb.open) lb.showModal();
  }

  /* ------------------------------------------------------------ shared components */
  function card(p) {
    return '<a class="tile" href="' + projectUrl(p) + '"><img loading="lazy" width="960" height="640" src="' + BASE + esc(p.card || p.cover) + '" alt="">' +
      "<h3>" + esc(p.title) + "</h3><p>" + esc(where(p)) + "<br>" + esc(p.size) + "</p></a>";
  }

  function renderTestimonials(host, limit) {
    if (!host) return;
    host.innerHTML = (F.testimonials || []).slice(0, limit || 99).map(function (r) {
      return '<figure class="quote"><blockquote>&ldquo;' + esc(r.quote) + "&rdquo;</blockquote>" +
        "<figcaption>" + esc(r.who) + ", " + esc(r.where) + ". " + esc(r.rating) + " out of 5" + (r.service ? "<br>" + esc(r.service) : "") + "</figcaption></figure>";
    }).join("");
  }
  function ratingText() { return F.fiverr.rating + " out of 5 from " + F.fiverr.reviews + " Fiverr reviews"; }

  /* ------------------------------------------------------------ pages */
  function initHome() {
    var featured = P.filter(function (p) { return p.featured; }).slice(0, 6);
    var g = $("#featured");
    if (g) g.innerHTML = featured.map(card).join("");
    var types = $("#types");
    if (types) types.innerHTML = CATS.map(function (c) {
      var n = P.filter(function (p) { return p.category === c; }).length;
      return n ? '<a href="projects.html?cat=' + encodeURIComponent(c) + '">' + esc(c) + "</a> <span>" + n + "</span>" : "";
    }).map(function (x) { return x && "<div>" + x + "</div>"; }).join("");
    $$("[data-stat='projects']").forEach(function (e) { e.textContent = P.length; });
    if (F.fiverr && $("#rating")) $("#rating").textContent = ratingText();
    renderTestimonials($("#testimonials"), 3);
    // structured data for search engines
    var ld = { "@context": "https://schema.org", "@type": "ProfessionalService", name: F.name, description: F.tagline,
      url: F.siteUrl || undefined, email: F.email, telephone: F.phone || undefined, areaServed: F.serviceArea,
      knowsAbout: ["Structural engineering", "Steel design", "Cold-formed steel", "Connection design", "Foundation design",
        "Reinforced concrete design", "Wood framing", "Seismic and wind design",
        "Indian Standards (IS 456, IS 800, IS 875, IS 1893)"], sameAs: F.fiverr && F.fiverr.url ? [F.fiverr.url] : undefined };
    var s = document.createElement("script"); s.type = "application/ld+json"; s.textContent = JSON.stringify(ld);
    document.head.appendChild(s);
  }

  function initProjects() {
    var params = new URLSearchParams(location.search);
    var current = params.get("cat") || "All";
    if (current !== "All" && CATS.indexOf(current) < 0) current = "All";
    var bar = $("#filters"), grid = $("#grid");
    function paint() {
      var list = P.filter(function (p) { return current === "All" || p.category === current; });
      grid.innerHTML = list.length ? list.map(card).join("") : '<p>No projects of this type yet.</p>';
      $$("button", bar).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-cat") === current); });
    }
    bar.innerHTML = ["All"].concat(CATS).map(function (c) {
      var n = c === "All" ? P.length : P.filter(function (p) { return p.category === c; }).length;
      return '<button type="button" data-cat="' + esc(c) + '" aria-pressed="false">' + esc(c) + " <span>" + n + "</span></button>";
    }).join("");
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      current = b.getAttribute("data-cat");
      if (history.replaceState) history.replaceState(null, "", current === "All" ? "projects.html" : "projects.html?cat=" + encodeURIComponent(current));
      paint();
    });
    paint();
  }

  /* static project pages (generated by tools/build.py) */
  function initProject() {
    var p = byId(body.getAttribute("data-project"));
    if (!p) return;
    var items = p.sheets.map(function (s) { return { src: BASE + s.src, caption: s.caption, alt: p.title + " - " + s.caption }; });
    var gal = $("#gallery");
    if (gal) gal.addEventListener("click", function (e) {
      var b = e.target.closest(".thumb");
      if (b) openLightbox(items, +b.getAttribute("data-i"), b);
    });
    var cov = $("#openCover");
    if (cov) cov.addEventListener("click", function () { openLightbox(items, p.coverIndex || 0, cov); });
    var req = $("#requestSet");
    if (req) req.setAttribute("href", mail("Drawing set request: " + p.title + (p.city ? " (" + p.city + ")" : ""),
      "Hello,\n\nI'd like to request the full drawing set / calculations for \"" + p.title + "\".\n\nName:\nCompany:\nPurpose:\n\nThank you."));
  }

  /* old URL format project.html?id=... -> static page */
  function initLegacyProject() {
    var id = new URLSearchParams(location.search).get("id");
    var p = id && byId(id);
    location.replace(p ? projectUrl(p) : "projects.html");
  }

  function initContact() {
    var form = $("#contactForm");
    if (!form) return;
    var sel = $("#ptype");
    sel.innerHTML = CATS.concat(["Calculations only", "Plan-check corrections", "Something else"]).map(function (c) { return "<option>" + esc(c) + "</option>"; }).join("");
    var pre = new URLSearchParams(location.search).get("project");
    if (pre) $("#message").value = "Re: " + pre + "\n\n";
    var upload = $("#uploadRow");
    var uploads = !!F.formEndpoint && F.formUploads !== false;
    if (upload) {
      upload.hidden = !uploads;
      $$("input[type=file]", upload).forEach(function (i) { i.disabled = !uploads; });  // disabled fields are not submitted
    }
    var out = $("#status"), btn = $("button[type=submit]", form);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (btn.disabled) return;
      var d = new FormData(form);
      if (!String(d.get("name") || "").trim() || !String(d.get("email") || "").trim() || !String(d.get("message") || "").trim()) {
        out.textContent = "Please add your name, email and a few project details.";
        return;
      }
      if (!form.elements.email.checkValidity()) {
        out.textContent = "Please check your email address - we need it to reply.";
        form.elements.email.focus();
        return;
      }
      if (F.formEndpoint) {
        out.textContent = "Sending... this can take a minute.";
        btn.disabled = true;                                  // a double click must not send the enquiry twice
        var json = {};
        d.forEach(function (v, k) { if (typeof v === "string") json[k] = v; });
        var req = uploads ? { method: "POST", body: d, headers: { Accept: "application/json" } }
          : { method: "POST", body: JSON.stringify(json), headers: { Accept: "application/json", "Content-Type": "application/json" } };
        if (window.AbortSignal && AbortSignal.timeout) req.signal = AbortSignal.timeout(120000);   // FormSubmit has taken 70 s to answer
        fetch(F.formEndpoint, req)
          .then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (j) {
              if (!r.ok || j.success === false || j.success === "false") throw new Error(j.message || r.status);
            });
          })
          .then(function () {
            form.reset();
            out.textContent = "Thanks - your request has been sent. We'll reply by email.";
          })
          .catch(function () { out.textContent = "Sorry, that didn't go through. Please email " + F.email + " instead."; })
          .then(function () { btn.disabled = false; });
        return;
      }
      var text = "Name: " + d.get("name") + "\nEmail: " + d.get("email") + "\nProject type: " + d.get("ptype") +
        "\nProject location: " + d.get("city") + "\n\n" + d.get("message");
      out.textContent = "Opening your email app... if nothing happens, write to " + F.email + " and attach your plans.";
      window.location.href = mail("Project inquiry - " + d.get("ptype"), text);
    });
  }

  function initFirmText() {
    if (F.name && F.name !== "REX ENGINEERING") {
      document.title = document.title.replace(/REX ENGINEERING/g, F.name);
      var m = $('meta[name="description"]');
      if (m) m.setAttribute("content", m.getAttribute("content").replace(/REX ENGINEERING/g, F.name));
    }
    $$("[data-firm='name']").forEach(function (e) { e.textContent = F.name; });
    $$("[data-firm='principal']").forEach(function (e) {
      if (F.principal) { e.textContent = F.principal; return; }
      var box = e.closest("[data-firm-optional]");
      (box || e).hidden = true;
    });
    $$("[data-firm='email']").forEach(function (e) { e.textContent = F.email; e.setAttribute("href", "mailto:" + F.email); });
    $$("[data-firm='area']").forEach(function (e) { e.textContent = F.serviceArea || ""; });
    $$("[data-firm='phone-row']").forEach(function (e) { if (!F.phone) e.hidden = true; });
    $$("[data-firm='phone']").forEach(function (e) { e.textContent = F.phone || ""; });
    $$("[data-firm='fiverr']").forEach(function (e) {
      if (F.fiverr && F.fiverr.url) e.setAttribute("href", F.fiverr.url); else e.hidden = true;
    });
    $$("[data-firm='fiverr-response']").forEach(function (e) { if (F.fiverr) e.textContent = F.fiverr.responseTime; });
    $$("[data-firm='fiverr-stats']").forEach(function (e) {
      if (F.fiverr) e.textContent = ratingText() + ". Average response " + F.fiverr.responseTime + ".";
    });
    var cred = $("#credentials");
    if (cred) {
      if (F.credentials && F.credentials.length) cred.innerHTML = F.credentials.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("");
      else cred.parentElement.hidden = true;
    }
    ["codes", "software"].forEach(function (k) {
      $$("[data-list='" + k + "']").forEach(function (e) { e.textContent = (F[k] || []).join(", "); });
    });
    renderTestimonials($("#testimonialsAll"));
  }

  /* FAQ: open the question named in the URL hash, and publish FAQPage structured data built from the page */
  function initFaq() {
    function openHash() {
      var d = location.hash && document.getElementById(location.hash.slice(1));
      if (d && d.tagName === "DETAILS") { d.open = true; d.scrollIntoView({ block: "start" }); }
    }
    openHash();
    window.addEventListener("hashchange", openHash);
    var qa = $$(".faq details").map(function (d) {
      return { "@type": "Question", name: $("summary", d).textContent.trim(),
        acceptedAnswer: { "@type": "Answer", text: $(".a", d).textContent.replace(/\s+/g, " ").trim() } };
    });
    var s = document.createElement("script"); s.type = "application/ld+json";
    s.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: qa });
    document.head.appendChild(s);
  }

  renderHeader();
  renderFooter();
  initFirmText();
  if (page === "home") initHome();
  if (page === "projects") initProjects();
  if (page === "project") initProject();
  if (page === "project-legacy") initLegacyProject();
  if (page === "contact") initContact();
  if (page === "faq") initFaq();
})();
