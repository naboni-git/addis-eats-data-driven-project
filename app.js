// 1. Dataset (Menu data will be loaded from menu.json)
let menuData = [];

// 2. Application State (Single Source of Truth)
let cart = JSON.parse(localStorage.getItem("addis_eats_cart")) || [];
let activeCategory = "All";

// DOM References
const menuGrid = document.getElementById("menu-grid");
const categoriesContainer = document.getElementById("categories-container");
const cartBtn = document.getElementById("cart-btn");
const closeCart = document.getElementById("close-cart");
const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-overlay");
const cartItemsContainer = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");
const checkoutBtn = document.getElementById("checkout-btn"); // Get reference to checkout button

// 3. Fetch menu with Loading & Error handling (Rubric requirement!)
async function loadMenu() {
  menuGrid.innerHTML = `<p style="text-align:center; padding: 40px; color: var(--text-muted);">⏳ Loading fresh Ethiopian dishes...</p>`;

  try {
    const response = await fetch("menu.json"); // Fetching data from local menu.json
    if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

    menuData = await response.json();
    renderMenu(); // Render menu after successful fetch
  } catch (error) {
    menuGrid.innerHTML = `<p style="color:var(--spicy); text-align:center; padding: 40px;">⚠️ Error loading menu: ${error.message}. Please check 'menu.json' file.</p>`;
    console.error("Failed to load menu data:", error);
  }
}

// 4. Render Menu (Uses .filter() and .map())
function renderMenu() {
  const filtered =
    activeCategory === "All"
      ? menuData
      : menuData.filter((dish) => dish.category === activeCategory);

  menuGrid.innerHTML = filtered
    .map(
      (dish) => `
    <div class="dish-card">
      <div>
        <div class="dish-header">
          <span class="dish-title">${dish.name}</span>
          ${dish.spicy ? '<span class="spicy-badge">🌶️ Spicy</span>' : ""}
        </div>
        <div class="dish-category">${dish.category}</div>
      </div>
      <div class="dish-footer">
        <span class="price">${dish.price} ETB</span>
        <button class="add-btn" onclick="addToCart(${dish.id})">+ Add</button>
      </div>
    </div>
  `,
    )
    .join("");
}

// 5. Add item to cart
function addToCart(id) {
  const dish = menuData.find((d) => d.id === id);
  const existing = cart.find((item) => item.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...dish, qty: 1 });
  }

  saveAndRenderCart();
  openCartDrawer();
}

// 6. Update quantity (+ / -) & remove if 0 (Uses .filter())
function updateQty(id, change) {
  const item = cart.find((c) => c.id === id);
  if (!item) return;

  item.qty += change;

  if (item.qty <= 0) {
    cart = cart.filter((c) => c.id !== id);
  }
  saveAndRenderCart();
}

// 7. State-to-Render Loop & LocalStorage Sync (Uses .reduce())
function saveAndRenderCart() {
  localStorage.setItem("addis_eats_cart", JSON.stringify(cart));

  // Calculate total badge count using .reduce()
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = totalCount;

  // Handle Empty State
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `<div class="empty-msg">Your cart is empty 🥘</div>`;
    cartTotal.textContent = "0 ETB";
    checkoutBtn.disabled = true; // Disable checkout if cart is empty
    return;
  }

  // Enable checkout if cart has items
  checkoutBtn.disabled = false;

  // Render cart items
  cartItemsContainer.innerHTML = cart
    .map(
      (item) => `
    <div class="cart-item">
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p>${item.price} ETB x ${item.qty}</p>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
        <span>${item.qty}</span>
        <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
      </div>
    </div>
  `,
    )
    .join("");

  // Calculate total price using .reduce()
  const totalSum = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartTotal.textContent = `${totalSum} ETB`;
}

// 8. Drawer Open/Close controls
function openCartDrawer() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
}

function closeCartDrawer() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
}

// 9. Event Delegation for Category Filter Buttons
categoriesContainer.addEventListener("click", (e) => {
  if (e.target.classList.contains("cat-btn")) {
    document
      .querySelectorAll(".cat-btn")
      .forEach((btn) => btn.classList.remove("active"));
    e.target.classList.add("active");
    activeCategory = e.target.getAttribute("data-category");
    renderMenu();
  }
});

// Event Listeners for drawer
cartBtn.addEventListener("click", openCartDrawer);
closeCart.addEventListener("click", closeCartDrawer);
cartOverlay.addEventListener("click", closeCartDrawer);

// Checkout Action
document.getElementById("checkout-btn").addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Your cart is empty. Please add some dishes!");
    return;
  }
  alert(
    "Order placed successfully! 🇪🇹 Thank you for dining with Addis Eats! Total: " +
      cartTotal.textContent,
  );
  cart = []; // Clear cart state
  saveAndRenderCart(); // Re-render to show empty cart
  closeCartDrawer();
});

// Initial Load: Call loadMenu to start the application
loadMenu();
saveAndRenderCart(); // Also render cart on initial load to show saved items
