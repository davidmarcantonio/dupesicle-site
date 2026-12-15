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
