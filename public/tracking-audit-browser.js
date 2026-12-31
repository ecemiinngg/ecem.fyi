(function () {
  var STORE = "ecem-tracking-audit-browser-v1";
  var EMAIL = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  var PHONE = /\+\d{8,15}\b/g;
  var MEASUREMENT =
    /googletagmanager\.com|google-analytics\.com|analytics\.google\.com|googleadservices\.com|googleads\.g\.doubleclick\.net|doubleclick\.net|facebook\.com\/tr|facebook\.net|\/g\/collect|\/g\/s\/collect|\/j\/collect|\/ccm\/collect|\/ccm\/s\/collect|\/gtm\.js|\/gtag\/js|\/pagead\//i;

  function redact(value) {
    return String(value || "")
      .replace(EMAIL, "redacted-email")
      .replace(PHONE, "redacted-phone");
  }

  function cookieNames() {
    return document.cookie
      .split(";")
      .map(function (part) {
        return part.split("=")[0].trim();
      })
      .filter(Boolean)
      .slice(0, 80);
  }

  function resourceUrls() {
    var entries = [];
    try {
      entries = performance.getEntriesByType("resource").concat(performance.getEntriesByType("navigation"));
    } catch {
      entries = [];
    }
    var urls = [];
    for (var i = 0; i < entries.length && urls.length < 200; i += 1) {
      var name = entries[i] && entries[i].name;
      if (!name || name.indexOf("http") !== 0) continue;
      if (!MEASUREMENT.test(name)) continue;
      urls.push(redact(name).slice(0, 500));
    }
    return urls;
  }

  function dataLayerSummary() {
    var layer = window.dataLayer;
    var consent = [];
    var events = [];
    if (!layer || typeof layer.length !== "number") {
      return { length: 0, consent: consent, events: events, latestConsent: null };
    }
    for (var i = 0; i < layer.length; i += 1) {
      var entry = layer[i];
      var values = [];
      if (entry && typeof entry.length === "number") {
        for (var j = 0; j < Math.min(entry.length, 4); j += 1) values.push(entry[j]);
      }
      var command = values[0] === "consent" ? values[1] : null;
      var payload = values[2] && typeof values[2] === "object" ? values[2] : null;
      if (!command && entry && entry[0] === "consent") {
        command = entry[1];
        payload = entry[2];
      }
      if ((command === "default" || command === "update") && payload) {
        consent.push({
          command: command,
          ad_storage: payload.ad_storage || null,
          analytics_storage: payload.analytics_storage || null,
          ad_user_data: payload.ad_user_data || null,
          ad_personalization: payload.ad_personalization || null,
        });
      }
      if (entry && typeof entry.event === "string" && events.length < 30) {
        events.push(String(entry.event).slice(0, 60));
      }
    }
    return {
      length: layer.length,
      consent: consent.slice(-6),
      events: events,
      latestConsent: consent.length ? consent[consent.length - 1] : null,
    };
  }

  function gtmIds() {
    var ids = [];
    var manager = window.google_tag_manager;
    if (manager) {
      Object.keys(manager).forEach(function (key) {
        if (/^GTM-[A-Z0-9]+$/.test(key)) ids.push(key);
      });
    }
    var html = document.documentElement ? document.documentElement.innerHTML : "";
    var matches = html.match(/GTM-[A-Z0-9]+/g) || [];
    matches.forEach(function (id) {
      if (ids.indexOf(id) === -1) ids.push(id);
    });
    return ids.slice(0, 5);
  }

  function pixelIds() {
    var ids = [];
    try {
      var state = window.fbq && window.fbq.getState && window.fbq.getState();
      var pixels = state && (state.pixels || state.pixelList);
      if (pixels && pixels.length) {
        for (var i = 0; i < pixels.length; i += 1) {
          var id = String(pixels[i].id || pixels[i].pixelId || "");
          if (/^\d{5,20}$/.test(id) && ids.indexOf(id) === -1) ids.push(id);
        }
      }
    } catch {
      ids = ids;
    }
    return ids.slice(0, 8);
  }

  function cmpName() {
    var html = document.documentElement ? document.documentElement.innerHTML : "";
    var checks = [
      ["OneTrust", /onetrust|optanon|cookielaw\.org/i],
      ["Cookiebot", /cookiebot/i],
      ["Efilli", /efilli/i],
      ["CookieSeal", /cookieseal|cookie-seal/i],
      ["Usercentrics", /usercentrics/i],
      ["Didomi", /didomi/i],
      ["CookieYes", /cookieyes/i],
    ];
    if (window.OneTrust || window.Optanon) return "OneTrust";
    if (window.Cookiebot) return "Cookiebot";
    if (window.CookieSeal || window.cookieSeal) return "CookieSeal";
    for (var i = 0; i < checks.length; i += 1) {
      if (checks[i][1].test(html)) return checks[i][0];
    }
    if (document.querySelector("efilli-layout-dynamic")) return "Efilli";
    return null;
  }

  function consentState(summary) {
    try {
      if (window.OnetrustActiveGroups) return "OneTrust groups " + String(window.OnetrustActiveGroups).slice(0, 80);
      if (window.Cookiebot && window.Cookiebot.consent) {
        var consent = window.Cookiebot.consent;
        return consent.marketing || consent.statistics ? "Cookiebot granted" : "Cookiebot not granted";
      }
    } catch {
      return null;
    }
    var latest = summary.latestConsent;
    if (!latest) return null;
    return latest.command + ": ads " + (latest.ad_storage || "unset") + ", analytics " + (latest.analytics_storage || "unset");
  }

  function bannerVisible() {
    var selectors = [
      "#onetrust-banner-sdk",
      "#CybotCookiebotDialog",
      "efilli-layout-dynamic",
      "#cookieseal-banner",
      "#didomi-notice",
      "#usercentrics-root",
    ];
    for (var i = 0; i < selectors.length; i += 1) {
      var node = document.querySelector(selectors[i]);
      if (!node) continue;
      var rect = node.getBoundingClientRect ? node.getBoundingClientRect() : { width: 1, height: 1 };
      if (rect.width > 0 || rect.height > 0 || (node.shadowRoot && node.shadowRoot.textContent)) return true;
    }
    var text = (document.body && document.body.innerText) || "";
    return /kabul et|accept all|tümünü kabul|tumunu kabul/i.test(text) && /çerez|cookie|consent/i.test(text);
  }

  function snapshot() {
    var summary = dataLayerSummary();
    return {
      capturedAt: new Date().toISOString(),
      url: redact(location.href).slice(0, 500),
      title: redact(document.title || "").slice(0, 180),
      resources: resourceUrls(),
      cookieNames: cookieNames(),
      gtmIds: gtmIds(),
      pixelIds: pixelIds(),
      cmp: cmpName(),
      consentState: consentState(summary),
      consentDefault: summary.latestConsent,
      dataLayer: {
        length: summary.length,
        consent: summary.consent,
        events: summary.events,
      },
      bannerVisible: bannerVisible(),
    };
  }

  function show(message, json) {
    var existing = document.getElementById("ecem-tracking-audit-panel");
    if (existing) existing.remove();
    var panel = document.createElement("div");
    panel.id = "ecem-tracking-audit-panel";
    panel.setAttribute(
      "style",
      "position:fixed;z-index:2147483647;right:16px;bottom:16px;max-width:380px;background:#fff;color:#1c1917;border:1px solid #d6d3d1;padding:14px 16px;font:14px/1.45 sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.12)",
    );
    var text = document.createElement("p");
    text.textContent = message;
    text.setAttribute("style", "margin:0 0 10px");
    panel.appendChild(text);
    var area = document.createElement("textarea");
    area.value = json;
    area.readOnly = true;
    area.setAttribute("style", "width:100%;height:90px;font:11px/1.3 monospace");
    panel.appendChild(area);
    var close = document.createElement("button");
    close.type = "button";
    close.textContent = "Close";
    close.setAttribute("style", "display:block;margin-top:10px");
    close.onclick = function () {
      panel.remove();
    };
    panel.appendChild(close);
    document.documentElement.appendChild(panel);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(json).catch(function () {});
    }
    console.log(json);
  }

  function finish() {
    var current = snapshot();
    var saved = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(STORE) || "null");
    } catch {
      saved = null;
    }

    var payload;
    var message;
    if (saved && saved.host === location.hostname && saved.before) {
      var beforeUrls = {};
      (saved.before.resources || []).forEach(function (url) {
        beforeUrls[url] = true;
      });
      var fresh = current.resources.filter(function (url) {
        return !beforeUrls[url];
      });
      payload = {
        tool: "tracking-audit-browser",
        version: 1,
        pageUrl: current.url,
        before: saved.before,
        after: {
          capturedAt: current.capturedAt,
          url: current.url,
          title: current.title,
          resources: fresh.length ? fresh : current.resources,
          cookieNames: current.cookieNames,
          gtmIds: current.gtmIds,
          pixelIds: current.pixelIds,
          cmp: current.cmp,
          consentState: current.consentState,
          consentDefault: current.consentDefault,
          dataLayer: current.dataLayer,
          bannerVisible: current.bannerVisible,
        },
      };
      message =
        "After-consent snapshot copied. Paste the JSON into Scan in your own browser on the Tracking Audit page. Cookie values were not collected.";
      try {
        sessionStorage.removeItem(STORE);
      } catch {}
    } else {
      payload = {
        tool: "tracking-audit-browser",
        version: 1,
        pageUrl: current.url,
        before: current,
        after: null,
      };
      try {
        sessionStorage.setItem(STORE, JSON.stringify({ host: location.hostname, before: current }));
      } catch {}
      message = current.bannerVisible
        ? "Before-consent snapshot copied. Accept the banner, then run this snippet again."
        : "Snapshot copied. If a banner is still waiting, accept it and run this again. Then paste the JSON into the Tracking Audit page.";
    }

    show(message, JSON.stringify(payload, null, 2));
  }

  setTimeout(finish, 1200);
})();
