const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const avatar = $("#museAvatar");
const avatarButton = $("#museAvatarButton");
const message = $("#museMessage");

const labels = {
  hair: {
    loose: "松散中长发",
    halfup: "半扎中长发",
    waves: "微卷中长发",
  },
  outfit: {
    cardigan: "朱砂开衫",
    hoodie: "松石卫衣",
    shirt: "晴空衬衫",
  },
  accessory: {
    camera: "带着一台拍立得",
    headphones: "戴着耳机去吹风",
    journal: "抱着手账记录灵感",
  },
};

const state = {
  hair: avatar.dataset.hair,
  outfit: avatar.dataset.outfit,
  accessory: avatar.dataset.accessory,
};

const waveMessages = [
  "她向你挥了挥手：“今天也要尽兴呀！”",
  "她笑着说：“有新故事，记得第一个讲给我听。”",
  "她比了一个出发的手势：“走吧，去看看更大的世界。”",
];
let waveIndex = 0;
let leaving = false;

function saveState() {
  try {
    localStorage.setItem("hou-xinran-cover-character", JSON.stringify(state));
  } catch {}
}

function updateMessage(customText) {
  message.textContent =
    customText ||
    `今天的她：${labels.hair[state.hair]}、${labels.outfit[state.outfit]}，${labels.accessory[state.accessory]}。`;
}

function setOption(layer, value, { persist = true } = {}) {
  if (!(value in labels[layer])) return;
  state[layer] = value;
  avatar.dataset[layer] = value;
  $$(`[data-layer="${layer}"]`, avatar).forEach((shape) => {
    shape.classList.toggle("is-active", shape.dataset.value === value);
  });
  $$(`[data-${layer}]`, $(".muse-controls")).forEach((button) => {
    const selected = button.dataset[layer] === value;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  avatar.setAttribute(
    "aria-label",
    `一位二十岁、${labels.hair[state.hair]}、${labels.outfit[state.outfit]}，${labels.accessory[state.accessory]}的开朗女孩`
  );
  if (persist) saveState();
  updateMessage();
}

function playWave() {
  avatar.classList.remove("is-waving");
  void avatar.offsetWidth;
  avatar.classList.add("is-waving");
}

["hair", "outfit", "accessory"].forEach((layer) => {
  $$(`[data-${layer}]`, $(".muse-controls")).forEach((button) => {
    button.addEventListener("click", () => {
      setOption(layer, button.dataset[layer]);
      avatar.classList.remove("is-waving");
    });
  });
});

$("#museRandom").addEventListener("click", () => {
  const pick = (layer, fallback) => {
    const candidates = Object.keys(labels[layer]).filter((value) => value !== fallback);
    return candidates[Math.floor(Math.random() * candidates.length)];
  };
  setOption("hair", pick("hair", state.hair), { persist: false });
  setOption("outfit", pick("outfit", state.outfit), { persist: false });
  setOption("accessory", pick("accessory", state.accessory), { persist: false });
  saveState();
  playWave();
  updateMessage(
    `新造型生成完毕：${labels.hair[state.hair]}、${labels.outfit[state.outfit]}，${labels.accessory[state.accessory]}。`
  );
});

avatarButton.addEventListener("click", () => {
  if (leaving) return;
  leaving = true;
  playWave();
  updateMessage(waveMessages[waveIndex % waveMessages.length]);
  waveIndex += 1;
  setTimeout(() => {
    document.body.classList.add("is-leaving");
    setTimeout(() => {
      window.location.href = "portfolio.html";
    }, 520);
  }, 780);
});

avatar.addEventListener("animationend", (event) => {
  if (event.animationName === "muse-hop" && !leaving) avatar.classList.remove("is-waving");
});

try {
  const saved = JSON.parse(localStorage.getItem("hou-xinran-cover-character") || "null");
  if (saved && typeof saved === "object") {
    ["hair", "outfit", "accessory"].forEach((layer) => {
      if (saved[layer] in labels[layer]) setOption(layer, saved[layer], { persist: false });
    });
  }
} catch {}

