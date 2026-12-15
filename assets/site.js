// Home page demo: tap photos to switch between Keep and Trash, then "move" the extras.
// Nothing here talks to a server.
(function () {
  "use strict";

  var grid = document.getElementById("demo-grid");
  var summary = document.getElementById("demo-summary");
  var action = document.getElementById("demo-action");
  if (!grid || !summary || !action) return;

  var PHOTOS = [
    { size: "4032 × 3024, 3.1 MB", sun: "translate(0px, 0px)", pop: "translate(150px, 150px) rotate(-6deg)" },
    { size: "4032 × 3024, 2.9 MB", sun: "translate(6px, 0px)", pop: "translate(158px, 152px) rotate(3deg)" },
    { size: "2016 × 1512, 0.8 MB", sun: "translate(-4px, 0px)", pop: "translate(146px, 148px) rotate(-12deg)" },
    { size: "4032 × 3024, 3.0 MB", sun: "translate(10px, 2px)", pop: "translate(164px, 146px) rotate(9deg)" }
  ];

  var keep, done;

  function reset() {
    keep = PHOTOS.map(function (_, i) { return i === 0; });
    done = false;
  }

  function plural(n) { return n === 1 ? "1 photo" : n + " photos"; }

  function picture(photo) {
    return '<svg viewBox="0 0 400 300" aria-hidden="true" focusable="false">' +
      '<rect width="400" height="300" fill="#BFE3F5"/>' +
      '<circle cx="300" cy="78" r="34" fill="#FFD25E" style="transform:' + photo.sun + '"/>' +
      '<rect y="170" width="400" height="130" fill="#4F9DC4"/>' +
      '<path d="M0,232 C90,205 170,250 260,226 C320,212 360,222 400,214 L400,300 L0,300 Z" fill="#F2D9A6"/>' +
      '<g style="transform:' + photo.pop + '">' +
      '<rect x="-7" y="52" width="14" height="46" rx="7" fill="#C89B5A"/>' +
      '<rect x="-26" y="-38" width="52" height="100" rx="22" fill="#FF7A00"/>' +
      '</g></svg>';
  }

  function render() {
    var trashCount = keep.filter(function (k) { return !k; }).length;
    grid.textContent = "";

    PHOTOS.forEach(function (photo, i) {
      if (done && !keep[i]) return;
      var button = document.createElement("button");
      button.type = "button";
      button.className = "photo";
      button.setAttribute("aria-pressed", keep[i] ? "true" : "false");
      button.setAttribute("aria-label",
        "Photo " + (i + 1) + ", marked " + (keep[i] ? "keep" : "trash") + (done ? "." : ". Tap to switch."));
      button.disabled = done;
      button.innerHTML =
        '<span class="photo-frame">' + picture(photo) + '</span>' +
        '<span class="photo-meta">' +
        '<span class="tag">' + (keep[i] ? "✓ Keep" : "Trash") + '</span>' +
        '<span class="photo-size">' + photo.size.split(", ").map(function (part) { return "<span>" + part + "</span>"; }).join(" ") + '</span>' +
        '</span>';
      button.addEventListener("click", function () {
        keep[i] = !keep[i];
        render();
        var again = grid.querySelectorAll(".photo")[i];
        if (again) again.focus();
      });
      grid.appendChild(button);
    });

    if (done && trashCount === PHOTOS.length) {
      var empty = document.createElement("p");
      empty.className = "demo-empty";
      empty.textContent = "Nothing left in this set.";
      grid.appendChild(empty);
    }

    if (done) {
      summary.textContent = plural(trashCount) + " moved to Recently Deleted";
      action.textContent = "Start over";
      action.hidden = false;
    } else if (trashCount === 0) {
      summary.textContent = "Keeping all " + PHOTOS.length + " photos";
      action.hidden = true;
    } else {
      summary.textContent = trashCount === PHOTOS.length
        ? "All " + PHOTOS.length + " photos ready to trash"
        : plural(trashCount) + " ready to trash";
      action.textContent = "Move " + plural(trashCount) + " to Trash";
      action.hidden = false;
    }
  }

  action.addEventListener("click", function () {
    if (done) { reset(); } else { done = true; }
    render();
  });

  reset();
  render();
})();

