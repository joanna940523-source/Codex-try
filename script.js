const products = [
  {
    id: "linen-jacket",
    name: "Linen Utility Jacket",
    category: "Apparel",
    price: 118,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=900&q=80",
    description: "Breathable woven layer with roomy pockets and a relaxed cut."
  },
  {
    id: "canvas-tote",
    name: "Structured Canvas Tote",
    category: "Bags",
    price: 64,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80",
    description: "Durable cotton canvas with interior laptop and bottle pockets."
  },
  {
    id: "ceramic-mug",
    name: "Glazed Ceramic Mug",
    category: "Home",
    price: 24,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80",
    description: "Hand-finished mug with a smooth rim and generous handle."
  },
  {
    id: "leather-sneaker",
    name: "Low Leather Sneaker",
    category: "Shoes",
    price: 132,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80",
    description: "Clean everyday sneaker with cushioned sole and soft lining."
  },
  {
    id: "wool-throw",
    name: "Checked Wool Throw",
    category: "Home",
    price: 86,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80",
    description: "Warm textured blanket woven for sofas, beds, and reading chairs."
  },
  {
    id: "weekend-duffel",
    name: "Nylon Weekend Duffel",
    category: "Bags",
    price: 98,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
    description: "Water-resistant travel bag with detachable shoulder strap."
  },
  {
    id: "cotton-shirt",
    name: "Crisp Cotton Shirt",
    category: "Apparel",
    price: 72,
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=900&q=80",
    description: "Button-down shirt cut from soft cotton poplin."
  },
  {
    id: "trail-runner",
    name: "Trail Runner",
    category: "Shoes",
    price: 146,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=900&q=80",
    description: "Grippy outdoor shoe with responsive cushioning and stable tread."
  }
];

const state = {
  category: "All",
  query: "",
  sort: "featured",
  cart: new Map(),
  wallet: 150
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

const productGrid = document.querySelector("#productGrid");
const categoryTabs = document.querySelector("#categoryTabs");
const searchInput = document.querySelector("#searchInput");
const sortSelect = document.querySelector("#sortSelect");
const cartDrawer = document.querySelector("#cartDrawer");
const cartItems = document.querySelector("#cartItems");
const cartEmpty = document.querySelector("#cartEmpty");
const cartCount = document.querySelector("#cartCount");
const cartSubtotal = document.querySelector("#cartSubtotal");
const walletHeader = document.querySelector("#walletHeader");
const walletToggle = document.querySelector("#walletToggle");
const walletPanel = document.querySelector("#walletPanel");
const walletBalance = document.querySelector("#walletBalance");
const walletForm = document.querySelector("#walletForm");
const walletAmount = document.querySelector("#walletAmount");
const walletMessage = document.querySelector("#walletMessage");
const checkoutButton = document.querySelector("#checkoutButton");

function getVisibleProducts() {
  const filtered = products.filter((product) => {
    const matchesCategory = state.category === "All" || product.category === state.category;
    const text = `${product.name} ${product.category} ${product.description}`.toLowerCase();
    return matchesCategory && text.includes(state.query.toLowerCase());
  });

  return filtered.sort((a, b) => {
    if (state.sort === "price-low") return a.price - b.price;
    if (state.sort === "price-high") return b.price - a.price;
    if (state.sort === "rating") return b.rating - a.rating;
    return products.indexOf(a) - products.indexOf(b);
  });
}

function renderCategories() {
  const categories = ["All", ...new Set(products.map((product) => product.category))];
  categoryTabs.innerHTML = categories
    .map(
      (category) => `
        <button class="${category === state.category ? "active" : ""}" type="button" data-category="${category}">
          ${category}
        </button>
      `
    )
    .join("");
}

function renderProducts() {
  const visible = getVisibleProducts();
  productGrid.innerHTML = visible.length
    ? visible
        .map(
          (product) => `
            <article class="product-card">
              <div class="product-image">
                <img src="${product.image}" alt="${product.name}" loading="lazy" />
              </div>
              <div class="product-body">
                <div class="product-meta">
                  <h3>${product.name}</h3>
                  <span class="price">${formatCurrency(product.price)}</span>
                </div>
                <p>${product.description}</p>
                <span class="rating">★ ${product.rating}</span>
                <button type="button" data-add="${product.id}">Add to bag</button>
              </div>
            </article>
          `
        )
        .join("")
    : `<p class="no-results">No products match your search.</p>`;
}

function addToCart(id, quantity = 1) {
  const current = state.cart.get(id) || 0;
  state.cart.set(id, current + quantity);
  renderCart();
  openCart();
}

function updateQuantity(id, change) {
  const next = (state.cart.get(id) || 0) + change;
  if (next <= 0) {
    state.cart.delete(id);
  } else {
    state.cart.set(id, next);
  }
  renderCart();
}

function getCartRows() {
  return [...state.cart.entries()].map(([id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return { ...product, quantity };
  });
}

function getCartSubtotal(rows = getCartRows()) {
  return rows.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function setWalletMessage(text, type = "") {
  walletMessage.textContent = text;
  walletMessage.className = `wallet-message ${type}`.trim();
}

function renderWallet(subtotal = getCartSubtotal()) {
  walletHeader.textContent = formatCurrency(state.wallet);
  walletBalance.textContent = formatCurrency(state.wallet);

  const hasCart = subtotal > 0;
  checkoutButton.disabled = !hasCart;
  checkoutButton.textContent = state.wallet >= subtotal ? "Pay with wallet" : "Add money to pay";
}

function renderCart() {
  const rows = getCartRows();

  cartItems.innerHTML = rows
    .map(
      (item) => `
        <div class="cart-row">
          <img src="${item.image}" alt="${item.name}" />
          <div>
            <h3>${item.name}</h3>
            <div class="cart-controls">
              <span class="price">${formatCurrency(item.price * item.quantity)}</span>
              <div class="quantity" aria-label="Quantity for ${item.name}">
                <button type="button" data-decrease="${item.id}">-</button>
                <span>${item.quantity}</span>
                <button type="button" data-increase="${item.id}">+</button>
              </div>
              <button class="remove-button" type="button" data-remove="${item.id}">Remove</button>
            </div>
          </div>
        </div>
      `
    )
    .join("");

  const count = rows.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = getCartSubtotal(rows);
  cartCount.textContent = count;
  cartSubtotal.textContent = formatCurrency(subtotal);
  cartEmpty.style.display = rows.length ? "none" : "block";
  renderWallet(subtotal);
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

function openWallet() {
  walletPanel.hidden = false;
  walletToggle.setAttribute("aria-expanded", "true");
}

function closeWallet() {
  walletPanel.hidden = true;
  walletToggle.setAttribute("aria-expanded", "false");
}

function toggleWallet() {
  if (walletPanel.hidden) {
    openWallet();
  } else {
    closeWallet();
  }
}

categoryTabs.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  state.category = button.dataset.category;
  renderCategories();
  renderProducts();
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(button.dataset.add);
});

searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderProducts();
});

