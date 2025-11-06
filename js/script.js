/* script.js — front-end logic for all pages
   - Handles ingredient tags and filtering
   - Modal open/close
   - Starred recipes in localStorage
   - Add recipe, tips, chat (local only)
   - Light/Dark mode toggle (persisted)
*/

/* ---------- Sample data (you can replace images in assets/images) ---------- */
const SAMPLE_RECIPES = [
  {
    id: "r1",
    title: "Spiced Tomato Pasta",
    img: "assets/images/pasta.jpg",
    ingredients: ["tomato", "pasta", "basil"],
    time: "25 mins",
    difficulty: "Easy",
    category: "Italian",
    author: "Asha",
    steps: ["Boil pasta", "Make tomato sauce", "Mix and serve"],
  },
  {
    id: "r2",
    title: "Chana Masala",
    img: "assets/images/chana.jpg",
    ingredients: ["chickpeas", "tomato", "onion"],
    time: "40 mins",
    difficulty: "Medium",
    category: "Indian",
    author: "Ravi",
    steps: ["Soak chickpeas", "Cook with spices", "Simmer till done"],
  },
  {
    id: "r3",
    title: "Lemon Garlic Salmon",
    img: "assets/images/salmon.jpg",
    ingredients: ["salmon", "lemon", "garlic"],
    time: "20 mins",
    difficulty: "Easy",
    category: "Non-Veg",
    author: "Maya",
    steps: ["Marinate", "Sear salmon", "Finish in oven"],
  },
  {
    id: "r4",
    title: "Chocolate Lava Cake",
    img: "assets/images/cake.jpg",
    ingredients: ["chocolate", "butter", "egg"],
    time: "35 mins",
    difficulty: "Desserts",
    category: "Desserts",
    author: "Neel",
    steps: ["Prepare batter", "Bake", "Serve warm"],
  },
  {
    id: "r5",
    title: "Vegetable Stir Fry",
    img: "assets/images/stirfry.jpg",
    ingredients: ["broccoli", "carrot", "bell pepper"],
    time: "15 mins",
    difficulty: "Easy",
    category: "Chinese",
    author: "Li Wei",
    steps: ["Chop veggies", "Stir fry with sauce", "Serve hot"],
  },
  {
    id: "r6",
    title: "Margherita Pizza",
    img: "assets/images/pizza.jpg",
    ingredients: ["dough", "tomato", "mozzarella"],
    time: "30 mins",
    difficulty: "Medium",
    category: "Italian",
    author: "Giovanni",
    steps: ["Prepare dough", "Add toppings", "Bake in oven"],
  },
  {
    id: "r7",
    title: "Butter Chicken",
    img: "assets/images/butter_chicken.jpg",
    ingredients: ["chicken", "butter", "cream"],
    time: "50 mins",
    difficulty: "Hard",
    category: "Indian",
    author: "Simran",
    steps: ["Marinate chicken", "Cook in gravy", "Simmer with cream"],
  },
  {
    id: "r8",
    title: "Tiramisu",
    img: "assets/images/tiramisu.jpg",
    ingredients: ["mascarpone", "coffee", "ladyfingers"],
    time: "4 hrs",
    difficulty: "Desserts",
    category: "Desserts",
    author: "Luca",
    steps: [
      "Prepare cream",
      "Layer with coffee-soaked ladyfingers",
      "Chill and serve",
    ],
  },
];

/* ---------- LocalStorage keys ---------- */
const LS = {
  starred: "gc_starred",
  recipes: "gc_myrecipes",
  tips: "gc_tips",
  mode: "gc_mode",
  chat: "gc_chat",
};

