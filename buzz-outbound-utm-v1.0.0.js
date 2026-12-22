/* MJR Buzz outbound referrals v1.0.0. Cision originals are never rewritten. */
(function () {
  "use strict";
  var campaigns = Object.freeze({
    "/advertising_news": "advertising_buzz",
    "/college_news": "student_buzz",
    "/digital_news": "digital_buzz",
    "/engineering_news": "engineering_buzz",
    "/entertainment_news": "entertainment_buzz",
    "/management_news": "management_buzz",
    "/podcast_news": "podcast_buzz",
    "/radio_news": "radio_buzz",
    "/tv_news": "television_buzz",
    "/ai_news": "ai_buzz"
  });
  var campaignFor = function (host, path, search) {
    if (!/^(?:www\.)?mediajobsreport\.com$/i.test(host) ||
        new URLSearchParams(search || "").has("printpage")) return null;
    return campaigns[path.replace(/\/$/, "")] || null;
  };
  var safeKeys = new Set(["id", "p", "page", "article", "story", "post", "lang", "locale", "v"]);
  var blockedDomain = /(?:^|\.)(?:prnewswire\.com|cision\.com|newswire\.ca|prweb\.com|list-manage\.com|mailchimp\.com|chimpstatic\.com|managemydirectory\.com|jboard\.io|bit\.ly|tinyurl\.com|t\.co|linktr\.ee|sjv\.io|safelinks\.protection\.outlook\.com|lnkd\.in|ow\.ly|buff\.ly|goo\.gl|amzn\.to|youtu\.be)$/i;
  var blockedPath = /(?:^|[\/_-])(?:login|log-in|signin|sign-in|signup|sign-up|register|account|auth|oauth|sso|checkout|cart|payment|pay|unsubscribe|subscribe|reset|password|verify|token|download|apply|redirect|affiliate|tracking|track|form|forms|ipvanish-link)(?:[\/_.-]|$)/i;
  var filePath = /\.(?:pdf|zip|gz|exe|dmg|docx?|xlsx?|pptx?|csv|xml|json|jpg|jpeg|png|webp|gif|mp[34]|wav|ics|apk|bin|svg|txt|m3u8)$/i;
  function parse(raw) {
    if (typeof raw !== "string" || raw !== raw.trim() ||
        /[\x00-\x20\x7f\\]/.test(raw) || !/^https?:\/\//i.test(raw)) return null;
    try { return new URL(raw); } catch (_) { return null; }
  }
  function eligible(raw) {
    var u = parse(raw);
    if (!u || u.username || u.password || u.port) return null;
    var h = u.hostname.toLowerCase().replace(/\.$/, "");
    if (!h.includes(".") || /^(?:\d+\.){3}\d+$/.test(h) ||
        /(?:^|\.)mediajobsreport\.com$/.test(h) || blockedDomain.test(h) ||
        /(?:^|\.)(?:localhost|local|internal|test|invalid)$/.test(h) ||
        /(?:^|\.)(?:affiliate|affiliates|click|tracking|track|redirect|go|link|links)\./.test(h)) return null;
    var path;
    try { path = decodeURIComponent(u.pathname); } catch (_) { return null; }
    if (blockedPath.test(path) || filePath.test(path)) return null;
    for (var k of u.searchParams.keys()) {
      // Preserve existing campaigns, click IDs, signed and unknown queries intact.
      if (!safeKeys.has(k.toLowerCase())) return null;
    }
    return u;
  }
  function tag(raw, campaign) {
    if (!Object.values(campaigns).includes(campaign) || !eligible(raw)) return null;
    var n = raw.indexOf("#"), prefix = n < 0 ? raw : raw.slice(0,n), hash = n < 0 ? "" : raw.slice(n);
    var sep = prefix.includes("?") ? (/[?&]$/.test(prefix) ? "" : "&") : "?";
    return prefix + sep + "utm_source=mediajobsreport&utm_medium=referral&utm_campaign=" + campaign + hash;
  }
  function wrappedDestination(raw) {
    var u = parse(raw);
    if (!u || u.protocol !== "https:" || u.hostname !== "edge.prnewswire.com" ||
        u.username || u.password || u.port || u.pathname !== "/c/link/" ||
        u.searchParams.getAll("u").length !== 1 ||
        !u.searchParams.get("h") || !u.searchParams.get("o")) return null;
    // Do not edit signed redirect URLs. Only extract the public destination for a separate link.
    var destination = u.searchParams.get("u");
    return eligible(destination) ? destination : null;
  }
  function processContent(content, campaign) {
    if (content.getAttribute("data-mjr-buzz-utm") === "1") return;
    content.setAttribute("data-mjr-buzz-utm", "1");
    var direct = new Set(), wrapped = new Map();
    content.querySelectorAll("a[href]").forEach(function (a) {
      if (a.hasAttribute("download") || a.hasAttribute("onclick") || a.hasAttribute("data-mjr-no-utm") ||
          /\bsponsored\b/i.test(a.getAttribute("rel") || "") || a.closest("form,.mjr-youtube-fallback,.mjr-consent-placeholder")) return;
      var raw = a.getAttribute("href"), next = tag(raw, campaign);
      if (next) {
        a.setAttribute("href", next);
        direct.add(new URL(raw).href);
      } else {
        var dest = wrappedDestination(raw);
        if (dest) wrapped.set(new URL(dest).href, dest);
      }
    });
    // Keep the original Cision links in the article and offer one alternative per distinct destination.
    var items = Array.from(wrapped.entries()).filter(function (entry) { return !direct.has(entry[0]); });
    if (!items.length) return;
    var section = document.createElement("section");
    section.className = "mjr-buzz-direct-links";
    section.setAttribute("aria-label", "Direct website links");
    var heading = document.createElement("h3");
    heading.textContent = "Direct website links";
    section.appendChild(heading);
    var list = document.createElement("ul");
    items.forEach(function (entry) {
      var url = new URL(entry[1]), li = document.createElement("li"), a = document.createElement("a");
      a.textContent = url.hostname + (url.pathname === "/" ? "" : url.pathname);
      a.setAttribute("href", tag(entry[1], campaign));
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer nofollow");
      li.appendChild(a);
      list.appendChild(li);
    });
    section.appendChild(list);
    content.appendChild(section);
  }
  function init() {
    var campaign = campaignFor(location.hostname, location.pathname, location.search);
    if (!campaign) return;
    var root = document.getElementById("mjr-buzz-feed");
    if (!root || root.hasAttribute("data-mjr-buzz-utm-watched")) return;
    root.setAttribute("data-mjr-buzz-utm-watched", "1");
    function run() {
      if (!campaignFor(location.hostname, location.pathname, location.search)) return;
      var content = root.querySelector(".mjr-buzz-article .mjr-buzz-content");
      if (content) processContent(content, campaign);
    }
    new MutationObserver(run).observe(root, {childList: true, subtree: true});
    run();
  }
  if (typeof module === "object" && module.exports) {
    module.exports = {campaignFor: campaignFor, tag: tag, wrappedDestination: wrappedDestination, processContent: processContent};
  } else if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once: true});
    else init();
  }
})();
