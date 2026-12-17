// The review screen demo. Wording follows the app (Mini/Views/ReviewView.swift): Yes puts the photos
// marked Trash in the Trash bin, No keeps every photo, and nothing is deleted from here.
(function () {
  "use strict";

  var phone = document.getElementById("phone");
  var setBox = document.getElementById("set");
  var strip = document.getElementById("strip");
  var handle = document.getElementById("handle");
  var yesButton = document.getElementById("yes");
  var noButton = document.getElementById("no");
  var yesText = document.getElementById("yes-text");
  var noText = document.getElementById("no-text");
  var status = document.getElementById("try-status");
  var bin = document.getElementById("bin");
  var badge = document.getElementById("bin-badge");
  var undoButtons = [document.getElementById("undo-in"), document.getElementById("undo-out")];
  if (!phone || !setBox || !strip || !handle || !yesButton || !noButton) return;

  function svg(body) {
    return '<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' + body + "</svg>";
  }
  // A dog sitting up and facing the camera.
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
  // Each picture takes the photo's place in its set, so look-alikes differ a little.
  var ART = {
    lake: function () {
      return svg('<rect width="120" height="90" fill="#D6ECF7"/><path d="M0,60 L34,20 L58,48 L84,14 L120,60 Z" fill="#6E8C7A"/><path d="M84,14 l-9,12 l9,-3 l8,5 z" fill="#FFFFFF"/><rect y="60" width="120" height="30" fill="#4F9DC4"/>');
    },
    dogSofa: function (i) {
      return svg('<rect width="120" height="90" fill="#F3E6D3"/><rect y="74" width="120" height="16" fill="#C9A77C"/><rect x="14" y="34" width="92" height="26" rx="8" fill="#7C9CB8"/><rect x="8" y="52" width="104" height="24" rx="8" fill="#93B1CB"/>' + dog(48 + i * 18, 62));
    },
    dogBeach: function (i) {
      return svg('<rect width="120" height="90" fill="#BFE3F5"/><rect y="42" width="120" height="20" fill="#4F9DC4"/><rect y="58" width="120" height="32" fill="#F2D9A6"/>' + dog(50 + i * 10, 73));
    },
    cake: function (i) {
      return svg('<rect width="120" height="90" fill="' + (i ? "#FFD9C2" : "#FBD3DC") + '"/><rect y="70" width="120" height="20" fill="' + (i ? "#F0B08E" : "#E9A9B8") + '"/><rect x="34" y="44" width="52" height="28" rx="5" fill="#FFF6EA"/><rect x="34" y="52" width="52" height="7" fill="#FF8A14"/><rect x="58" y="28" width="4" height="16" fill="#4F9DC4"/><circle cx="60" cy="24" r="4" fill="#FFD25E"/>');
    }
  };

  // why: the app's reason for its suggested keeper. A set without one is a tie: nothing is picked.
  var SETS = [
    { kind: "Exact Copies", art: "lake", why: "Identical copies, keeping one", trash: [1],
      photos: [{ size: "3.1 MB" }, { size: "3.1 MB" }] },
    { kind: "Look-alikes", art: "dogSofa", why: "Highest resolution", trash: [1],
      photos: [{ fact: "More detail", size: "2.2 MB" }, { fact: "Less detail", size: "1.4 MB" }] },
    { kind: "Look-alikes", art: "dogBeach", trash: [],
      photos: [{ size: "2.1 MB" }, { size: "2 MB" }, { size: "1.9 MB" }] },
    { kind: "Look-alikes", art: "cake", why: "Has your edits, and can still be reverted to the original", trash: [0],
      photos: [{ fact: "Not edited", size: "2.4 MB" }, { fact: "Edited", size: "2.6 MB" }] }
  ];

  var CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8.5 6.5 12 13 4.5"/></svg>';
  var TRASH = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 4.5h11M6 4.5V3h4v1.5M4 4.5l.7 8.5h6.6l.7-8.5"/></svg>';

  var index, marks, binCount, history;

  function reset() {
    index = 0;
    binCount = 0;
    history = [];
    marks = SETS.map(function (set) { return set.trash.slice(); });
  }

  function photos(n) { return n === 1 ? "1 photo" : n + " photos"; }
  function same(a, b) { return a.length === b.length && a.every(function (x) { return b.indexOf(x) !== -1; }); }

  function line(set, trash) {
    if (!set.why && trash.length === 0) return "No fact sets one apart. Tap a photo to mark it Trash.";
    if (set.why && same(trash, set.trash)) return "Suggested keeper: " + set.why + ".";
    return "Your picks. Tap a photo to switch it between Keep and Trash.";
  }

  function render() {
    var done = index >= SETS.length;
    undoButtons.forEach(function (button) { if (button) button.disabled = history.length === 0; });
    badge.hidden = binCount === 0;
    badge.textContent = binCount;
    bin.setAttribute("aria-label", "Trash bin, " + photos(binCount));
    strip.hidden = done;
    strip.style.display = done ? "none" : "";

    if (done) {
      var said = binCount === 0 ? "Nothing is marked for the trash."
        : (binCount === 1 ? "1 photo is marked." : binCount + " photos are marked.") + " Nothing has been deleted yet.";
      setBox.innerHTML = '<div class="set-done"><h3>No sets left to review</h3><p>' + said +
        " In the app, you would now open the Trash bin and move them to Recently Deleted.</p>" +
        '<button type="button" class="ds-button" id="again">Start the Demo Again</button></div>';
      document.getElementById("again").addEventListener("click", function () {
        reset();
        render();
        say("Back at set 1.");
      });
      return;
    }

    var set = SETS[index];
    var trash = marks[index];
    var count = set.photos.length;
    var waiting = !set.why && trash.length === 0;
    setBox.innerHTML =
      '<div class="set-head"><span class="set-kind">' + set.kind + '</span><span class="set-place">Set ' + (index + 1) + " of " + SETS.length +
      '</span><span class="set-count">' + photos(count) + "</span></div>" +
      '<progress class="set-progress" aria-label="Review progress" max="' + SETS.length + '" value="' + index + '"></progress>' +
      '<p class="set-line' + (waiting ? " waiting" : "") + '">' + line(set, trash) + "</p>" +
      '<div class="tiles' + (count > 2 ? " many" : "") + '">' + set.photos.map(function (photo, i) {
        var keep = trash.indexOf(i) === -1;
        var words = [photo.fact, photo.size].filter(Boolean).join(", ");
        return '<button type="button" class="tile" data-photo="' + i + '" data-keep="' + keep + '" aria-label="Photo ' + (i + 1) + " of " + count +
          ", " + (keep ? "keeping" : "going to the trash") + ". " + words + '. Tap to switch.">' +
          '<span class="tile-art">' + ART[set.art](i) + "</span>" +
          '<span class="fact' + (photo.fact ? "" : " bare") + '">' + (photo.fact ? "<b>" + photo.fact + "</b>" : "") + "<span>" + photo.size + "</span></span>" +
          '<span class="bar">' + (keep ? CHECK + "Keep" : TRASH + "Trash") + "</span></button>";
      }).join("") + "</div>";

    var kept = count - trash.length;
    yesText.textContent = trash.length === 0 ? "Mark a photo first" : "Trash " + trash.length + ", keep " + kept;
    noText.textContent = count === 2 ? "Keep both" : "Keep all " + count;
    yesButton.setAttribute("aria-disabled", trash.length === 0 ? "true" : "false");
    yesButton.setAttribute("aria-label", "Yes. " + yesText.textContent);
    noButton.setAttribute("aria-label", "No. " + noText.textContent);
  }

  function say(text) { if (status) status.textContent = text; }

  function decide(act) {
    if (index >= SETS.length) return;
    var trash = marks[index];
    if (act === "yes") {
      if (trash.length === 0) {
        say("Mark a photo first. Tap a photo to mark it Trash.");
        strip.classList.remove("refused");
        void strip.offsetWidth;
        strip.classList.add("refused");
        return;
      }
      history.push({ index: index, added: trash.length });
      binCount += trash.length;
      say(photos(trash.length) + " in the Trash bin. Nothing is deleted yet.");
    } else {
      history.push({ index: index, added: 0 });
      say("All kept.");
    }
    index += 1;
    render();
  }

  function undo() {
    var last = history.pop();
    if (!last) return;
    index = last.index;
    binCount -= last.added;
    render();
    say("Undone. Back at set " + (index + 1) + ".");
  }

  setBox.addEventListener("click", function (event) {
    var tile = event.target.closest(".tile");
    if (!tile) return;
    var i = Number(tile.getAttribute("data-photo"));
    var trash = marks[index];
    var at = trash.indexOf(i);
    if (at === -1) trash.push(i); else trash.splice(at, 1);
    render();
    var again = setBox.querySelector('[data-photo="' + i + '"]');
    if (again && event.detail === 0) again.focus();
    say("Photo " + (i + 1) + (at === -1 ? " marked Trash." : " marked Keep."));
  });

  undoButtons.forEach(function (button) { if (button) button.addEventListener("click", undo); });

  // Swipe anywhere in the strip. A press that does not travel is a tap on whatever is under it.
  var startY = null;
  var moved = false;
  function travel() { return Math.min(60, strip.clientHeight * 0.2); }

  strip.addEventListener("pointerdown", function (event) {
    if (event.button) return;
    startY = event.clientY;
    moved = false;
    strip.setPointerCapture(event.pointerId);
    strip.classList.add("dragging");
  });
  // Keeps a drag from selecting the page's text.
  strip.addEventListener("mousedown", function (event) { event.preventDefault(); });
  strip.addEventListener("pointermove", function (event) {
    if (startY === null) return;
    var dy = event.clientY - startY;
    if (Math.abs(dy) > 10) moved = true;
    var max = travel();
    handle.style.transform = "translateY(" + Math.max(-max, Math.min(max, dy)) + "px)";
  });
  function release(event, cancelled) {
    if (startY === null) return;
    var dy = event.clientY - startY;
    startY = null;
    strip.classList.remove("dragging");
    handle.style.transform = "";
    if (cancelled) return;
    var need = travel() * 0.75;
    if (moved) {
      if (dy <= -need) decide("yes");
      else if (dy >= need) decide("no");
      return;
    }
    var under = document.elementFromPoint(event.clientX, event.clientY);
    var end = under && under.closest("[data-act]");
    if (end) decide(end.getAttribute("data-act"));
  }
  strip.addEventListener("pointerup", function (event) { release(event, false); });
  strip.addEventListener("pointercancel", function (event) { release(event, true); });
  // Pointer presses are handled above. This is for the keyboard and for assistive technology.
  strip.addEventListener("click", function (event) {
    if (event.detail !== 0) return;
    var end = event.target.closest("[data-act]");
    if (end) decide(end.getAttribute("data-act"));
  });

  Array.prototype.forEach.call(document.querySelectorAll('input[name="side"], input[name="look"]'), function (input) {
    input.addEventListener("change", function () {
      if (!input.checked) return;
      phone.setAttribute(input.name === "side" ? "data-side" : "data-look", input.value);
    });
    if (input.checked) phone.setAttribute(input.name === "side" ? "data-side" : "data-look", input.value);
  });

  reset();
  render();
})();
