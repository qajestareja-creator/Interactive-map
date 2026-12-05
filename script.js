const buttons = document.querySelectorAll(".buttons button");
const places = document.querySelectorAll(".place");
const labels = document.querySelectorAll(".labels text");
const map = document.querySelector(".map");
const hint = document.querySelector("#hint");
const infoTitle = document.querySelector("#infoTitle");
const infoText = document.querySelector("#infoText");

// Information about each place (edit these to match your town)
const placeInfo = {
  plaza: ["Town Plaza", "The center of town, with tall buildings for shops and offices."],
  factory: ["Factory", "Where goods are made and many townspeople work."],
  houses: ["Houses", "The neighborhood where families live."],
  park: ["Park", "A place to play, with swings, a fountain and a bench."],
  lake: ["Lake", "A quiet lake with a road around it, good for a walk."],
};

const defaultHint = hint.textContent;
let selected = null;

// ---------- Selecting a place ----------
function selectPlace(name) {
  selected = name;

  [...buttons, ...places, ...labels].forEach((item) => {
    item.classList.toggle("active", item.dataset.place === selected);
  });

  const [title, text] = placeInfo[name] || ["Welcome!", "Pick a place to learn about it."];
  infoTitle.textContent = title;
  infoText.textContent = text;
}

// ---------- Zooming and moving ----------
const full = { x: -5, y: -10, width: 985, height: 645 };
let view = { ...full };

function updateView() {
  // keep the map from being dragged out of sight
  view.x = Math.min(Math.max(view.x, full.x), full.x + full.width - view.width);
  view.y = Math.min(Math.max(view.y, full.y), full.y + full.height - view.height);
  map.setAttribute("viewBox", `${view.x} ${view.y} ${view.width} ${view.height}`);
}

function zoom(factor) {
  // factor below 1 zooms in, above 1 zooms out (limit: 4x)
  const width = Math.min(Math.max(view.width * factor, full.width / 4), full.width);
  const height = width * (full.height / full.width);
  view.x += (view.width - width) / 2;
  view.y += (view.height - height) / 2;
  view.width = width;
  view.height = height;
  updateView();
}

function resetMap() {
  view = { ...full };
  updateView();
  selectPlace(null);
}

let start = null;
let dragged = false;

function startDrag(event) {
  start = { x: event.clientX, y: event.clientY };
  dragged = false;
}

function drag(event) {
  if (!start) return;
  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;

  // ignore tiny movements so a normal click still works
  if (!dragged && Math.hypot(dx, dy) < 5) return;
  dragged = true;
  map.setPointerCapture(event.pointerId);

  const scale = map.getScreenCTM().a; // screen pixels per map unit
  view.x -= dx / scale;
  view.y -= dy / scale;
  start = { x: event.clientX, y: event.clientY };
  updateView();
}

function endDrag() {
  start = null;
}

// ---------- Events ----------
buttons.forEach((button) => {
  button.addEventListener("click", () => {
    view = { ...full }; // show the whole map so the chosen place is visible
    updateView();
    selectPlace(button.dataset.place);
  });
});

places.forEach((place) => {
  place.addEventListener("click", () => {
    if (!dragged) selectPlace(place.dataset.place);
  });
  place.addEventListener("mouseover", () => {
    hint.textContent = `Click to explore the ${placeInfo[place.dataset.place][0]}`;
  });
  place.addEventListener("mouseout", () => {
    hint.textContent = defaultHint;
  });
});

document.querySelector("#zoomIn").addEventListener("click", () => zoom(0.8));
document.querySelector("#zoomOut").addEventListener("click", () => zoom(1.25));
document.querySelector("#reset").addEventListener("click", resetMap);

map.addEventListener("wheel", (event) => {
  event.preventDefault();
  zoom(event.deltaY < 0 ? 0.9 : 1.1);
});
map.addEventListener("pointerdown", startDrag);
map.addEventListener("pointermove", drag);
map.addEventListener("pointerup", endDrag);
map.addEventListener("pointercancel", endDrag);
map.addEventListener("pointerleave", endDrag);
