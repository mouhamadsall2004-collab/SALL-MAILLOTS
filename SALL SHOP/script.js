// ========================================
// SALL MAILLOTS - CONFIGURATION
// ========================================

const WHATSAPP_NUMBER = "221779872822";
const STORAGE_KEY = "sall_maillots_products_v3";

// ========================================
// LECTURE DES MAILLOTS DEPUIS LE HTML
// (via les vraies balises <img>)
// ========================================

function readProductsFromHTML() {
  const seeds = document.querySelectorAll(".product-seed");
  const list = [];

  seeds.forEach((seed) => {
    const name = seed.dataset.name;
    const category = seed.dataset.category;
    const price = Number(seed.dataset.price);
    const badge = seed.dataset.badge || "";

    // Récupérer l'image depuis la vraie balise <img>
    const imgEl = seed.querySelector("img");
    const image = imgEl ? imgEl.getAttribute("src") || "" : "";

    if (name && category && !Number.isNaN(price)) {
      list.push({
        name: name.trim(),
        category,
        price,
        badge,
        image
      });
    }
  });

  return list;
}

// ========================================
// CHARGEMENT / SAUVEGARDE
// ========================================

function loadProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Impossible de charger les produits :", e);
  }
  return readProductsFromHTML();
}

function saveProducts(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    alert("Impossible de sauvegarder (stockage plein ?). Essayez avec des images plus légères.");
    console.warn(e);
  }
}

let products = loadProducts();

// ========================================
// ÉLÉMENTS HTML
// ========================================

const productsGrid = document.getElementById("productsGrid");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.getElementById("filterButtons");
const noProducts = document.getElementById("noProducts");
const productSelect = document.getElementById("productSelect");
const orderForm = document.getElementById("orderForm");
const heroProductCount = document.getElementById("heroProductCount");

// ========================================
// FORMAT DES PRIX
// ========================================

function formatPrice(price) {
  return new Intl.NumberFormat("fr-FR").format(price) + " FCFA";
}

// ========================================
// AFFICHAGE DES PRODUITS
// ========================================

function displayProducts(productList) {
  productsGrid.innerHTML = "";

  if (productList.length === 0) {
    noProducts.hidden = false;
    return;
  }

  noProducts.hidden = true;

  productList.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card reveal";

    const imageContainer = document.createElement("div");
    imageContainer.className = "product-image";

    const hasImage = product.image && product.image.trim() !== "";

    if (hasImage) {
      const image = document.createElement("img");
      image.src = product.image;
      image.alt = "Maillot " + product.name;
      image.loading = "lazy";

      image.onerror = function () {
        this.onerror = null;
        this.style.display = "none";
        const fallback = document.createElement("i");
        fallback.className = "bi bi-image placeholder-icon";
        imageContainer.appendChild(fallback);
      };

      imageContainer.appendChild(image);
    } else {
      const fallback = document.createElement("i");
      fallback.className = "bi bi-image placeholder-icon";
      imageContainer.appendChild(fallback);
    }

    if (product.badge) {
      const badge = document.createElement("span");
      badge.className = "product-badge";
      badge.textContent = product.badge;
      imageContainer.appendChild(badge);
    }

    const info = document.createElement("div");
    info.className = "product-info";

    const category = document.createElement("span");
    category.className = "product-category";

    if (product.category === "club") {
      category.textContent = "Maillot de club";
    } else if (product.category === "selection") {
      category.textContent = "Sélection nationale";
    } else {
      category.textContent = "Collection rétro";
    }

    const title = document.createElement("h3");
    title.textContent = product.name;

    const bottom = document.createElement("div");
    bottom.className = "product-bottom";

    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = formatPrice(product.price);

    bottom.appendChild(price);

    const orderButton = document.createElement("button");
    orderButton.className = "product-order";
    orderButton.type = "button";
    orderButton.innerHTML = 'Commander <i class="bi bi-arrow-right"></i>';

    orderButton.addEventListener("click", () => {
      selectProduct(product.name);
      document.getElementById("commande").scrollIntoView({ behavior: "smooth" });
    });

    info.appendChild(category);
    info.appendChild(title);
    info.appendChild(bottom);
    info.appendChild(orderButton);

    card.appendChild(imageContainer);
    card.appendChild(info);

    productsGrid.appendChild(card);
  });

  observeRevealElements();
  updateHeroCount();
}

