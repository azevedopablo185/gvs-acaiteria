const WHATSAPP_NUMBER = "5511953542072";

const products = [
  { id: "classico", name: "Açaí clássico", category: "Açaí", description: "Açaí cremoso com banana, granola e leite condensado.", price: 18.9, emoji: "🍌", tag: "Queridinho", background: "#f1e2ed" },
  { id: "power", name: "Açaí power", category: "Açaí", description: "Açaí, morango, banana, granola e leite em pó.", price: 24.9, emoji: "🍓", tag: "Mais pedido", background: "#f5e5e9" },
  { id: "tropical", name: "Açaí tropical", category: "Açaí", description: "Açaí com manga, banana e um toque refrescante.", price: 25.9, emoji: "🥭", tag: "Levinho", background: "#f6edda" },
  { id: "trufado", name: "Açaí trufado", category: "Açaí", description: "Açaí com creme de avelã, morango e leite em pó.", price: 28.9, emoji: "🍫", tag: "Especial", background: "#eee2e9" },
  { id: "familia", name: "Açaí família", category: "Açaí", description: "700 ml para dividir — ou aproveitar sem pressa.", price: 33.9, emoji: "🥣", tag: "700 ml", background: "#e9e2ef" },
  { id: "duplo", name: "Combo duplo", category: "Combos", description: "Dois açaís clássicos de 300 ml para compartilhar.", price: 32.9, emoji: "💜", tag: "Boa pedida", background: "#eee4f1" },
  { id: "smoothie", name: "Smoothie de açaí", category: "Bebidas", description: "Açaí batido com banana: cremoso e geladinho.", price: 16.9, emoji: "🥤", tag: "400 ml", background: "#e8edf0" },
  { id: "agua", name: "Água mineral", category: "Bebidas", description: "Água mineral sem gás, 500 ml.", price: 4.0, emoji: "💧", tag: "500 ml", background: "#e1edf0" },
];

const categories = ["Todos", "Açaí", "Combos", "Bebidas"];
const cart = [];
let activeCategory = "Todos";
let toastTimer;
let customItemSequence = 0;

const productGrid = document.querySelector("#productGrid");
const cartDrawer = document.querySelector("#cartDrawer");
const cartItems = document.querySelector("#cartItems");
const cartCount = document.querySelector("#cartCount");
const cartEmpty = document.querySelector("#cartEmpty");
const cartSummary = document.querySelector("#cartSummary");
const drawerBackdrop = document.querySelector("#drawerBackdrop");
const checkoutDialog = document.querySelector("#checkoutDialog");
const customizerDialog = document.querySelector("#customizerDialog");

