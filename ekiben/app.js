const byId = id => document.getElementById(id);
const yen = value => "¥" + value.toLocaleString("ja-JP");
const sound = journeyAudio(document.querySelector(".sound"), null);
const record = journeyStore("toy.ekiben.collection", []);
const prior = record.read();
const saved = new Set(Array.isArray(prior) ? prior.filter(id => meals.some(meal => meal.id===id)) : []);
const dish = byId("meal");
let selected = null;
let bought = null;
let credit = 0;

function pack(meal) {
  return `<span class="pack" data-pack="${meal.id}" style="--stamp:${meal.ink}" aria-hidden="true">
    <img src="assets/${meal.packImage || meal.id + '.webp'}" alt="" draggable="false">
    <span class="wrapper-stamp" lang="ja">${meal.short}</span>
  </span>`;
}

byId("display").innerHTML = meals.map(meal => `
  <button class="product" type="button" data-id="${meal.id}" aria-label="${meal.ko}, ${meal.price}엔" aria-pressed="false">
    <span class="shelf-item">${pack(meal)}</span>
    <span class="tag"><span class="shelf-text"><b lang="ja">${meal.jp}</b><span class="product-translation" lang="ko">${meal.ko}</span><small>${yen(meal.price)}</small></span><span class="lamp"></span></span>
  </button>`).join("");
const products = [...document.querySelectorAll(".product")];
const slots = [...document.querySelectorAll(".slot")];

function updateMachine(message) {
  byId("credit").textContent = yen(credit);
  byId("status").textContent = message;
  byId("selected-region").textContent = selected?.region || "駅弁をお選びください";
  byId("selection").style.setProperty("--accent", selected?.ink || "#638a76");
  byId("buy").disabled = Boolean(bought) || !selected || credit < selected.price;
  byId("pickup").disabled = !bought;
  products.forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.id === selected?.id));
    button.disabled = Boolean(bought);
  });
  slots.forEach(button => { button.disabled = Boolean(bought); });
}
function selectionMessage() {
  if (!selected) return "도시락을 골라 주세요.";
  const gap = selected.price - credit;
  return gap > 0 ? `${selected.ko} · ${yen(gap)} 더 넣어 주세요.` : `${selected.ko} · 구매 버튼을 눌러 주세요.`;
}
products.forEach((button,i) => button.addEventListener("click", () => {
  selected = meals[i];
  sound.play("click");
  updateMachine(selectionMessage());
}));
slots.forEach(button => button.addEventListener("click", () => {
  const value = Number(button.dataset.value);
  credit += value;
  sound.play(value === 100 ? "coin" : "bill");
  button.classList.remove("insert");
  void button.offsetWidth;
  button.classList.add("insert");
  updateMachine(selectionMessage());
}));
byId("buy").addEventListener("click", () => {
  bought = selected;
  const change = credit - bought.price;
  credit = 0;
  saved.add(bought.id);
  record.write([...saved]);
  sound.play("vend");
  byId("pickup").innerHTML = pack(bought) + '<span class="pickup-copy">도시락 집기</span>';
  updateMachine(change ? `도시락을 집으세요. 거스름돈 ${yen(change)}을 돌려드렸어요.` : "배출구에서 도시락을 집으세요.");
  byId("pickup").focus({preventScroll:true});
});

function actionButton(content, label, animation, next) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "meal-action";
  button.innerHTML = content;
  button.setAttribute("aria-label", label);
  button.addEventListener("click", () => {
    button.disabled = true;
    sound.play("paper");
    button.addEventListener("animationend", event => {
      if (event.target===button) next();
    });
    button.classList.add(animation);
  }, {once:true});
  dish.append(button);
  button.focus({preventScroll:true});
}

function openTray() {
  const tray = makeEkibenPlate(bought, (label,total) => {
    sound.play("bite");
    if (total) {
      byId("train-status").textContent = `${label} 한 입 · ${total}입 남았어요.`;
    } else {
      sound.play("ready");
      byId("train-status").textContent = "ごちそうさま！ 도시락을 다 먹었어요.";
      byId("return").hidden = false;
      byId("return").focus({preventScroll:true});
    }
  });
  dish.replaceChildren(tray);
  tray.querySelector(".food").focus({preventScroll:true});
  byId("train-status").textContent = "음식을 눌러 한 입씩 먹어 보세요.";
}

byId("pickup").addEventListener("click", () => {
  byId("station").hidden = true;
  byId("train").hidden = false;
  byId("return").hidden = true;
  byId("train-name").textContent = bought.jp;
  byId("train-region").textContent = bought.region;
  byId("train-status").textContent = "도시락을 눌러 포장지를 벗겨 보세요.";
  const lid = `<span class="lid" data-shape="${bought.shape}" lang="ja"><span>${bought.short}</span></span>`;
  dish.innerHTML = lid;
  sound.setScene("train");
  actionButton(pack(bought), "포장지 벗기기", "peel", () => {
    dish.innerHTML = "";
    byId("train-status").textContent = "뚜껑을 열어 보세요.";
    actionButton(lid, "뚜껑 열기", "unlid", openTray);
  });
});
byId("return").addEventListener("click", () => {
  bought = selected = null;
  byId("train").hidden = true;
  byId("station").hidden = false;
  byId("pickup").innerHTML = '<span class="chute-label" lang="ja">商品取出口</span>';
  dish.replaceChildren();
  sound.setScene(null);
  updateMachine("도시락을 고르고 동전이나 지폐를 넣어 주세요.");
  products[0].focus({preventScroll:true});
});

const catalog = byId("catalog-dialog");
const detail = byId("catalog-detail");
function showCatalogMeal(meal, active) {
  byId("collection").querySelectorAll("button").forEach(button => {
    button.setAttribute("aria-expanded", String(button===active));
  });
  if (!meal) {
    detail.hidden = true;
    detail.replaceChildren();
    return;
  }
  const [source, link] = meal.source;
  detail.innerHTML = `<div class="detail-plate"></div><div class="detail-text">
    <small lang="ja">お品書き</small><h3>${meal.ko}</h3>
    <ul>${meal.food.map(item => `<li>${item.label}</li>`).join("")}</ul>
    <a href="${link}" target="_blank" rel="noopener noreferrer">${source}</a>
  </div>`;
  detail.firstElementChild.append(makeEkibenPlate(meal));
  detail.hidden = false;
  detail.scrollIntoView({block:"nearest"});
}
byId("catalog").addEventListener("click", () => {
  sound.play("click");
  showCatalogMeal(null);
  byId("catalog-count").textContent = `모은 도시락 ${saved.size} / ${meals.length}`;
  byId("collection").replaceChildren(...meals.map(meal => {
    const owned = saved.has(meal.id);
    const button = document.createElement("button");
    button.type = "button";
    button.className = owned ? "entry" : "entry locked";
    button.disabled = !owned;
    button.setAttribute("aria-expanded","false");
    button.setAttribute("aria-controls","catalog-detail");
    button.setAttribute("aria-label", owned ? `${meal.ko} 상차림 보기` : `${meal.ko}, 아직 구매하지 않음`);
    button.innerHTML = `${pack(meal)}<span><small>${meal.regionKo}</small><b lang="ja">${meal.jp}</b></span>`;
    button.onclick = () => {
      sound.play("click");
      if (button.getAttribute("aria-expanded")==="true") showCatalogMeal(null);
      else showCatalogMeal(meal,button);
    };
    return button;
  }));
  catalog.showModal();
});
