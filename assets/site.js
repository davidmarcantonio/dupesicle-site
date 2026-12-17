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
  // The same two icons as the app's tags.
  var CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8.5 6.5 12 13 4.5"/></svg>';
  var TRASH = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 4.5h11M6 4.5V3h4v1.5M4 4.5l.7 8.5h6.6l.7-8.5"/></svg>';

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
        (keep[i] ? '<span class="ds-tag keep">' + CHECK + "Keep" : '<span class="ds-tag trash">' + TRASH + "Trash") + '</span>' +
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

// Features demo: a copy of the app's Look-alikes list. Pills and the search box narrow six
// sample sets with the same rule the app uses. Nothing here talks to a server.
(function () {
  "use strict";

  var list = document.getElementById("finder-list");
  var pills = document.getElementById("finder-chips");
  var input = document.getElementById("finder-query");
  var status = document.getElementById("finder-status");
  var empty = document.getElementById("finder-empty");
  var emptyTitle = document.getElementById("finder-empty-title");
  var emptyText = document.getElementById("finder-empty-text");
  var hints = document.getElementById("finder-hints");
  if (!list || !pills || !input || !status || !empty) return;

  function svg(body, box) {
    return '<svg class="art' + (box === "0 0 60 120" ? " tall" : "") + '" viewBox="' + (box || "0 0 120 90") + '" aria-hidden="true" focusable="false">' + body + "</svg>";
  }
  // A dog sitting up and facing the camera, drawn around the middle of where it sits.
  function dog(x, y) {
    return '<g transform="translate(' + x + " " + y + ')">' +
      '<path d="M11,-7 q13,-3 11,-19" fill="none" stroke="#B9722E" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="-12" rx="13" ry="14" fill="#B9722E"/>' +
      '<ellipse cx="0" cy="-9" rx="6" ry="9" fill="#F4D9B0"/>' +
      '<ellipse cx="-6" cy="0" rx="4.5" ry="3" fill="#8A5A2B"/><ellipse cx="6" cy="0" rx="4.5" ry="3" fill="#8A5A2B"/>' +
      '<ellipse cx="-11" cy="-29" rx="4.5" ry="8" fill="#8A5A2B" transform="rotate(14 -11 -29)"/>' +
      '<ellipse cx="11" cy="-29" rx="4.5" ry="8" fill="#8A5A2B" transform="rotate(-14 11 -29)"/>' +
      '<circle cx="0" cy="-30" r="11" fill="#B9722E"/>' +
      '<ellipse cx="0" cy="-26" rx="5.5" ry="4.5" fill="#F4D9B0"/>' +
      '<ellipse cx="0" cy="-22.6" rx="1.7" ry="2.2" fill="#E5687A"/>' +
      '<ellipse cx="0" cy="-28" rx="2.2" ry="1.6" fill="#2B1600"/>' +
      '<circle cx="-4" cy="-33" r="1.4" fill="#2B1600"/><circle cx="4" cy="-33" r="1.4" fill="#2B1600"/></g>';
  }
  // Each picture takes the photo's place in its set, so the shots differ a little.
  var ART = {
    dogBeach: function (i) {
      return svg('<rect width="120" height="90" fill="#BFE3F5"/><rect y="42" width="120" height="20" fill="#4F9DC4"/><rect y="58" width="120" height="32" fill="#F2D9A6"/>' + dog(50 + i * 12, 73));
    },
    cake: function (i) {
      return svg('<rect width="120" height="90" fill="' + (i ? "#FFD9C2" : "#FBD3DC") + '"/><rect y="70" width="120" height="20" fill="' + (i ? "#F0B08E" : "#E9A9B8") + '"/><rect x="34" y="44" width="52" height="28" rx="5" fill="#FFF6EA"/><rect x="34" y="52" width="52" height="7" fill="#FF8A14"/><rect x="58" y="28" width="4" height="16" fill="#4F9DC4"/><circle cx="60" cy="24" r="4" fill="#FFD25E"/>');
    },
    // The first is the original with a buoy on the water; the second is after Clean Up took it out.
    lake: function (i) {
      return svg('<rect width="120" height="90" fill="#D6ECF7"/><path d="M0,60 L34,20 L58,48 L84,14 L120,60 Z" fill="#6E8C7A"/><path d="M84,14 l-9,12 l9,-3 l8,5 z" fill="#FFFFFF"/><rect y="60" width="120" height="30" fill="#4F9DC4"/>' +
        (i ? "" : '<circle cx="88" cy="72" r="5" fill="#E5482D"/><rect x="87" y="60" width="2" height="8" fill="#2B1600"/>'));
    },
    dogSofa: function (i) {
      return svg('<rect width="120" height="90" fill="#F3E6D3"/><rect y="74" width="120" height="16" fill="#C9A77C"/><rect x="14" y="34" width="92" height="26" rx="8" fill="#7C9CB8"/><rect x="8" y="52" width="104" height="24" rx="8" fill="#93B1CB"/>' + dog(48 + i * 18, 62));
    },
    pass: function () {
      return svg('<rect width="60" height="120" fill="#FFFFFF"/><rect x="8" y="14" width="44" height="8" rx="4" fill="#FF8A14"/><rect x="8" y="34" width="30" height="5" rx="2.5" fill="#B9B9C2"/><rect x="8" y="46" width="44" height="5" rx="2.5" fill="#B9B9C2"/><rect x="8" y="58" width="22" height="5" rx="2.5" fill="#B9B9C2"/><rect x="8" y="78" width="44" height="26" fill="#2B1600"/>', "0 0 60 120");
    },
    sunset: function (i) {
      return svg('<rect width="120" height="90" fill="#FFC27A"/><circle cx="60" cy="54" r="20" fill="#FF6B00"/><rect y="54" width="120" height="36" fill="#7A4E8A"/><rect x="46" y="62" width="28" height="3" rx="1.5" fill="#FFC27A"/><rect x="52" y="70" width="16" height="3" rx="1.5" fill="#FFC27A"/>', i ? "28 22 64 64" : null);
    }
  };

  var CLEAN_UP = "Marked as AI-edited (Apple Photos Generative Edit: Clean Up)";
  // Headline, keeper reason, photo titles, detail lines and badges are worded as the app words them.
  // A set marked none is a tie of the facts: the app picks nothing and every photo starts as Keep.
  var NO_PICK = "Nothing is picked. Nothing sets one photo apart, so the choice is yours.";
  var SETS = [
    { art: "dogBeach", none: true, tags: ["Same moment"], words: "dog animal beach sand sea outdoor 2024 summer",
      photos: [{ lines: ["4032 × 3024 · HEIC · 2.1 MB", "iPhone 15 Pro"] }, { lines: ["4032 × 3024 · HEIC · 2 MB", "iPhone 15 Pro"] }, { lines: ["4032 × 3024 · HEIC · 1.9 MB", "iPhone 15 Pro"] }] },
    { art: "cake", why: "Has your edits, and can still be reverted to the original", keep: 1, tags: ["Edited", "Same moment"], words: "birthday cake candle food family 2025 edited",
      photos: [{ title: "Original", lines: ["4032 × 3024 · HEIC · 2.4 MB", "iPhone 15 Pro"] }, { title: "Edited", lines: ["4032 × 3024 · HEIC · 2.6 MB", "iPhone 15 Pro", "Edited in Photos"] }] },
    { art: "lake", why: "Has your edits, and can still be reverted to the original", keep: 1, tags: ["Edited", "AI", "Same moment"], words: "mountain lake water sky outdoor hiking 2025 edited ai",
      photos: [{ title: "Original", lines: ["4032 × 3024 · HEIC · 3.1 MB", "iPhone 16 Pro"] }, { title: "Edited", lines: ["4032 × 3024 · HEIC · 2.8 MB", "iPhone 16 Pro", "Edited in Photos · " + CLEAN_UP] }] },
    { art: "dogSofa", why: "Highest resolution", tags: ["Different times"], words: "dog animal sofa couch furniture indoor 2023 2024",
      photos: [{ lines: ["4032 × 3024 · HEIC · 2.2 MB", "iPhone 15 Pro"] }, { lines: ["3024 × 2268 · JPEG · 1.4 MB", "iPhone 11"] }] },
    { art: "pass", none: true, tags: ["Screenshots", "Different times"], words: "screenshot document text boarding pass travel 2024",
      photos: [{ lines: ["1206 × 2622 · PNG · 0.6 MB", "Screenshot"] }, { lines: ["1206 × 2622 · PNG · 0.6 MB", "Screenshot"] }] },
    { art: "sunset", headline: "Cropped version", why: "Highest resolution", tags: ["Cropped", "Same moment"], words: "sunset sky sea water beach evening 2025 cropped",
      photos: [{ title: "Original", lines: ["4032 × 3024 · HEIC · 2.7 MB", "iPhone 15 Pro"] }, { title: "Cropped copy", lines: ["2150 × 2150 · JPEG · 0.9 MB", "No camera info"] }] }
  ];
  // The order the app lists its pills in. A pill with no sets is left out.
  var TAGS = ["Same moment", "Different times", "Cropped", "Edited", "AI", "Copies", "Screenshots"];
  // Words that carry no meaning in a request such as "show me the photos of dogs".
  var FILLERS = ["a", "an", "all", "and", "any", "find", "from", "images", "in", "me", "my", "of", "on",
    "photo", "photos", "picture", "pictures", "pics", "show", "taken", "that", "the", "with"];
  var CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8.5 6.5 12 13 4.5"/></svg>';
  var TRASH = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 4.5h11M6 4.5V3h4v1.5M4 4.5l.7 8.5h6.6l.7-8.5"/></svg>';

  var tag = null;

  function queryWords() {
    return input.value.toLowerCase().split(/[^a-z0-9]+/).filter(function (word) {
      return word && FILLERS.indexOf(word) === -1;
    });
  }

  // Every word typed has to start a word that describes the set.
  function matches(set, words) {
    var known = set.words.split(" ");
    return words.every(function (word) {
      return known.some(function (k) { return k.indexOf(word) === 0; });
    });
  }

  function tile(set, photo, i, total) {
    var keep = set.none || i === (set.keep || 0);
    var spoken = "Photo " + (i + 1) + " of " + total + (photo.title ? ", " + photo.title : "");
    return '<div class="app-tile">' +
      '<button type="button" class="app-photo" aria-pressed="' + keep + '" aria-label="' + spoken + '">' +
      ART[set.art](i) + '<span class="app-tag"></span></button>' +
      '<div class="app-note">' + (photo.title ? "<strong>" + photo.title + "</strong>" : "") +
      photo.lines.map(function (line) { return "<span>" + line.replace(/ (MB|×|Pro)/g, "\u00a0$1").replace(/× /g, "×\u00a0") + "</span>"; }).join("") + "</div></div>";
  }

  function paint(button) {
    var keep = button.getAttribute("aria-pressed") === "true";
    button.querySelector(".app-tag").innerHTML = (keep ? CHECK + "Keep" : TRASH + "Trash");
  }

  function showAll() { list.classList.remove("short"); }

  function render() {
    var words = queryWords();
    var shown = 0;
    if (tag || words.length) showAll();
    Array.prototype.forEach.call(list.children, function (item, i) {
      var set = SETS[i];
      var visible = (!tag || set.tags.indexOf(tag) !== -1) && matches(set, words);
      item.hidden = !visible;
      if (visible) shown += 1;
    });
    Array.prototype.forEach.call(pills.children, function (button) {
      button.setAttribute("aria-pressed", String((button.getAttribute("data-tag") || null) === tag));
    });
    status.textContent = shown === SETS.length
      ? SETS.length + " sets"
      : shown + " of " + SETS.length + " sets";
    empty.hidden = shown !== 0;
    if (shown === 0) {
      var typed = input.value.trim();
      emptyTitle.textContent = typed ? "No Results for “" + typed + "”" : "Nothing matches this filter";
      emptyText.textContent = typed ? "Check the spelling or try a new search." : "";
    }
  }

  function pill(label, value, count) {
    return '<button type="button" class="app-pill" data-tag="' + value + '" aria-pressed="false">' + label + "<span>" + count + "</span></button>";
  }

  list.innerHTML = SETS.map(function (set) {
    return '<li class="app-set"><div class="app-set-head">' +
      '<p class="app-set-title">' + (set.headline || set.photos.length + " photos") + "</p>" +
      '<p class="app-set-why">' + (set.none ? NO_PICK : "Suggested keeper: " + set.why + ".") + "</p></div>" +
      '<div class="app-tiles">' + set.photos.map(function (photo, i) { return tile(set, photo, i, set.photos.length); }).join("") + "</div></li>";
  }).join("");
  Array.prototype.forEach.call(list.querySelectorAll(".app-photo"), paint);

  pills.innerHTML = pill("All", "", SETS.length) + TAGS.map(function (t) {
    var count = SETS.filter(function (set) { return set.tags.indexOf(t) !== -1; }).length;
    return count ? pill(t, t, count) : "";
  }).join("");

  pills.addEventListener("click", function (event) {
    var button = event.target.closest(".app-pill");
    if (!button) return;
    var value = button.getAttribute("data-tag") || null;
    tag = tag === value ? null : value;
    render();
  });
  // Tapping a photo switches it between Keep and Trash, as in the app.
  list.addEventListener("click", function (event) {
    var button = event.target.closest(".app-photo");
    if (!button) return;
    button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
    paint(button);
  });
  var more = document.getElementById("finder-more");
  if (more) more.addEventListener("click", showAll);
  input.addEventListener("input", render);
  // Enter on a phone keyboard puts the keyboard away so the results can be seen.
  input.addEventListener("keydown", function (event) { if (event.key === "Enter") input.blur(); });
  if (hints) {
    hints.hidden = false;
    hints.addEventListener("click", function (event) {
      var button = event.target.closest("button");
      if (!button) return;
      // Not focused afterwards: on a phone the keyboard would cover the results.
      input.value = button.getAttribute("data-query");
      render();
    });
  }

  render();
})();
