
import { products } from "./data.js";

import {
  getRoute,
  onRouteChange
} from "./router.js";

import {
  productCard,
  renderCatalog,
  productById,
  money
} from "./products.js";

const app = document.querySelector("#app");

const cartKey = "shopnexa-cart";

let cart = [];

try {
  cart = JSON.parse(localStorage.getItem(cartKey) || "[]");

  if (!Array.isArray(cart)) {
    cart = [];
  }
} catch {
  cart = [];
}

function saveCart() {
  localStorage.setItem(cartKey, JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = cart.reduce(
    (sum, item) => sum + item.qty,
    0
  );

  document.querySelector("#cart-count").textContent = count;
}

function addToCart(id) {
  const item = cart.find(product => product.id === id);

  if (item) {
    item.qty++;
  } else {
    cart.push({ id, qty: 1 });
  }

  saveCart();

  const button = document.querySelector(`[data-add="${id}"]`);

  if (button) {
    button.textContent = "Added ✓";

    setTimeout(() => {
      button.textContent = "Add to cart";
    }, 900);
  }
}

function homePage() {
  const featured = products.slice(0, 4);

  return `
    <div class="container">

      <section class="hero">
        <div>
          <span class="eyebrow">The everyday edit</span>

          <h1>
            Find your next<br>
            favourite thing.
          </h1>

          <p>
            Thoughtful picks for your home, style
            and everyday tech — all in one place.
          </p>

          <a class="btn btn-light" href="#/products">
            Explore products →
          </a>
        </div>

        <div class="hero-art" aria-hidden="true">
          🛍️
        </div>
      </section>

      <div class="section-head">
        <div>
          <span class="eyebrow" style="color:#4f46e5">
            Handpicked for you
          </span>

          <h2>Popular products</h2>
        </div>

        <a class="muted" href="#/products">
          View all →
        </a>
      </div>

      <section class="product-grid">
        ${featured.map(productCard).join("")}
      </section>

      <section class="content-panel">
        <h2>Shopping made simple</h2>

        <p class="muted">
          Explore useful products, find what you need
          with search and filters, and keep selected
          items in your cart.
        </p>
      </section>

    </div>
  `;
}

function catalogPage() {
  return `
    <div class="container">

      <h1 class="page-title">Explore products</h1>

      <p class="muted">
        Find something you'll love.
      </p>

      <div class="toolbar">

        <input
          id="search"
          class="search"
          type="search"
          placeholder="Search products..."
          aria-label="Search products"
        >

        <select id="sort" class="select" aria-label="Sort products">
          <option value="featured">Featured</option>
          <option value="low">Price: Low to high</option>
          <option value="high">Price: High to low</option>
          <option value="rating">Top rated</option>
        </select>

      </div>

      <div class="category-row" id="categories">

        ${["All", "Home", "Fashion", "Electronics"]
          .map(category => `
            <button
              class="category-chip ${category === "All" ? "selected" : ""}"
              data-category="${category}"
            >
              ${category}
            </button>
          `).join("")}

      </div>

      <p class="muted" id="result-count" style="margin:22px 0 12px"></p>

      <section class="product-grid" id="catalog-grid"></section>

    </div>
  `;
}

function renderCatalogResults() {
  const search =
    document.querySelector("#search")?.value || "";

  const category =
    document.querySelector(".category-chip.selected")
      ?.dataset.category || "All";

  const sort =
    document.querySelector("#sort")?.value || "featured";

  const list = renderCatalog({ search, category, sort });

  document.querySelector("#catalog-grid").innerHTML =
    list.length
      ? list.map(productCard).join("")
      : `<div class="empty" style="grid-column:1/-1">
           No products found. Try another search.
         </div>`;

  document.querySelector("#result-count").textContent =
    `${list.length} product(s) found`;
}

function detailPage(id) {
  const product = productById(id);

  if (!product) {
    return `
      <div class="container not-found">
        <h1>Product not found</h1>
        <a class="btn" href="#/products">Back to products</a>
      </div>
    `;
  }

  return `
    <div class="container">

      <article class="product-detail">

        <img src="${product.image}" alt="${product.name}">

        <div>
          <span class="product-category">
            ${product.category}
          </span>

          <h1>${product.name}</h1>

          <p class="muted">
            ★ ${product.rating} · Demo rating
          </p>

          <p>${product.description}</p>

          <p class="detail-price">
            ${money(product.price)}
          </p>

          <button class="btn" data-add="${product.id}">
            Add to cart
          </button>

          <a class="btn btn-outline" href="#/products">
            Continue shopping
          </a>
        </div>

      </article>

    </div>
  `;
}

function cartPage() {
  const rows = cart
    .map(item => ({
      ...item,
      product: productById(item.id)
    }))
    .filter(item => item.product);

  if (!rows.length) {
    return `
      <div class="container">
        <div class="empty" style="margin:45px 0">
          <h2>Your cart is empty</h2>

          <p class="muted">
            Browse the catalog and add something you like.
          </p>

          <a class="btn" href="#/products">
            Browse products
          </a>
        </div>
      </div>
    `;
  }

  const total = rows.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );

  return `
    <div class="container">

      <h1 class="page-title">Your shopping cart</h1>

      <section class="cart-panel">

        ${rows.map(item => `
          <div class="cart-row">

            <img
              src="${item.product.image}"
              alt="${item.product.name}"
            >

            <div>
              <strong>${item.product.name}</strong>

              <div class="muted">
                ${money(item.product.price)} each
              </div>
            </div>

            <div class="qty">

              <button
                data-qty="${item.id}"
                data-change="-1"
                aria-label="Decrease quantity"
              >−</button>

              <strong>${item.qty}</strong>

              <button
                data-qty="${item.id}"
                data-change="1"
                aria-label="Increase quantity"
              >+</button>

            </div>

            <button class="remove" data-remove="${item.id}">
              Remove
            </button>

          </div>
        `).join("")}

        <div class="cart-summary">
          <span>Total</span>
          <span>${money(total)}</span>
        </div>

        <div class="notice">
          Demo checkout only. No payment details are collected.
        </div>

        <button class="btn" id="checkout">
          Proceed to checkout
        </button>

        <a class="btn btn-outline" href="#/products">
          Continue shopping
        </a>

      </section>
    </div>
  `;
}

