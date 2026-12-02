// A visible portion and its bite counter share the same state.
function positionLayer(node, [left, top, width, height]) {
  Object.assign(node.style, {left:left+"%", top:top+"%", width:width+"%", height:height+"%"});
}
function makeEkibenPlate(meal, onBite) {
  const tray = document.createElement("div");
  tray.className = "tray illustrated-meal";
  tray.dataset.shape = meal.shape;
  if (!onBite) tray.setAttribute("aria-hidden", "true");
  const contents = document.createElement("div");
  contents.className = "food-layers";
  tray.append(contents);
  const parts = ekibenArtwork(meal).map(svg => svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")).join("");
  const source = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 210" preserveAspectRatio="none">' + parts + '</svg>');
  const remaining = new Set(Array.from({length:9}, (_,index) => index));
  const rows = ["위", "가운데", "아래"], columns = ["왼쪽", "중앙", "오른쪽"];
  for (let index=0; index<9; index++) {
    const row=Math.floor(index/3), col=index%3;
    const area=[col*100/3,row*100/3,100/3,100/3];
    const portion=document.createElement("div");
    portion.className="ingredient drawn-portion";
    positionLayer(portion,area);
    const image=document.createElement("img");
    image.src=source;
    image.alt="";
    image.draggable=false;
    Object.assign(image.style,{left:-col*100+"%",top:-row*100+"%"});
    portion.append(image);
    contents.append(portion);
    if (!onBite) continue;
    const button=document.createElement("button");
    button.type="button";
    button.className="food";
    positionLayer(button,area);
    button.setAttribute("aria-label",meal.ko+" "+columns[col]+" "+rows[row]+" 한 입 먹기");
    button.addEventListener("click",() => {
      if (!remaining.delete(index)) return;
      button.disabled=true;
      button.setAttribute("aria-label","먹은 부분");
      portion.remove();
      onBite(meal.ko,remaining.size);
      if(remaining.size) tray.querySelector(".food:not(:disabled)")?.focus({preventScroll:true});
    });
    tray.append(button);
  }
  return tray;
}
