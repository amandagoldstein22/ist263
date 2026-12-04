/* Coastal Generation - Milestone 7
   Learn Something New: JavaScript.
   1. A mobile menu button that opens and closes the nav (keyboard friendly, aria-expanded).
   2. A working shopping cart saved in localStorage (add, change quantity, remove, totals,
      free shipping at $75). It is a mockup, so nothing is ever charged or sent anywhere. */

(function () {
  "use strict";

  var KEY = "cg-cart";
  var FREE_SHIPPING_AT = 75;
  var SHIPPING = 5;

  /* ---------- cart storage ---------- */
  function load() {
    try {
      var data = JSON.parse(localStorage.getItem(KEY));
      return data && typeof data === "object" ? data : {};
    } catch (e) {
      return {};
    }
  }

  function save(cart) {
    try {
      localStorage.setItem(KEY, JSON.stringify(cart));
    } catch (e) {
      /* private browsing: the cart just will not be remembered */
    }
  }

  function money(n) {
    return "$" + n.toFixed(2);
  }

  function totals(cart) {
    var count = 0;
    var subtotal = 0;
    Object.keys(cart).forEach(function (id) {
      count += cart[id].qty;
      subtotal += cart[id].qty * cart[id].price;
    });
    var shipping = count === 0 ? 0 : subtotal >= FREE_SHIPPING_AT ? 0 : SHIPPING;
    return { count: count, subtotal: subtotal, shipping: shipping, total: subtotal + shipping };
  }

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "class") node.className = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /* ---------- header count and toast ---------- */
  function updateCount() {
    var t = totals(load());
    document.querySelectorAll(".cart-count").forEach(function (n) {
      n.textContent = t.count;
    });
  }

  var toastTimer;
  function toast(message) {
    var box = document.getElementById("toast");
    if (!box) return;
    box.textContent = message;
    box.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      box.classList.remove("show");
    }, 2500);
  }

  /* ---------- mobile menu ---------- */
  function setupMenu() {
    var button = document.getElementById("menu-button");
    var nav = document.getElementById("main-nav");
    if (!button || !nav) return;
    button.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      button.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        button.setAttribute("aria-expanded", "false");
        button.focus();
      }
    });
  }

  /* ---------- add to cart buttons ---------- */
  function setupAddButtons() {
    document.querySelectorAll(".add-to-cart").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cart = load();
        var id = btn.getAttribute("data-id");
        if (cart[id]) {
          cart[id].qty = Math.min(cart[id].qty + 1, 10);
        } else {
          cart[id] = {
            name: btn.getAttribute("data-name"),
            price: parseFloat(btn.getAttribute("data-price")),
            img: btn.getAttribute("data-img"),
            alt: btn.getAttribute("data-alt"),
            qty: 1
          };
        }
        save(cart);
        updateCount();
        toast(btn.getAttribute("data-name") + " added to your cart");
      });
    });
  }

  /* ---------- cart page ---------- */
  function renderCart() {
    var root = document.getElementById("cart-root");
    if (!root) return;
    var cart = load();
    var ids = Object.keys(cart);
    root.textContent = "";

    if (ids.length === 0) {
      var empty = el("div", { class: "empty-cart" });
      empty.appendChild(el("h2", {}, "Your cart is empty"));
      empty.appendChild(el("p", {}, "Add a hat from the shop and it will show up here."));
      var shop = el("a", { class: "button", href: "shop.html" }, "Shop the hats");
      empty.appendChild(shop);
      root.appendChild(empty);
      return;
    }

    var table = el("table", { class: "cart-table" });
    table.appendChild(el("caption", {}, "Your cart"));
    var head = el("thead");
    var hr = el("tr");
    ["Item", "Quantity", "Price"].forEach(function (h) {
      var th = el("th", { scope: "col" }, h);
      if (h === "Price") th.className = "num";
      hr.appendChild(th);
    });
    head.appendChild(hr);
    table.appendChild(head);

    var body = el("tbody");
    ids.forEach(function (id) {
      var item = cart[id];
      var tr = el("tr");

      var tdItem = el("td");
      var wrap = el("div", { class: "cart-item" });
      var img = el("img", { src: item.img, alt: item.alt, width: "64", height: "64" });
      var info = el("div");
      info.appendChild(el("p", { class: "name" }, item.name));
      info.appendChild(el("p", { class: "unit" }, money(item.price) + " each"));
      var remove = el("button", { type: "button", class: "link-button" }, "Remove");
      remove.setAttribute("aria-label", "Remove " + item.name + " from cart");
      remove.addEventListener("click", function () {
        var c = load();
        delete c[id];
        save(c);
        updateCount();
        renderCart();
        var heading = document.getElementById("cart-heading");
        if (heading) heading.focus();
      });
      info.appendChild(remove);
      wrap.appendChild(img);
      wrap.appendChild(info);
      tdItem.appendChild(wrap);
      tr.appendChild(tdItem);

      var tdQty = el("td");
      var label = el("label", { class: "visually-hidden", for: "qty-" + id }, "Quantity for " + item.name);
      var qty = el("input", {
        type: "number",
        id: "qty-" + id,
        class: "qty-input",
        min: "1",
        max: "10",
        value: item.qty
      });
      qty.addEventListener("change", function () {
        var n = parseInt(qty.value, 10);
        if (isNaN(n) || n < 1) n = 1;
        if (n > 10) n = 10;
        var c = load();
        if (c[id]) c[id].qty = n;
        save(c);
        updateCount();
        renderCart();
        var again = document.getElementById("qty-" + id);
        if (again) again.focus();
      });
      tdQty.appendChild(label);
      tdQty.appendChild(qty);
      tr.appendChild(tdQty);

      tr.appendChild(el("td", { class: "num" }, money(item.qty * item.price)));
      body.appendChild(tr);
    });
    table.appendChild(body);

    var t = totals(cart);
    var foot = el("tfoot");
    [
      ["Subtotal", money(t.subtotal)],
      ["Standard shipping", t.shipping === 0 ? "Free" : money(t.shipping)],
      ["Total", money(t.total)]
    ].forEach(function (row) {
      var tr = el("tr");
      var th = el("th", { scope: "row", colspan: "2" }, row[0]);
      tr.appendChild(th);
      tr.appendChild(el("td", { class: "num" }, row[1]));
      foot.appendChild(tr);
    });
    table.appendChild(foot);
    root.appendChild(table);

    var note;
    if (t.subtotal >= FREE_SHIPPING_AT) {
      note = "You get free shipping on this order.";
    } else {
      note = "Add " + money(FREE_SHIPPING_AT - t.subtotal) + " more for free shipping.";
    }
    root.appendChild(el("p", { class: "cart-note" }, note));

    var actions = el("div", { class: "cart-actions" });
    actions.appendChild(el("a", { class: "button outline", href: "shop.html" }, "Keep shopping"));
    actions.appendChild(el("a", { class: "button", href: "checkout.html" }, "Go to checkout"));
    root.appendChild(actions);
  }

  /* ---------- checkout summary ---------- */
  function renderSummary() {
    var root = document.getElementById("summary-root");
    if (!root) return;
    var cart = load();
    var ids = Object.keys(cart);
    root.textContent = "";
    if (ids.length === 0) {
      root.appendChild(el("p", {}, "Your cart is empty. "));
      root.lastChild.appendChild(el("a", { href: "shop.html" }, "Pick a hat first."));
      return;
    }
    var list = el("ul");
    ids.forEach(function (id) {
      var li = el("li");
      li.appendChild(el("span", {}, cart[id].qty + " × " + cart[id].name));
      li.appendChild(el("span", {}, money(cart[id].qty * cart[id].price)));
      list.appendChild(li);
    });
    root.appendChild(list);
    var t = totals(cart);
    var ship = el("p", { class: "line" });
    ship.textContent = "Shipping: " + (t.shipping === 0 ? "Free" : money(t.shipping));
    root.appendChild(ship);
    var total = el("p", { class: "total" });
    total.appendChild(el("span", {}, "Total"));
    total.appendChild(el("span", {}, money(t.total)));
    root.appendChild(total);
  }

  /* clear the mock cart when the pretend order is placed */
  function setupCheckoutForm() {
    var form = document.getElementById("checkout-form");
    if (!form) return;
    form.addEventListener("submit", function () {
      save({});
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupMenu();
    setupAddButtons();
    updateCount();
    renderCart();
    renderSummary();
    setupCheckoutForm();
  });
})();