sortSelect.addEventListener("change", (event) => {
  state.sort = event.target.value;
  renderProducts();
});

document.querySelector("#cartOpen").addEventListener("click", openCart);
document.querySelector("#cartClose").addEventListener("click", closeCart);
walletToggle.addEventListener("click", toggleWallet);
document.addEventListener("click", (event) => {
  if (!event.target.closest(".wallet-menu")) closeWallet();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeWallet();
    closeCart();
  }
});
cartDrawer.addEventListener("click", (event) => {
  if (event.target === cartDrawer) closeCart();
});

cartItems.addEventListener("click", (event) => {
  const increase = event.target.closest("[data-increase]");
  const decrease = event.target.closest("[data-decrease]");
  const remove = event.target.closest("[data-remove]");
  if (increase) updateQuantity(increase.dataset.increase, 1);
  if (decrease) updateQuantity(decrease.dataset.decrease, -1);
  if (remove) {
    state.cart.delete(remove.dataset.remove);
    renderCart();
  }
});

walletForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = Number(walletAmount.value);

  if (!Number.isFinite(amount) || amount <= 0) {
    setWalletMessage("Enter an amount greater than $0.", "error");
    return;
  }

  state.wallet += amount;
  walletAmount.value = "";
  setWalletMessage(`${formatCurrency(amount)} added to your wallet.`, "success");
  renderWallet();
});

checkoutButton.addEventListener("click", () => {
  const subtotal = getCartSubtotal();

  if (subtotal <= 0) {
    setWalletMessage("Add products before checkout.", "error");
    return;
  }

  if (state.wallet < subtotal) {
    setWalletMessage(`Add ${formatCurrency(subtotal - state.wallet)} more to pay.`, "error");
    closeCart();
    openWallet();
    walletAmount.focus();
    return;
  }

  state.wallet -= subtotal;
  state.cart.clear();
  setWalletMessage(`Payment complete. ${formatCurrency(subtotal)} paid from wallet.`, "success");
  renderCart();
});

document.querySelector("[data-bundle]").addEventListener("click", () => {
  addToCart("canvas-tote");
  addToCart("ceramic-mug");
  addToCart("weekend-duffel");
});

renderCategories();
renderProducts();
renderCart();