/* ---------- Helpers ---------- */
function lsGet(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch (e) {
    return fallback;
  }
}
function lsSet(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

/* ---------- Mode (light/dark) ---------- */
function initMode() {
  const saved = localStorage.getItem(LS.mode) || "light";
  document.body.classList.toggle("dark", saved === "dark");
  updateModeButtons();
}
function toggleMode() {
  const dark = document.body.classList.toggle("dark");
  localStorage.setItem(LS.mode, dark ? "dark" : "light");
  updateModeButtons();
}
function updateModeButtons() {
  document
    .querySelectorAll("#modeToggle")
    .forEach(
      (b) =>
        (b.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙")
    );
}

/* Attach global mode toggle listener */
document.addEventListener("click", (e) => {
  if (e.target && e.target.id === "modeToggle") toggleMode();
});

/* ---------- Page initialization ---------- */
function initPage() {
  initMode();
  const path = location.pathname;
  // Normalize paths ending with folder or file
  if (path.endsWith("index.html") || path === "/" || path === "") initHome();
  if (path.includes("/pages/search.html") || path.endsWith("/search.html"))
    initSearch();
  if (
    path.includes("/pages/my-recipes.html") ||
    path.endsWith("/my-recipes.html")
  )
    initMyRecipes();
  if (
    path.includes("/pages/community.html") ||
    path.endsWith("/community.html")
  )
    initCommunity();
  if (path.includes("/pages/profile.html") || path.endsWith("/profile.html"))
    initProfile();
  initSharedModal(); // hook shared modal events
}

/* ---------------- Home page ---------------- */
function initHome() {
  const input = document.getElementById("ingredientInput");
  const list = document.getElementById("ingredients");
  const findBtn = document.getElementById("findBtn");
  let tags = [];

  function renderTags() {
    list.innerHTML = "";
    tags.forEach((t, i) => {
      const li = document.createElement("li");
      li.className = "tag";
      li.innerHTML = `${t} <span class="remove" data-i="${i}">✕</span>`;
      list.appendChild(li);
    });
  }
  // Remove tag on click
  list.addEventListener("click", (e) => {
    if (e.target && e.target.classList.contains("remove")) {
      const i = +e.target.dataset.i;
      tags.splice(i, 1);
      renderTags();
    }
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && input.value.trim()) {
      const val = input.value.trim().toLowerCase();
      if (!tags.includes(val)) tags.push(val);
      input.value = "";
      renderTags();
    }
  });

  findBtn.addEventListener("click", () => showSuggestions(tags));

  // populate explore gallery with sample + saved recipes
  const explore = document.getElementById("exploreGallery");
  const recipes = SAMPLE_RECIPES.concat(lsGet(LS.recipes, []));
  explore.innerHTML = "";
  recipes.slice(0, 12).forEach((r) => {
    const c = createCard(r);
    c.style.minWidth = "170px";
    explore.appendChild(c);
  });

  // initial suggestions (empty => all)
  showSuggestions([]);
}

function showSuggestions(tags) {
  const grid = document.getElementById("suggestionGrid");
  grid.innerHTML = "";
  const recipes = SAMPLE_RECIPES.concat(lsGet(LS.recipes, []));
  const filtered =
    tags && tags.length
      ? recipes.filter((r) =>
          tags.every((t) =>
            r.ingredients.map((i) => i.toLowerCase()).includes(t)
          )
        )
      : recipes;
  if (filtered.length === 0) {
    grid.innerHTML =
      '<p class="muted">No recipes match your ingredients. Try removing a tag or search more.</p>';
    return;
  }
  filtered.forEach((r) => grid.appendChild(createCard(r)));
}

/* ---------------- Search page ---------------- */
function initSearch() {
  const categories = [
    "Indian",
    "Italian",
    "Chinese",
    "Desserts",
    "Vegetarian",
    "Non-Veg",
  ];
  const catWrap = document.getElementById("categoryFilters");
  catWrap.innerHTML = "";
  categories.forEach((c) => {
    const btn = document.createElement("button");
    btn.textContent = c;
    btn.addEventListener("click", () => {
      catWrap
        .querySelectorAll("button")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderSearch(c);
    });
    catWrap.appendChild(btn);
  });

  const kwInput = document.getElementById("searchKeywords");
  const sortEl = document.getElementById("sortBy");
  kwInput?.addEventListener("input", () => renderSearch());
  sortEl?.addEventListener("change", () => renderSearch());
  // initial render
  renderSearch();
}

function renderSearch(filterCat) {
  const grid = document.getElementById("searchGrid");
  if (!grid) return;
  grid.innerHTML = "";
  let recipes = SAMPLE_RECIPES.concat(lsGet(LS.recipes, []));
  const kw = (
    document.getElementById("searchKeywords")?.value || ""
  ).toLowerCase();
  const activeBtn = document.querySelector("#categoryFilters button.active");
  if (activeBtn) filterCat = activeBtn.textContent;
  if (filterCat)
    recipes = recipes.filter(
      (r) => r.category && r.category.toLowerCase() === filterCat.toLowerCase()
    );
  if (kw)
    recipes = recipes.filter(
      (r) =>
        r.title.toLowerCase().includes(kw) ||
        (r.ingredients || []).join(" ").toLowerCase().includes(kw)
    );
  const sort = document.getElementById("sortBy")?.value;
  if (sort === "time")
    recipes = recipes.sort(
      (a, b) =>
        parseInt((a.time || "").replace(/\D/g, "")) -
        parseInt((b.time || "").replace(/\D/g, ""))
    );
  if (sort === "easy")
    recipes = recipes.sort((a, b) =>
      (a.difficulty || "").localeCompare(b.difficulty || "")
    );
  recipes.forEach((r) => grid.appendChild(createCard(r)));
}

/* ---------------- My Recipes ---------------- */
function initMyRecipes() {
  document
    .getElementById("addRecipeBtn")
    ?.addEventListener("click", () =>
      document.getElementById("addRecipeModal").classList.remove("hidden")
    );
  document
    .getElementById("addModalClose")
    ?.addEventListener("click", () =>
      document.getElementById("addRecipeModal").classList.add("hidden")
    );
  document
    .getElementById("cancelRecipe")
    ?.addEventListener("click", () =>
      document.getElementById("addRecipeModal").classList.add("hidden")
    );
  document
    .getElementById("saveRecipe")
    ?.addEventListener("click", saveNewRecipe);
  renderMyRecipes();
  renderStarred();
}

function saveNewRecipe() {
  const title = document.getElementById("newTitle").value.trim();
  if (!title) return alert("Please provide a title");
  const img =
    document.getElementById("newImage").value.trim() ||
    "assets/images/placeholder.jpg";
  const ingredients = document
    .getElementById("newIngredients")
    .value.split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const steps = document
    .getElementById("newSteps")
    .value.split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  const time = document.getElementById("newTime").value.trim();
  const diff = document.getElementById("newDifficulty").value;
  const recipes = lsGet(LS.recipes, []);
  const id = "r" + Date.now();
  recipes.unshift({
    id,
    title,
    img,
    ingredients,
    steps,
    time,
    difficulty: diff,
    category: "User",
    author: "You",
  });
  lsSet(LS.recipes, recipes);
  document.getElementById("addRecipeModal").classList.add("hidden");
  // Clear inputs
  document.getElementById("newTitle").value = "";
  document.getElementById("newImage").value = "";
  document.getElementById("newIngredients").value = "";
  document.getElementById("newSteps").value = "";
  document.getElementById("newTime").value = "";
  renderMyRecipes();
  renderStarred();
  updateProfileCounters();
}

function renderMyRecipes() {
  const grid = document.getElementById("myRecipesGrid");
  if (!grid) return;
  const recipes = lsGet(LS.recipes, []);
  grid.innerHTML = "";
  if (recipes.length === 0) {
    grid.innerHTML =
      '<p class="muted">You have not uploaded any recipes yet.</p>';
    return;
  }
  recipes.forEach((r) => {
    const card = createCard(r);
    const ctrl = document.createElement("div");
    ctrl.className = "meta-actions";
    ctrl.style.padding = "0.6rem";
    ctrl.innerHTML = `<button class="glass-btn" data-edit="${r.id}">Edit</button> <button class="glass-btn" data-del="${r.id}">Delete</button>`;
    card.appendChild(ctrl);
    grid.appendChild(card);
  });
}

// handle delete/edit
document.addEventListener("click", (e) => {
  if (e.target && e.target.dataset.del) {
    const id = e.target.dataset.del;
    let list = lsGet(LS.recipes, []);
    list = list.filter((r) => r.id !== id);
    lsSet(LS.recipes, list);
    renderMyRecipes();
    renderStarred();
    updateProfileCounters();
  }
  if (e.target && e.target.dataset.edit) {
    alert(
      "Edit flow is not implemented in this demo. You can delete and re-add a modified recipe."
    );
  }
});

/* ---------------- Community ---------------- */
function initCommunity() {
  document
    .getElementById("addTipBtn")
    ?.addEventListener("click", () =>
      document.getElementById("addTipModal").classList.remove("hidden")
    );
  document
    .getElementById("addTipClose")
    ?.addEventListener("click", () =>
      document.getElementById("addTipModal").classList.add("hidden")
    );
  document
    .getElementById("cancelTip")
    ?.addEventListener("click", () =>
      document.getElementById("addTipModal").classList.add("hidden")
    );
  document.getElementById("saveTip")?.addEventListener("click", () => {
    const t = document.getElementById("tipText").value.trim();
    if (!t) return alert("Add a tip");
    const tips = lsGet(LS.tips, []);
    tips.unshift(t);
    lsSet(LS.tips, tips);
    document.getElementById("addTipModal").classList.add("hidden");
    document.getElementById("tipText").value = "";
    renderTips();
    renderTipOfDay();
  });

  document.getElementById("sendChat")?.addEventListener("click", () => {
    const box = document.getElementById("chatBox");
    if (!box.value.trim()) return;
    const msgs = lsGet(LS.chat, []);
    msgs.push({ text: box.value.trim(), ts: Date.now() });
    lsSet(LS.chat, msgs);
    box.value = "";
    renderChat();
  });

  renderTips();
  renderTipOfDay();
  renderChat();
}

function renderTips() {
  const grid = document.getElementById("tipsGrid");
  if (!grid) return;
  const tips = lsGet(LS.tips, [
    "Add a pinch of salt to coffee to reduce bitterness.",
    "Rest dough for 20 minutes for softer chapatis.",
    "Add a spoonful of oil to pasta water to keep it from foaming over.",
  ]);
  grid.innerHTML = "";
  tips.forEach((t) => {
    const c = document.createElement("div");
    c.className = "card";
    c.innerHTML = `<div class="meta"><p>${t}</p></div>`;
    grid.appendChild(c);
  });
}

function renderTipOfDay() {
  const tips = lsGet(LS.tips, []);
  const defaultTips = [
    "Add a pinch of salt to coffee to reduce bitterness.",
    "Rest dough for 20 minutes for softer chapatis.",
    "Add a spoonful of oil to pasta water to keep it from foaming over.",
  ];
  const all = tips.length ? tips : defaultTips;
  const idx = Math.floor((Date.now() / 86400000) % all.length); // pseudo-random deterministic per day
  const el = document.getElementById("tipOfDay");
  if (el) el.textContent = all[idx];
}

function renderChat() {
  const wrap = document.getElementById("chatMessages");
  if (!wrap) return;
  wrap.innerHTML = "";
  const msgs = lsGet(LS.chat, []);
  msgs.slice(-50).forEach((m) => {
    const d = document.createElement("div");
    d.className = "bubble";
    d.textContent = m.text + " · " + new Date(m.ts).toLocaleTimeString();
    wrap.appendChild(d);
  });
}

/* ---------------- Profile ---------------- */
function initProfile() {
  document.getElementById("saveProfile")?.addEventListener("click", () => {
    // Save simple profile to localStorage (demo)
    const profile = {
      name: document.getElementById("profileName").value,
      email: document.getElementById("profileEmail").value,
      cuisine: document.getElementById("profileCuisine").value,
    };
    lsSet("gc_profile", profile);
    alert("Profile saved locally (demo).");
  });
  updateProfileCounters();
}

function updateProfileCounters() {
  const uploaded = lsGet(LS.recipes, []).length;
  const starred = lsGet(LS.starred, []).length;
  document.getElementById("uploadedCount") &&
    (document.getElementById("uploadedCount").textContent = uploaded);
  document.getElementById("starredCount") &&
    (document.getElementById("starredCount").textContent = starred);
}

/* ---------------- Modal & Card utils ---------------- */
function initSharedModal() {
  // close modal when click close/backdrop
  document.addEventListener("click", (e) => {
    if (!e.target) return;
    if (
      e.target.id === "modalClose" ||
      e.target.classList.contains("modal-backdrop")
    ) {
      closeModal();
    }
  });
  // Esc to close
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

function createCard(r) {
  const card = document.createElement("div");
  card.className = "card glass-panel";
  card.innerHTML = `
    <div class="photo" style="background-image:url('${
      r.img || "assets/images/placeholder.jpg"
    }')"></div>
    <div class="meta">
      <h3>${r.title}</h3>
      <div class="actions">
        <div class="author muted">${r.author || "You"}</div>
        <div>
          <button class="view-btn" data-id="${r.id}">View Dish</button>
          <button class="star" data-star="${r.id}">☆</button>
        </div>
      </div>
    </div>
  `;
  // attach handlers
  setTimeout(() => {
    const view = card.querySelector(".view-btn");
    view && view.addEventListener("click", () => openModal(r.id));
    const star = card.querySelector(".star");
    star && star.addEventListener("click", () => toggleStar(r));
    updateStarUI(card.querySelector(".star"), r.id);
  }, 0);
  return card;
}

function openModal(id) {
  const modal = document.getElementById("modal");
  const content = document.getElementById("modalContent");
  if (!modal || !content) return;

  // search in both sample and user recipes
  const recipes = SAMPLE_RECIPES.concat(lsGet(LS.recipes, []));
  const r = recipes.find((x) => x.id === id);
  if (!r) return;

  const steps =
    (r.steps || []).map((s) => `<li>${s}</li>`).join("") ||
    "<li>Recipe steps not available.</li>";
  const ingredients =
    (r.ingredients || []).map((i) => `<li>${i}</li>`).join("") ||
    "<li>Ingredients not available.</li>";

  content.innerHTML = `
    <h2>${r.title}</h2>
    <img src="${
      r.img || "assets/images/placeholder.jpg"
    }" style="width:100%;height:220px;object-fit:cover;border-radius:12px;margin:0.6rem 0" alt="${
    r.title
  }">
    <p><strong>Time:</strong> ${
      r.time || "--"
    } · <strong>Difficulty:</strong> ${r.difficulty || "--"}</p>
    <h4>Ingredients</h4>
    <ul>${ingredients}</ul>
    <h4>Steps</h4>
    <ol>${steps}</ol>
    <div style="display:flex;gap:8px;margin-top:10px">
      <button id="modalStar" class="cta">Star</button>
      <button id="modalSave" class="glass-btn">Save to My Recipes</button>
    </div>
  `;
  modal.classList.remove("hidden");

  document.getElementById("modalStar").addEventListener("click", () => {
    toggleStar(r);
    updateProfileCounters();
  });

  document.getElementById("modalSave").addEventListener("click", () => {
    const my = lsGet(LS.recipes, []);
    if (!my.find((x) => x.id === r.id)) {
      my.unshift(r);
      lsSet(LS.recipes, my);
      alert("Recipe saved to your uploads (local)");
      renderMyRecipes();
      renderStarred();
      updateProfileCounters();
    } else {
      alert("Already in your recipes");
    }
  });
}

function closeModal() {
  const modal = document.getElementById("modal");
  modal && modal.classList.add("hidden");
}

/* Star management */
function toggleStar(r) {
  const stars = lsGet(LS.starred, []);
  const exists = stars.find((s) => s.id === r.id);
  if (exists) {
    const ns = stars.filter((s) => s.id !== r.id);
    lsSet(LS.starred, ns);
  } else {
    stars.unshift({ id: r.id, title: r.title, img: r.img });
    lsSet(LS.starred, stars);
  }
  // update UI
  document
    .querySelectorAll("[data-star]")
    .forEach((btn) => updateStarUI(btn, btn.dataset.star));
  renderStarred();
  updateProfileCounters();
}

function updateStarUI(el, id) {
  if (!el) return;
  const stars = lsGet(LS.starred, []);
  const exists = stars.find((s) => s.id === id);
  el.textContent = exists ? "★" : "☆";
}

function renderStarred() {
  const grid = document.getElementById("starredGrid");
  if (!grid) return;
  const stars = lsGet(LS.starred, []);
  grid.innerHTML = "";
  if (stars.length === 0) {
    grid.innerHTML = '<p class="muted">No starred recipes yet.</p>';
    return;
  }
  stars.forEach((s) => {
    const card = createCard(s);
    grid.appendChild(card);
  });
}

/* allow view button clicks on dynamically created elements */
document.addEventListener("click", (e) => {
  if (e.target && e.target.classList.contains("view-btn")) {
    const id = e.target.dataset.id;
    openModal(id);
  }
});

/* Initialize on DOM ready */
document.addEventListener("DOMContentLoaded", initPage);

/* Expose a small debug helper in console */
window.GC = { SAMPLE_RECIPES, lsGet, lsSet };
