// Each successive bite clears a curved portion of the original drawing.
const biteMasks = [
  "polygon(0 0, 74% 0, 71% 8%, 75% 16%, 71% 23%, 73% 32%, 66% 39%, 72% 47%, 65% 58%, 69% 67%, 65% 78%, 68% 88%, 62% 100%, 0 100%)",
  "polygon(0 0, 41% 0, 43% 10%, 37% 20%, 39% 28%, 34% 37%, 39% 47%, 32% 58%, 37% 70%, 32% 80%, 33% 91%, 29% 100%, 0 100%)"
];
function positionLayer(node, [left, top, width, height]) {
  Object.assign(node.style, {left:left+"%", top:top+"%", width:width+"%", height:height+"%"});
}

function makeEkibenPlate(meal, onBite) {
  const tray = document.createElement("div");
  tray.className = "tray";
  tray.dataset.shape = meal.shape;
  if (!onBite) tray.setAttribute("aria-hidden", "true");
  const foodLayers = document.createElement("div");
  foodLayers.className = "food-layers";
  foodLayers.setAttribute("aria-hidden", "true");
  tray.append(foodLayers);
  let total = meal.food.length * 3;

  meal.food.forEach(({label, area, layers}) => {
    const art = layers.map(([kind, ...position]) => {
      const image = document.createElement("img");
      image.className = "ingredient";
      image.alt = "";
      image.draggable = false;
      image.src = `assets/food/${kind}.webp`;
      positionLayer(image, position);
      image.style.rotate = position[4] + "deg";
      foodLayers.append(image);
      return image;
    });
    if (!onBite) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "food";
    positionLayer(button, area);
    let bites = 3;
    const updateLabel = () => {
      button.disabled = bites === 0;
      button.setAttribute("aria-label", bites ? `${label} 먹기, ${bites}입 남음` : `빈 칸 · ${label}`);
    };
    updateLabel();

    button.addEventListener("click", () => {
      bites--;
      total--;
      art.forEach(image => {
        image.getAnimations().forEach(motion => motion.cancel());
        if (!bites) {
          image.classList.add("eaten");
        } else {
          image.style.clipPath = biteMasks[2 - bites];
          if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
            image.animate([{scale:"1.035"},{scale:"1"}],{duration:180,easing:"ease-out"});
          }
        }
      });
      updateLabel();
      onBite(label,total);
      if (!bites && total) tray.querySelector(".food:not(:disabled)")?.focus({preventScroll:true});
    });
    tray.append(button);
  });
  return tray;
}