// Home page filter demo: pills and a filter box narrow a sample list of sets,
// the way they do in the app. Nothing here talks to a server.
(function () {
  "use strict";

  var list = document.getElementById("finder-list");
  var chips = document.getElementById("finder-chips");
  var input = document.getElementById("finder-query");
  var status = document.getElementById("finder-status");
  var hints = document.getElementById("finder-hints");
  if (!list || !chips || !input || !status) return;

  function svg(body) {
    return '<svg viewBox="0 0 120 90" aria-hidden="true" focusable="false">' + body + "</svg>";
  }
  function dog(x, y) {
    return '<g transform="translate(' + x + " " + y + ')" fill="#8A5A2B">' +
      '<rect x="0" y="0" width="30" height="14" rx="7"/><circle cx="31" cy="-3" r="8"/>' +
      '<rect x="3" y="10" width="5" height="12" rx="2.5"/><rect x="22" y="10" width="5" height="12" rx="2.5"/>' +
      '<path d="M26,-9 l4,-7 l4,8 z"/><rect x="-7" y="-3" width="10" height="4" rx="2" transform="rotate(-30 0 0)"/></g>';
  }
  var ART = {
    dogBeach: svg('<rect width="120" height="90" fill="#BFE3F5"/><rect y="42" width="120" height="20" fill="#4F9DC4"/><rect y="58" width="120" height="32" fill="#F2D9A6"/>' + dog(42, 56)),
    cake: svg('<rect width="120" height="90" fill="#FBD3DC"/><rect y="70" width="120" height="20" fill="#E9A9B8"/><rect x="34" y="44" width="52" height="28" rx="5" fill="#FFF6EA"/><rect x="34" y="52" width="52" height="7" fill="#FF8A14"/><rect x="58" y="28" width="4" height="16" fill="#4F9DC4"/><circle cx="60" cy="24" r="4" fill="#FFD25E"/>'),
    lake: svg('<rect width="120" height="90" fill="#D6ECF7"/><path d="M0,60 L34,20 L58,48 L84,14 L120,60 Z" fill="#6E8C7A"/><path d="M84,14 l-9,12 l9,-3 l8,5 z" fill="#FFFFFF"/><rect y="60" width="120" height="30" fill="#4F9DC4"/>'),
    dogSofa: svg('<rect width="120" height="90" fill="#F3E6D3"/><rect y="74" width="120" height="16" fill="#C9A77C"/><rect x="14" y="34" width="92" height="26" rx="8" fill="#7C9CB8"/><rect x="8" y="52" width="104" height="24" rx="8" fill="#93B1CB"/>' + dog(44, 40)),
    pass: svg('<rect width="120" height="90" fill="#E7E7EC"/><rect x="38" y="6" width="44" height="78" rx="6" fill="#FFFFFF"/><rect x="44" y="16" width="32" height="6" rx="3" fill="#FF8A14"/><rect x="44" y="30" width="24" height="4" rx="2" fill="#B9B9C2"/><rect x="44" y="40" width="32" height="4" rx="2" fill="#B9B9C2"/><rect x="44" y="50" width="18" height="4" rx="2" fill="#B9B9C2"/><rect x="44" y="62" width="32" height="14" fill="#2B1600"/>'),
    sunset: svg('<rect width="120" height="90" fill="#FFC27A"/><circle cx="60" cy="54" r="20" fill="#FF6B00"/><rect y="54" width="120" height="36" fill="#7A4E8A"/><rect x="46" y="62" width="28" height="3" rx="1.5" fill="#FFC27A"/><rect x="52" y="70" width="16" height="3" rx="1.5" fill="#FFC27A"/>')
  };

  var SETS = [
    { name: "Dog on the beach", note: "4 photos, taken 6 seconds apart", art: "dogBeach", tags: ["Same moment"], words: "dog animal beach sand sea outdoor summer 2024" },
    { name: "Birthday cake", note: "3 photos, one of them edited", art: "cake", tags: ["Same moment", "Edited"], words: "birthday cake candle food family 2025" },
    { name: "Mountain lake", note: "Marked as AI-edited (Apple Photos Generative Edit: Clean Up)", mark: true, art: "lake", tags: ["Edited", "AI"], words: "mountain lake water sky outdoor hiking 2025" },
    { name: "Dog on the sofa", note: "2 photos, taken a year apart", art: "dogSofa", tags: ["Different times"], words: "dog animal sofa couch furniture indoor 2023 2024" },
    { name: "Boarding pass", note: "2 screenshots", art: "pass", tags: ["Screenshots"], words: "screenshot document text boarding pass travel 2024" },
    { name: "Sunset over the water", note: "3 photos, one of them cropped", art: "sunset", tags: ["Same moment", "Cropped"], words: "sunset sky sea water beach evening 2025" }
  ];
  var TAGS = ["Same moment", "Different times", "Cropped", "Edited", "AI", "Screenshots"];
  // Words that carry no meaning in a request such as "show me the photos of dogs".
  var FILLERS = ["a", "an", "all", "and", "any", "find", "from", "images", "in", "me", "my", "of", "on",
    "photo", "photos", "picture", "pictures", "pics", "show", "taken", "that", "the", "with"];

  var tag = null;

  function escapeHtml(text) {
    return text.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }

  function queryWords() {
    return input.value.toLowerCase().split(/[^a-z0-9]+/).filter(function (word) {
      return word && FILLERS.indexOf(word) === -1;
    });
  }

  // Every word typed has to start a word that describes the set.
  function matches(set, words) {
    var known = (set.name + " " + set.words + " " + set.tags.join(" ")).toLowerCase().split(/\s+/);
    return words.every(function (word) {
      return known.some(function (k) { return k.indexOf(word) === 0; });
    });
  }

  function chip(label, value, count) {
    return '<button type="button" class="chip" data-tag="' + value + '" aria-pressed="' + (tag === (value || null)) + '">' +
      label + "<span>" + count + "</span></button>";
  }

  function render() {
    var words = queryWords();
    var shown = 0;
    Array.prototype.forEach.call(list.children, function (item, i) {
      var set = SETS[i];
      var visible = (!tag || set.tags.indexOf(tag) !== -1) && matches(set, words);
      item.hidden = !visible;
      if (visible) shown += 1;
    });
    Array.prototype.forEach.call(chips.children, function (button) {
      button.setAttribute("aria-pressed", String((button.getAttribute("data-tag") || null) === tag));
    });
    var typed = input.value.trim();
    if (shown === SETS.length) {
      status.textContent = "Showing all " + SETS.length + " sets.";
    } else if (shown === 0) {
      status.textContent = "No sets match" + (typed ? " “" + typed + "”" : "") + (tag ? " in " + tag : "") + ". Try dog, beach or 2024, or choose All.";
    } else {
      status.textContent = "Showing " + shown + " of " + SETS.length + " sets.";
    }
  }

  list.innerHTML = SETS.map(function (set) {
    return "<li>" +
      '<div class="thumbs">' + ART[set.art] + ART[set.art] + "</div>" +
      '<div class="set-copy"><span class="set-name">' + escapeHtml(set.name) + "</span>" +
      '<span class="set-note' + (set.mark ? " mark" : "") + '">' + escapeHtml(set.note) + "</span></div>" +
      '<div class="set-tags">' + set.tags.map(function (t) { return "<span>" + t + "</span>"; }).join("") + "</div>" +
      "</li>";
  }).join("");

  chips.innerHTML = chip("All", "", SETS.length) + TAGS.map(function (t) {
    return chip(t, t, SETS.filter(function (set) { return set.tags.indexOf(t) !== -1; }).length);
  }).join("");

  chips.addEventListener("click", function (event) {
    var button = event.target.closest(".chip");
    if (!button) return;
    var value = button.getAttribute("data-tag") || null;
    tag = tag === value ? null : value;
    render();
  });
  input.addEventListener("input", render);
  if (hints) {
    hints.hidden = false;
    hints.addEventListener("click", function (event) {
      var button = event.target.closest("button");
      if (!button) return;
      input.value = button.getAttribute("data-query");
      render();
      input.focus();
    });
  }

  render();
})();