function aboutPage() {
  return `
    <div class="container">

      <section class="content-panel">

        <span class="product-category">
          About ShopNexa
        </span>

        <h1>Everyday shopping, made easy.</h1>

        <p>
          ShopNexa is a sample e-commerce product
          catalog created as a Web Development
          Capstone Project.
        </p>

        <h2>Technologies Used</h2>

        <p>
          HTML5 · CSS3 · JavaScript ES Modules ·
          LocalStorage · Responsive Design
        </p>

        <p class="muted">
          Products, prices and ratings are sample data.
          This website does not process real payments.
        </p>

        <a class="btn" href="#/products">
          Explore catalog
        </a>

      </section>
    </div>
  `;
}

function render() {
  const route = getRoute();

  if (route.page === "home") {
    app.innerHTML = homePage();
  } else if (route.page === "products") {
    app.innerHTML = catalogPage();
  } else if (route.page === "product") {
    app.innerHTML = detailPage(route.id);
  } else if (route.page === "cart") {
    app.innerHTML = cartPage();
  } else if (route.page === "about") {
    app.innerHTML = aboutPage();
  } else {
    app.innerHTML = `
      <div class="container not-found">
        <h1>Page not found</h1>
        <a class="btn" href="#/">Go home</a>
      </div>
    `;
  }

  if (route.page === "products") {
    renderCatalogResults();
  }

  app.focus({ preventScroll: true });
}

// Event delegation: one listener handles dynamically rendered buttons.
document.addEventListener("click", event => {

  const add = event.target.closest("[data-add]");

  if (add) {
    addToCart(Number(add.dataset.add));
    return;
  }

  const category = event.target.closest("[data-category]");

  if (category) {
    document.querySelectorAll(".category-chip")
      .forEach(button => button.classList.remove("selected"));

    category.classList.add("selected");
    renderCatalogResults();
  }

  const qty = event.target.closest("[data-qty]");

  if (qty) {
    const item = cart.find(
      product => product.id === Number(qty.dataset.qty)
    );

    if (item) {
      item.qty += Number(qty.dataset.change);

      if (item.qty <= 0) {
        cart = cart.filter(product => product.id !== item.id);
      }

      saveCart();
      render();
    }
  }

  const remove = event.target.closest("[data-remove]");

  if (remove) {
    cart = cart.filter(
      product => product.id !== Number(remove.dataset.remove)
    );

    saveCart();
    render();
  }

  if (event.target.id === "checkout") {
    alert(
      "Thanks! This is a demo checkout. No real order or payment was created."
    );
  }
});

document.addEventListener("input", event => {
  if (event.target.id === "search") {
    renderCatalogResults();
  }
});

document.addEventListener("change", event => {
  if (event.target.id === "sort") {
    renderCatalogResults();
  }
});

onRouteChange(render);

document.querySelector("#year").textContent =
  new Date().getFullYear();

updateCartCount();
render();