function formatPrice(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function renderFilters() {
  const filters = document.querySelector("#categoryFilters");
  filters.replaceChildren();
  categories.forEach((category) => {
    const button = document.createElement("button");
    button.className = "filter-button";
    button.type = "button";
    button.textContent = category;
    button.setAttribute("aria-pressed", String(category === activeCategory));
    button.addEventListener("click", () => {
      activeCategory = category;
      renderFilters();
      renderProducts();
    });
    filters.append(button);
  });
}

function renderProducts() {
  productGrid.replaceChildren();
  const visibleProducts = products.filter(
    (product) => activeCategory === "Todos" || product.category === activeCategory,
  );

  visibleProducts.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-art" style="--art-bg: ${product.background}">
        <span class="product-tag">${product.tag}</span>
        <span class="product-emoji" aria-hidden="true">${product.emoji}</span>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <div class="product-buy">
          <span class="product-price">${formatPrice(product.price)}</span>
          <button class="add-button" type="button" aria-label="Adicionar ${product.name} à sacola">+</button>
        </div>
      </div>`;
    card.querySelector(".add-button").addEventListener("click", () => {
      addToCart({
        id: product.id,
        name: product.name,
        details: product.description,
        price: product.price,
      });
    });
    productGrid.append(card);
  });
}

function addToCart(item) {
  const existing = cart.find((entry) => entry.id === item.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...item, quantity: 1 });
  }
  renderCart();
  showToast(`${item.name} adicionado à sacola.`);
}

function cartSubtotal() {
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}

function renderCart() {
  cartItems.replaceChildren();
  const quantity = cart.reduce((total, item) => total + item.quantity, 0);
  cartCount.textContent = String(quantity);
  document.querySelector("#cartButton").setAttribute(
    "aria-label",
    `Abrir sacola, ${quantity} ${quantity === 1 ? "item" : "itens"}`,
  );
  cartEmpty.hidden = cart.length > 0;
  cartSummary.hidden = cart.length === 0;
  document.querySelector("#cartSubtotal").textContent = formatPrice(cartSubtotal());

  cart.forEach((item) => {
    const line = document.createElement("article");
    line.className = "cart-line";

    const description = document.createElement("div");
    const name = document.createElement("h3");
    name.textContent = item.name;
    const details = document.createElement("p");
    details.textContent = item.details;
    const controls = document.createElement("div");
    controls.className = "quantity-control";

    const decrease = document.createElement("button");
    decrease.type = "button";
    decrease.textContent = "−";
    decrease.setAttribute("aria-label", `Remover uma unidade de ${item.name}`);
    decrease.addEventListener("click", () => changeQuantity(item.id, -1));
    const count = document.createElement("span");
    count.textContent = String(item.quantity);
    const increase = document.createElement("button");
    increase.type = "button";
    increase.textContent = "+";
    increase.setAttribute("aria-label", `Adicionar uma unidade de ${item.name}`);
    increase.addEventListener("click", () => changeQuantity(item.id, 1));

    controls.append(decrease, count, increase);
    description.append(name, details, controls);
    const price = document.createElement("span");
    price.className = "cart-line-price";
    price.textContent = formatPrice(item.price * item.quantity);
    line.append(description, price);
    cartItems.append(line);
  });
}

function changeQuantity(itemId, amount) {
  const itemIndex = cart.findIndex((entry) => entry.id === itemId);
  if (itemIndex === -1) return;
  cart[itemIndex].quantity += amount;
  if (cart[itemIndex].quantity <= 0) cart.splice(itemIndex, 1);
  renderCart();
}

function openCart() {
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartDrawer.inert = false;
  drawerBackdrop.hidden = false;
  document.body.classList.add("drawer-open");
  document.querySelector("#closeCart").focus();
}

function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartDrawer.inert = true;
  drawerBackdrop.hidden = true;
  document.body.classList.remove("drawer-open");
  document.querySelector("#cartButton").focus();
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

function updateCustomPrice() {
  const selectedSize = customizerDialog.querySelector('input[name="size"]:checked');
  const basePrice = Number(selectedSize.dataset.price);
  const toppingPrice = [...customizerDialog.querySelectorAll('input[name="topping"]:checked')]
    .reduce((total, topping) => total + Number(topping.dataset.price), 0);
  document.querySelector("#customPrice").textContent = formatPrice(basePrice + toppingPrice);
}

function openCustomizer() {
  document.querySelector("#customizerForm").reset();
  updateCustomPrice();
  customizerDialog.showModal();
}

function makeOrderMessage(formData) {
  const orderLines = cart.map((item) => (
    `• ${item.quantity}x ${item.name}${item.details ? ` (${item.details})` : ""} — ${formatPrice(item.price * item.quantity)}`
  ));
  const orderType = formData.get("orderType");
  const lines = [
    "Olá, GVS! Quero fazer este pedido:",
    "",
    ...orderLines,
    "",
    `Subtotal dos itens: ${formatPrice(cartSubtotal())}`,
    "Entrega: valor a confirmar pela loja",
    "",
    `Nome: ${formData.get("customerName").trim()}`,
    `Recebimento: ${orderType}`,
  ];
  if (orderType === "Entrega") {
    lines.push(`Endereço: ${formData.get("deliveryAddress").trim()}`);
  }
  lines.push(`Pagamento desejado: ${formData.get("paymentMethod")}`);
  const notes = formData.get("orderNotes").trim();
  if (notes) lines.push(`Observações: ${notes}`);
  lines.push("", "Aguardo a confirmação do pedido e do prazo. Obrigado!");
  return lines.join("\n");
}

document.querySelector("#customizeShortcut").addEventListener("click", openCustomizer);
document.querySelector("#customizerForm").addEventListener("change", updateCustomPrice);
document.querySelector("#customizerForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const selectedSize = event.currentTarget.querySelector('input[name="size"]:checked');
  const toppings = formData.getAll("topping");
  const base = formData.get("base");
  const size = selectedSize.value;
  const extras = toppings.length ? `Adicionais: ${toppings.join(", ")}` : "Sem adicionais";
  const unitPrice = Number(selectedSize.dataset.price)
    + [...event.currentTarget.querySelectorAll('input[name="topping"]:checked')]
      .reduce((total, topping) => total + Number(topping.dataset.price), 0);
  addToCart({
    id: `custom-${++customItemSequence}`,
    name: `Açaí personalizado (${size})`,
    details: `${base} · ${extras}`,
    price: unitPrice,
  });
  customizerDialog.close();
});

document.querySelector("#cartButton").addEventListener("click", openCart);
document.querySelector("#closeCart").addEventListener("click", closeCart);
drawerBackdrop.addEventListener("click", closeCart);
document.querySelector("#backToMenu").addEventListener("click", () => {
  closeCart();
  document.querySelector("#cardapio").scrollIntoView({ behavior: "smooth" });
});
document.querySelector("#checkoutButton").addEventListener("click", () => {
  if (cart.length === 0) return;
  closeCart();
  document.querySelector("#checkoutTotal").textContent = formatPrice(cartSubtotal());
  checkoutDialog.showModal();
});

document.querySelectorAll('input[name="orderType"]').forEach((input) => {
  input.addEventListener("change", () => {
    const isDelivery = document.querySelector('input[name="orderType"]:checked').value === "Entrega";
    const addressField = document.querySelector("#addressField");
    const addressInput = document.querySelector("#deliveryAddress");
    addressField.classList.toggle("is-hidden", !isDelivery);
    addressInput.required = isDelivery;
  });
});

document.querySelector("#checkoutForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (cart.length === 0) {
    checkoutDialog.close();
    showToast("Adicione pelo menos um item antes de finalizar.");
    return;
  }
  const message = makeOrderMessage(new FormData(event.currentTarget));
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
});

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(`#${button.dataset.closeDialog}`).close();
  });
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("is-open")) closeCart();
});
cartDrawer.inert = true;
document.querySelector("#currentYear").textContent = String(new Date().getFullYear());

renderFilters();
renderProducts();
renderCart();
