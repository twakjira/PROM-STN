(function () {
  "use strict";

  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function initNav() {
    var links = all(".topnav .navlink");
    var targets = links.map(function (link) {
      return document.getElementById(link.getAttribute("href").slice(1));
    });
    function update() {
      var y = window.scrollY || window.pageYOffset || 0;
      var active = -1;
      for (var i = 0; i < targets.length; i++) {
        if (targets[i] && targets[i].offsetTop - 120 <= y) active = i;
      }
      var full = document.documentElement.scrollHeight;
      if (full > window.innerHeight + 4 && window.innerHeight + y >= full - 4) active = targets.length - 1;
      links.forEach(function (link, index) {
        if (index === active) link.classList.add("active");
        else link.classList.remove("active");
      });
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function initReveal() {
    var items = all(".reveal");
    if (!("IntersectionObserver" in window) || !items.length) return;
    document.documentElement.classList.add("reveal-on");
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04 });
    items.forEach(function (item) { observer.observe(item); });
  }

  function numberOf(text) {
    var value = parseFloat(String(text).replace(/,/g, ""));
    return isNaN(value) ? null : value;
  }

  function addBars(table, lower) {
    var rows = Array.prototype.slice.call(table.tBodies[0].rows);
    var columns = rows[0].cells.length;
    for (var c = 1; c < columns; c++) {
      var values = rows.map(function (row) { return numberOf(row.cells[c].textContent); });
      var present = values.filter(function (value) { return value !== null; });
      if (!present.length) continue;
      var min = Math.min.apply(null, present);
      var max = Math.max.apply(null, present);
      var smaller = lower.indexOf(c) >= 0;
      rows.forEach(function (row, r) {
        var value = values[r];
        if (value === null) return;
        var score = max > min ? (smaller ? (max - value) / (max - min) : (value - min) / (max - min)) : 1;
        var cell = row.cells[c];
        var text = cell.textContent;
        cell.textContent = "";
        cell.className = "num";
        cell.setAttribute("data-value", String(value));
        var bar = document.createElement("span");
        bar.className = score > 0.999 ? "cellbar best" : "cellbar";
        bar.style.setProperty("--w", (6 + 94 * score).toFixed(1));
        var number = document.createElement("span");
        number.className = "cellnum";
        number.textContent = text;
        cell.appendChild(bar);
        cell.appendChild(number);
      });
    }
  }

  function addSorting(table, lower) {
    var head = table.tHead.rows[table.tHead.rows.length - 1];
    var body = table.tBodies[0];
    var headers = Array.prototype.slice.call(head.cells);
    headers.forEach(function (th, index) {
      th.classList.add("sortable");
      th.setAttribute("tabindex", "0");
      function sort() {
        var current = th.getAttribute("aria-sort");
        var direction;
        if (current === "ascending") direction = "descending";
        else if (current === "descending") direction = "ascending";
        else direction = index === 0 || lower.indexOf(index) >= 0 ? "ascending" : "descending";
        headers.forEach(function (other) { other.removeAttribute("aria-sort"); });
        th.setAttribute("aria-sort", direction);
        var sign = direction === "ascending" ? 1 : -1;
        var rows = Array.prototype.slice.call(body.rows);
        rows.sort(function (a, b) {
          if (index === 0) return sign * a.cells[0].textContent.localeCompare(b.cells[0].textContent);
          return sign * (parseFloat(a.cells[index].getAttribute("data-value")) - parseFloat(b.cells[index].getAttribute("data-value")));
        });
        rows.forEach(function (row) { body.appendChild(row); });
      }
      th.addEventListener("click", sort);
      th.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          sort();
        }
      });
    });
  }

  function initTables() {
    var tables = all("table[data-sortable]");
    tables.forEach(function (table) {
      var lower = (table.getAttribute("data-lower") || "").split(",").filter(function (part) {
        return part !== "";
      }).map(Number);
      addBars(table, lower);
      addSorting(table, lower);
    });
    if (!("IntersectionObserver" in window)) {
      tables.forEach(function (table) { table.classList.add("bars-on"); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("bars-on");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    tables.forEach(function (table) { observer.observe(table); });
  }

  function buildViewer(root, manifest) {
    var groups = manifest.groups;
    var tabs = root.querySelector(".viewer-tabs");
    var strip = root.querySelector(".viewer-thumbs");
    var frame = root.querySelector(".viewer-frame");
    var caption = root.querySelector(".viewer-caption");
    var play = root.querySelector(".viewer-play");
    var playLabel = root.querySelector(".viewer-play-label");
    var group = -1;
    var item = 0;
    var timer = null;

    var tabButtons = groups.map(function (entry, index) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "vtab";
      button.setAttribute("role", "tab");
      button.textContent = entry.label;
      button.addEventListener("click", function () {
        stop();
        show(index, 0);
      });
      tabs.appendChild(button);
      return button;
    });

    function renderStrip() {
      strip.innerHTML = "";
      groups[group].items.forEach(function (entry, index) {
        var thumb = document.createElement("button");
        thumb.type = "button";
        thumb.className = "vthumb";
        thumb.setAttribute("aria-label", entry.caption);
        var image = document.createElement("img");
        image.src = entry.img;
        image.alt = "";
        thumb.appendChild(image);
        thumb.addEventListener("click", function () {
          stop();
          show(group, index);
        });
        strip.appendChild(thumb);
      });
    }

    function show(nextGroup, nextItem) {
      if (nextGroup !== group) {
        group = nextGroup;
        renderStrip();
        tabButtons.forEach(function (button, index) {
          if (index === group) button.classList.add("active");
          else button.classList.remove("active");
          button.setAttribute("aria-selected", index === group ? "true" : "false");
        });
      }
      item = nextItem;
      all(".vthumb", strip).forEach(function (thumb, index) {
        if (index === item) thumb.classList.add("active");
        else thumb.classList.remove("active");
      });
      var entry = groups[group].items[item];
      if (frame.getAttribute("src") !== entry.img) {
        frame.classList.add("loading");
        frame.src = entry.img;
      }
      frame.alt = entry.caption;
      caption.textContent = entry.caption;
    }

    function advance() {
      var nextGroup = group;
      var nextItem = item + 1;
      if (nextItem >= groups[group].items.length) {
        nextItem = 0;
        nextGroup = (group + 1) % groups.length;
      }
      show(nextGroup, nextItem);
    }

    function stop() {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
      play.setAttribute("aria-pressed", "false");
      playLabel.textContent = "Play";
    }

    function start() {
      timer = window.setInterval(advance, 3500);
      play.setAttribute("aria-pressed", "true");
      playLabel.textContent = "Pause";
    }

    frame.addEventListener("load", function () { frame.classList.remove("loading"); });
    play.addEventListener("click", function () {
      if (timer === null) start();
      else stop();
    });
    show(0, 0);
  }

  function initViewer() {
    var root = document.getElementById("viewer");
    var note = document.getElementById("viewer-note");
    if (!root) return;
    function fail() {
      root.classList.add("hidden");
      if (note) note.classList.remove("hidden");
    }
    if (!window.fetch) {
      fail();
      return;
    }
    window.fetch("assets/samples/manifest.json").then(function (response) {
      if (!response.ok) throw new Error("status " + response.status);
      return response.json();
    }).then(function (manifest) {
      if (!manifest || !manifest.groups || !manifest.groups.length) throw new Error("empty");
      buildViewer(root, manifest);
    }).catch(fail);
  }

  function init() {
    initNav();
    initReveal();
    initTables();
    initViewer();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
