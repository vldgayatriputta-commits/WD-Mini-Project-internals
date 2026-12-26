// Fictional catalogue: title, category, price, author, local cover.
const books = [
  ["Beyond the Stars", "Fiction", 299, "Maya Reed", "fiction"],
  ["The Quiet Mind", "Self Growth", 349, "Asha Sen", "growth"],
  ["The Digital World", "Technology", 399, "Dev Rao", "technology"],
  ["Learn Something New", "Education", 249, "Nina Shah", "education"],
  ["The Last Letter", "Fiction", 279, "Maya Reed", "b5"],
  ["A Better Tomorrow", "Self Growth", 329, "Asha Sen", "b6"],
  ["Code and Create", "Technology", 449, "Dev Rao", "b7"],
  ["Science Made Simple", "Education", 299, "Nina Shah", "b8"],
  ["The Hidden Garden", "Fiction", 319, "Maya Reed", "b9"],
  ["Small Daily Steps", "Self Growth", 259, "Asha Sen", "b10"],
  ["Web Design Basics", "Technology", 379, "Dev Rao", "b11"],
  ["Math in Motion", "Education", 289, "Nina Shah", "b12"],
].map(([title, category, price, author, cover], id) => ({
  title,
  category,
  price,
  author,
  cover,
  id,
}));
const $ = (id) => document.getElementById(id);
const money = (n) => "₹" + n;
const params = new URLSearchParams(location.search);
let cart = {};
try {
  cart = JSON.parse(localStorage.getItem("bookverse-cart")) || {};
} catch {
  cart = {};
}
function saveCart() {
  try {
    localStorage.setItem("bookverse-cart", JSON.stringify(cart));
  } catch {
    alert(
      "Browser storage unavailable. Use Live Server to keep your cart across pages.",
    );
  }
  $("count").textContent = Object.values(cart).reduce((a, b) => a + b, 0);
}
function add(id, quantity = 1) {
  cart[id] = Math.min(99, (cart[id] || 0) + quantity);
  saveCart();
  alert("Added to cart!");
}
function card(b) {
  return `<article><a href="details.html?id=${b.id}"><div class="cover">
    <img src="images/${b.cover}.svg" alt="${b.title} cover"></div><small>${b.category}</small>
    <h3>${b.title}</h3></a><p>${b.author} · ★ 4.5 (demo)</p><strong>${money(b.price)}</strong>
    <div class="book-actions"><a href="details.html?id=${b.id}">Details →</a>
    <button class="button" onclick="add(${b.id})">Add to cart</button></div></article>`;
}
function showBooks(id, list) {
  $(id).innerHTML = list.map(card).join("");
}
if ($("featured")) showBooks("featured", books.slice(0, 4));
if ($("catalogue")) {
  const category = $("category"),
    search = $("search");
  category.value = params.get("category") || "";
  if (category.selectedIndex < 0) category.value = "";
  function filter() {
    const query = search.value.trim().toLowerCase();
    const list = books.filter(
      (b) =>
        (!category.value || b.category === category.value) &&
        (b.title + " " + b.author).toLowerCase().includes(query),
    );
    showBooks("catalogue", list);
    $("results").textContent = list.length
      ? `${list.length} books found`
      : "No matching books.";
  }
  search.addEventListener("input", filter);
  category.addEventListener("change", filter);
  filter();
}
if ($("details")) {
  const b = books.find((b) => String(b.id) === params.get("id")) || books[0];
  const descriptions = {
    Fiction: "An imaginative story of discovery and unexpected possibilities.",
    "Self Growth":
      "A thoughtful guide to building positive habits and finding balance.",
    Technology:
      "An approachable introduction to ideas and skills in the digital world.",
    Education:
      "Explore new concepts through clear explanations and everyday examples.",
  };
  $("details").innerHTML =
    `<div class="cover"><img src="images/${b.cover}.svg" alt="${b.title} cover"></div>
    <div class="panel"><p class="eyebrow">${b.category}</p><h1>${b.title}</h1><p>By ${b.author}</p>
    <p>★ 4.5 / 5 (sample rating)</p><h2>${money(b.price)}</h2><p>${descriptions[b.category]}</p>
    <label>Quantity<input id="quantity" type="number" min="1" max="99" value="1"></label>
    <button class="button" onclick="add(${b.id},Math.max(1,Math.min(99,Math.floor(Number($('quantity').value)||1))))">Add to cart</button>
    <a class="button" href="cart.html">View cart</a></div>`;
  showBooks(
    "related",
    books.filter((x) => x.id !== b.id && x.category === b.category),
  );
}
function update(id, value) {
  if (value <= 0) delete cart[id];
  else cart[id] = Math.min(99, Math.floor(value));
  saveCart();
  renderCart();
}
function renderCart() {
  const selected = books.filter((b) => cart[b.id] > 0);
  const subtotal = selected.reduce((sum, b) => sum + b.price * cart[b.id], 0);
  const delivery = subtotal > 0 && subtotal < 499 ? 40 : 0;
  $("items").innerHTML =
    selected
      .map(
        (b) => `<article class="cart-item">
    <img src="images/${b.cover}.svg" alt="${b.title} cover"><div><h3>${b.title}</h3><p>${money(b.price)} each</p>
    <label>Quantity<input type="number" min="1" max="99" value="${cart[b.id]}" onchange="update(${b.id},Number(this.value)||1)"></label></div>
    <strong>${money(b.price * cart[b.id])}</strong><button onclick="update(${b.id},0)">Remove</button></article>`,
      )
      .join("") || "<p>Your cart is empty.</p>";
  $("summary").innerHTML =
    `<p class="summary-row">Subtotal <strong>${money(subtotal)}</strong></p>
    <p class="summary-row">Delivery <strong>${money(delivery)}</strong></p><hr>
    <p class="summary-row">Total <strong>${money(subtotal + delivery)}</strong></p>`;
  $("checkout").disabled = !selected.length;
}
if ($("items")) {
  renderCart();
  $("checkout").onclick = () => {
    cart = {};
    saveCart();
    renderCart();
    $("order-message").textContent =
      "Demo order placed! No payment was collected.";
  };
}
if ($("contact-form"))
  $("contact-form").onsubmit = (event) => {
    event.preventDefault();
    $("form-message").textContent =
      "Demo enquiry validated successfully. No message was sent.";
    event.target.reset();
  };
$("count").textContent = Object.values(cart).reduce((a, b) => a + b, 0);