// ========================================
// REMPLIR LA LISTE DU FORMULAIRE
// ========================================

function populateProductSelect() {
  productSelect.innerHTML = '<option value="">Sélectionnez un maillot</option>';
  products.forEach((product) => {
    const option = document.createElement("option");
    option.value = product.name;
    option.textContent = `${product.name} - ${formatPrice(product.price)}`;
    productSelect.appendChild(option);
  });
}

// ========================================
// SÉLECTIONNER UN PRODUIT
// ========================================

function selectProduct(productName) {
  const option = Array.from(productSelect.options).find(
    (opt) => opt.value === productName
  );
  if (option) {
    productSelect.value = productName;
  }
}

// ========================================
// RECHERCHE ET FILTRES
// ========================================

let activeFilter = "all";

function filterProducts() {
  const searchValue = searchInput.value.toLowerCase().trim();

  const filteredProducts = products.filter((product) => {
    const matchesFilter = activeFilter === "all" || product.category === activeFilter;
    const matchesSearch = product.name.toLowerCase().includes(searchValue);
    return matchesFilter && matchesSearch;
  });

  displayProducts(filteredProducts);
}

searchInput.addEventListener("input", filterProducts);

filterButtons.addEventListener("click", (event) => {
  const button = event.target.closest(".filter-btn");
  if (!button) return;

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.classList.remove("active");
  });

  button.classList.add("active");
  activeFilter = button.dataset.filter;
  filterProducts();
});

// ========================================
// FORMULAIRE DE COMMANDE WHATSAPP
// ========================================

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const email = document.getElementById("customerEmail").value.trim();
  const productName = productSelect.value;
  const size = document.getElementById("sizeSelect").value;
  const quantity = document.getElementById("quantity").value;
  const area = document.getElementById("customerArea").value.trim();
  const message = document.getElementById("customerMessage").value.trim();

  if (!name || !phone || !productName || !size || !quantity || !area) {
    alert("Veuillez remplir tous les champs obligatoires.");
    return;
  }

  const selectedProduct = products.find((product) => product.name === productName);
  if (!selectedProduct) {
    alert("Veuillez sélectionner un maillot valide.");
    return;
  }

  const quantityNumber = Number(quantity);
  if (!Number.isInteger(quantityNumber) || quantityNumber < 1 || quantityNumber > 20) {
    alert("Veuillez choisir une quantité comprise entre 1 et 20.");
    return;
  }

  const total = selectedProduct.price * quantityNumber;

  const whatsappMessage = `
Bonjour SALL MAILLOTS,

Je souhaite passer une commande.

INFORMATIONS CLIENT
Nom : ${name}
Téléphone : ${phone}
E-mail : ${email || "Non renseigné"}

DÉTAILS DE LA COMMANDE
Maillot : ${productName}
Taille : ${size}
Quantité : ${quantityNumber}
Prix unitaire : ${formatPrice(selectedProduct.price)}
Total estimé : ${formatPrice(total)}

ADRESSE
Quartier : ${area}

MESSAGE COMPLÉMENTAIRE
${message || "Aucun message complémentaire"}

Merci de me confirmer la disponibilité et les modalités de livraison.
  `.trim();

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
});

// ========================================
// MENU MOBILE
// ========================================

const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

menuToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.innerHTML = isOpen ? '<i class="bi bi-x-lg"></i>' : '<i class="bi bi-list"></i>';
});

document.querySelectorAll(".nav-link, .nav-cta").forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.innerHTML = '<i class="bi bi-list"></i>';
  });
});

// ========================================
// ANIMATION AU DÉFILEMENT
// ========================================

let revealObserver;

function observeRevealElements() {
  const elements = document.querySelectorAll(".reveal:not(.visible)");

  if (!("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("visible"));
    return;
  }

  if (revealObserver) {
    elements.forEach((el) => revealObserver.observe(el));
    return;
  }

  revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach((el) => revealObserver.observe(el));
}

// ========================================
// ANNÉE AUTOMATIQUE
// ========================================

document.getElementById("currentYear").textContent = new Date().getFullYear();

// ========================================
// COMPTEUR HERO
// ========================================

function updateHeroCount() {
  if (!heroProductCount) return;
  const count = products.length;
  heroProductCount.textContent = count > 0 ? `${count}+` : "0";
}

// ========================================
// NEWSLETTER (démo)
// ========================================

const newsletterForm = document.getElementById("newsletterForm");

newsletterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("newsletterEmail").value.trim();

  if (!email) return;

  alert(`Merci ! Votre e-mail (${email}) a bien été enregistré.\n\n(À connecter à un vrai service d'envoi en production.)`);
  newsletterForm.reset();
});

