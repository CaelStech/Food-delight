(function () {
  "use strict";

  var CART_KEY = "foodDelightsCart";

  function getCart() {
    try {
      var savedCart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(savedCart) ? savedCart : [];
    } catch (error) {
      console.error("Unable to read the shopping cart.", error);
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  function showNotification(message) {
    var notification = document.querySelector(".cart-notification");
    if (!notification) {
      notification = document.createElement("div");
      notification.className = "cart-notification";
      notification.setAttribute("role", "status");
      notification.setAttribute("aria-live", "polite");
      document.body.appendChild(notification);
    }

    notification.textContent = message;
    notification.classList.add("is-visible");
    window.clearTimeout(notification.hideTimer);
    notification.hideTimer = window.setTimeout(function () {
      notification.classList.remove("is-visible");
    }, 1800);
  }

  function updateCartLinks() {
    var itemCount = getCart().reduce(function (total, item) {
      return total + item.quantity;
    }, 0);

    document.querySelectorAll('a[href="shopping_cart.html"]').forEach(function (link) {
      if (link.textContent.trim().startsWith("Cart")) {
        link.textContent = itemCount ? "Cart (" + itemCount + ")" : "Cart";
      }
    });
  }

  function getProductFromCard(card) {
    var title = card.querySelector("h3");
    var price = card.querySelector(".price");
    var emoji = card.querySelector(".emoji");
    var image = card.querySelector("img");

    return {
      id: title.textContent.trim().toLowerCase().replace(/\s+/g, "-"),
      name: title.textContent.trim(),
      price: Number(price.textContent.replace(/[^0-9.]/g, "")),
      icon: emoji ? emoji.textContent.trim() : "🍰",
      image: image ? image.getAttribute("src") : ""
    };
  }

  function addProduct(product) {
    var cart = getCart();
    var existing = cart.find(function (item) {
      return item.id === product.id;
    });

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }

    saveCart(cart);
    updateCartLinks();
  }

  function setupProductButtons() {
    document.querySelectorAll(".card").forEach(function (card) {
      var button = card.querySelector(".add-to-cart");
      if (!button || !card.querySelector("h3") || !card.querySelector(".price")) {
        return;
      }

      button.addEventListener("click", function (event) {
        event.preventDefault();
        var product = getProductFromCard(card);
        addProduct(product);
        button.textContent = "Added!";
        showNotification(product.name + " added to your cart.");
        window.setTimeout(function () {
          button.textContent = "Add to Cart";
        }, 900);
      });
    });
  }

  function renderCart() {
    var tableBody = document.querySelector("table tbody");
    var totalElement = document.querySelector(".total");
    if (!tableBody || !totalElement) {
      return;
    }

    var cart = getCart();
    tableBody.innerHTML = "";

    if (!cart.length) {
      var emptyRow = document.createElement("tr");
      emptyRow.innerHTML = '<td colspan="5">Your cart is empty. Choose a dessert to get started.</td>';
      tableBody.appendChild(emptyRow);
      totalElement.textContent = "Total: $0.00";
      return;
    }

    var total = 0;
    cart.forEach(function (item) {
      var subtotal = item.price * item.quantity;
      total += subtotal;
      var row = document.createElement("tr");
      var nameCell = document.createElement("td");
      nameCell.textContent = item.icon + " " + item.name;
      var priceCell = document.createElement("td");
      priceCell.textContent = "$" + item.price.toFixed(2);
      var quantityCell = document.createElement("td");
      quantityCell.innerHTML =
        '<button class="quantity-button" data-action="decrease" data-id="' + item.id + '" aria-label="Decrease ' + item.name + ' quantity">−</button> ' +
        item.quantity +
        ' <button class="quantity-button" data-action="increase" data-id="' + item.id + '" aria-label="Increase ' + item.name + ' quantity">+</button>';
      var subtotalCell = document.createElement("td");
      subtotalCell.textContent = "$" + subtotal.toFixed(2);
      var actionCell = document.createElement("td");
      actionCell.innerHTML = '<button class="remove-button" data-id="' + item.id + '">Remove</button>';
      row.appendChild(nameCell);
      row.appendChild(priceCell);
      row.appendChild(quantityCell);
      row.appendChild(subtotalCell);
      row.appendChild(actionCell);
      tableBody.appendChild(row);
    });

    totalElement.textContent = "Total: $" + total.toFixed(2);
  }

  function setupCartControls() {
    var tableBody = document.querySelector("table tbody");
    if (!tableBody) {
      return;
    }

    tableBody.addEventListener("click", function (event) {
      var button = event.target.closest("button[data-id]");
      if (!button) {
        return;
      }

      var cart = getCart();
      var item = cart.find(function (entry) {
        return entry.id === button.dataset.id;
      });
      if (!item) {
        return;
      }

      if (button.classList.contains("remove-button")) {
        cart = cart.filter(function (entry) {
          return entry.id !== item.id;
        });
      } else if (button.dataset.action === "increase") {
        item.quantity += 1;
      } else if (button.dataset.action === "decrease") {
        item.quantity -= 1;
        if (item.quantity < 1) {
          cart = cart.filter(function (entry) {
            return entry.id !== item.id;
          });
        }
      }

      saveCart(cart);
      renderCart();
      updateCartLinks();
    });
  }

  function setupContactForm() {
    var form = document.querySelector("form");
    if (!form || !form.querySelector("#name")) {
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = form.querySelector("#name").value.trim();
      var email = form.querySelector("#email").value.trim();
      var message = form.querySelector("#message").value.trim();

      if (!name || !email || !message) {
        window.alert("Please complete your name, email, and message.");
        return;
      }

      window.alert("Thank you, " + name + "! Your message has been sent.");
      form.reset();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    updateCartLinks();
    setupProductButtons();
    renderCart();
    setupCartControls();
    setupContactForm();
  });
}());