// ========================================
// MODALE ADMIN
// ========================================

const adminModal = document.getElementById("adminModal");
const adminTrigger = document.getElementById("adminTrigger");
const adminClose = document.getElementById("adminClose");
const adminModalBackdrop = document.getElementById("adminModalBackdrop");
const adminForm = document.getElementById("adminForm");
const adminFormTitle = document.getElementById("adminFormTitle");
const adminProductIndex = document.getElementById("adminProductIndex");
const adminName = document.getElementById("adminName");
const adminCategory = document.getElementById("adminCategory");
const adminPrice = document.getElementById("adminPrice");
const adminBadge = document.getElementById("adminBadge");
const adminImageUrl = document.getElementById("adminImageUrl");
const adminImageFile = document.getElementById("adminImageFile");
const adminImagePreview = document.getElementById("adminImagePreview");
const adminResetBtn = document.getElementById("adminResetBtn");
const adminList = document.getElementById("adminList");
const adminExportBtn = document.getElementById("adminExportBtn");
const adminImportInput = document.getElementById("adminImportInput");
const adminResetAllBtn = document.getElementById("adminResetAllBtn");

let currentImageData = "";

function openAdminModal() {
  adminModal.hidden = false;
  document.body.style.overflow = "hidden";
  renderAdminList();
  resetAdminForm();
}

function closeAdminModal() {
  adminModal.hidden = true;
  document.body.style.overflow = "";
}

adminTrigger.addEventListener("click", openAdminModal);
adminClose.addEventListener("click", closeAdminModal);
adminModalBackdrop.addEventListener("click", closeAdminModal);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !adminModal.hidden) {
    closeAdminModal();
  }
});

function resetAdminForm() {
  adminForm.reset();
  adminProductIndex.value = "-1";
  adminFormTitle.textContent = "Ajouter un maillot";
  currentImageData = "";
  updateAdminImagePreview();
  adminImageFile.value = "";
  adminImageUrl.value = "";
}

function updateAdminImagePreview() {
  adminImagePreview.innerHTML = "";
  if (currentImageData) {
    const img = document.createElement("img");
    img.src = currentImageData;
    img.alt = "Aperçu";
    adminImagePreview.appendChild(img);
  } else {
    const span = document.createElement("span");
    span.textContent = "Aucune image sélectionnée";
    adminImagePreview.appendChild(span);
  }
}

adminImageUrl.addEventListener("input", () => {
  const url = adminImageUrl.value.trim();
  if (url) {
    currentImageData = url;
    adminImageFile.value = "";
    updateAdminImagePreview();
  } else {
    currentImageData = "";
    updateAdminImagePreview();
  }
});

adminImageFile.addEventListener("change", () => {
  const file = adminImageFile.files[0];
  if (!file) return;

  if (file.size > 2 * 1024 * 1024) {
    alert("L'image est trop lourde (max 2 Mo). Choisissez une image plus légère ou utilisez une URL.");
    adminImageFile.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    currentImageData = e.target.result;
    adminImageUrl.value = "";
    updateAdminImagePreview();
  };
  reader.readAsDataURL(file);
});

adminForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = adminName.value.trim();
  const category = adminCategory.value;
  const price = Number(adminPrice.value);
  const badge = adminBadge.value.trim();
  const image = currentImageData || adminImageUrl.value.trim();

  if (!name || !category || !price) {
    alert("Veuillez remplir les champs obligatoires (nom, catégorie, prix).");
    return;
  }

  const productData = {
    name,
    category,
    price,
    image: image || "",
    badge: badge || (category === "club" ? "Club" : category === "selection" ? "Sélection" : "Rétro")
  };

  const index = Number(adminProductIndex.value);

  if (index >= 0) {
    products[index] = productData;
  } else {
    const existing = products.findIndex((p) => p.name.toLowerCase() === name.toLowerCase());
    if (existing >= 0) {
      if (!confirm(`Un maillot nommé « ${name} » existe déjà. Voulez-vous le remplacer ?`)) {
        return;
      }
      products[existing] = productData;
    } else {
      products.push(productData);
    }
  }

  saveProducts(products);
  refreshAll();
  resetAdminForm();
  renderAdminList();
});

adminResetBtn.addEventListener("click", resetAdminForm);

function renderAdminList() {
  adminList.innerHTML = "";

  if (products.length === 0) {
    const empty = document.createElement("p");
    empty.style.color = "var(--muted)";
    empty.style.textAlign = "center";
    empty.style.padding = "20px";
    empty.textContent = "Aucun maillot. Ajoutez-en un via le formulaire.";
    adminList.appendChild(empty);
    return;
  }

  products.forEach((product, index) => {
    const item = document.createElement("div");
    item.className = "admin-item";

    const thumb = document.createElement("div");
    thumb.className = "admin-item-thumb";
    if (product.image) {
      const img = document.createElement("img");
      img.src = product.image;
      img.alt = product.name;
      img.onerror = function () {
        this.style.display = "none";
        thumb.innerHTML = '<i class="bi bi-image"></i>';
      };
      thumb.appendChild(img);
    } else {
      thumb.innerHTML = '<i class="bi bi-image"></i>';
    }

    const info = document.createElement("div");
    info.className = "admin-item-info";
    const strong = document.createElement("strong");
    strong.textContent = product.name;
    const span = document.createElement("span");
    span.textContent = `${formatPrice(product.price)} · ${product.category}`;
    info.appendChild(strong);
    info.appendChild(span);

    const actions = document.createElement("div");
    actions.className = "admin-item-actions";

    const editBtn = document.createElement("button");
    editBtn.className = "admin-edit";
    editBtn.type = "button";
    editBtn.title = "Modifier";
    editBtn.innerHTML = '<i class="bi bi-pencil"></i>';
    editBtn.addEventListener("click", () => {
      loadProductIntoForm(index);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "admin-delete";
    deleteBtn.type = "button";
    deleteBtn.title = "Supprimer";
    deleteBtn.innerHTML = '<i class="bi bi-trash"></i>';
    deleteBtn.addEventListener("click", () => {
      if (confirm(`Supprimer « ${product.name} » ?`)) {
        products.splice(index, 1);
        saveProducts(products);
        refreshAll();
        renderAdminList();
      }
    });

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    item.appendChild(thumb);
    item.appendChild(info);
    item.appendChild(actions);

    adminList.appendChild(item);
  });
}

function loadProductIntoForm(index) {
  const product = products[index];
  if (!product) return;

  adminProductIndex.value = String(index);
  adminFormTitle.textContent = "Modifier un maillot";
  adminName.value = product.name;
  adminCategory.value = product.category;
  adminPrice.value = product.price;
  adminBadge.value = product.badge || "";
  adminImageUrl.value = "";
  adminImageFile.value = "";

  currentImageData = product.image || "";
  updateAdminImagePreview();

  adminForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

adminExportBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(products, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "sall-maillots-collection.json";
  a.click();
  URL.revokeObjectURL(url);
});

adminImportInput.addEventListener("change", () => {
  const file = adminImportInput.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!Array.isArray(parsed)) throw new Error("Format invalide");
      if (confirm("Remplacer la collection actuelle par le fichier importé ?")) {
        products = parsed;
        saveProducts(products);
        refreshAll();
        renderAdminList();
        resetAdminForm();
      }
    } catch (err) {
      alert("Fichier JSON invalide.");
    }
    adminImportInput.value = "";
  };
  reader.readAsText(file);
});

adminResetAllBtn.addEventListener("click", () => {
  if (confirm("Réinitialiser la collection avec les maillots par défaut (ceux du HTML) ?")) {
    products = readProductsFromHTML();
    saveProducts(products);
    refreshAll();
    renderAdminList();
    resetAdminForm();
  }
});

// ========================================
// RAFRAÎCHIR TOUT
// ========================================

function refreshAll() {
  populateProductSelect();
  filterProducts();
  updateHeroCount();
}

// ========================================
// INITIALISATION
// ========================================

populateProductSelect();
displayProducts(products);
observeRevealElements();
updateHeroCount();