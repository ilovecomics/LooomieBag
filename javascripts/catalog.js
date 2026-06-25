const cartStorageKey = "loomie-cart";
const liveMessage = document.querySelector(".cart-live-message");
const products = {
  Stone: {
    name: "Stone",
    price: 3490,
    image: "images/StoneBag.jpg"
  },
  Soft: {
    name: "Soft",
    price: 3490,
    image: "images/SoftBag.jpg"
  },
  Shell: {
    name: "Shell",
    price: 3490,
    image: "images/ShellBag.jpg"
  },
  Air: {
    name: "Air",
    price: 3490,
    image: "images/AirBagmaxsize.jpg"
  },
  Field: {
    name: "Field",
    price: 3490,
    image: "images/FieldBag3.jpg"
  }
};

const formatPrice = (value) => `${new Intl.NumberFormat("ru-RU").format(value)} ₽`;

const getProduct = (name) => {
  return products[name] || {
    name,
    price: 3490,
    image: "images/ShellBag.jpg"
  };
};

const readCart = () => {
  try {
    const storedItems = JSON.parse(localStorage.getItem(cartStorageKey)) || [];
    const mergedItems = new Map();

    storedItems.forEach((item) => {
      const productName = item.name || item.product;

      if (!productName) return;

      const product = getProduct(productName);
      const quantity = Math.max(1, Number(item.quantity) || 1);
      const existingItem = mergedItems.get(product.name);

      mergedItems.set(product.name, {
        ...product,
        quantity: (existingItem?.quantity || 0) + quantity
      });
    });

    return Array.from(mergedItems.values());
  } catch {
    return [];
  }
};

const writeCart = (items) => {
  const preparedItems = items
    .filter((item) => item.quantity > 0)
    .map((item) => {
      const product = getProduct(item.name);

      return {
        ...product,
        quantity: item.quantity
      };
    });

  localStorage.setItem(cartStorageKey, JSON.stringify(preparedItems));
};

const getCartCount = () => {
  return readCart().reduce((sum, item) => sum + item.quantity, 0);
};

const updateCartBadges = () => {
  const count = getCartCount();
  const cartLinks = document.querySelectorAll('a[href="cart.html"], .cart-header-link');

  cartLinks.forEach((link) => {
    if (!link.querySelector("svg")) return;

    let badge = link.querySelector(".cart-count-badge");

    if (!badge) {
      badge = document.createElement("span");
      badge.className = "cart-count-badge";
      link.append(badge);
    }

    badge.textContent = count;
    badge.hidden = count === 0;
  });
};

const addProductToCart = (productName) => {
  const product = getProduct(productName);
  const cart = readCart();
  const existingItem = cart.find((item) => item.name === product.name);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }

  writeCart(cart);
  updateCartBadges();

  return product.name;
};

document.querySelectorAll(".buy-point, .product-buy-button").forEach((button) => {
  button.addEventListener("click", () => {
    const product = addProductToCart(button.dataset.product);
    const originalText = button.dataset.defaultText || button.textContent;

    button.dataset.defaultText = originalText;
    button.classList.add("is-added");

    if (button.classList.contains("product-buy-button")) {
      button.textContent = "В КОРЗИНЕ";
    }

    if (liveMessage) {
      liveMessage.textContent = `${product} добавлена в корзину`;
    }

    window.setTimeout(() => {
      button.classList.remove("is-added");

      if (button.classList.contains("product-buy-button")) {
        button.textContent = originalText;
      }
    }, 350);
  });
});

const productMainImage = document.querySelector(".product-main-image");
const productThumbs = document.querySelectorAll(".product-thumb");

productThumbs.forEach((thumb) => {
  thumb.addEventListener("click", () => {
    if (!productMainImage) return;

    productThumbs.forEach((item) => {
      const image = item.querySelector("img");
      const defaultThumb = item.dataset.thumbDefault;

      item.classList.remove("is-active");

      if (image && defaultThumb) {
        image.src = defaultThumb;
      }
    });

    const activeImage = thumb.querySelector("img");
    const activeThumb = thumb.dataset.thumbActive || thumb.dataset.thumbDefault;

    productMainImage.src = thumb.dataset.gallerySrc;
    productMainImage.alt = thumb.dataset.galleryAlt || activeImage?.alt || "";
    thumb.classList.add("is-active");

    if (activeImage && activeThumb) {
      activeImage.src = activeThumb;
    }
  });
});

const cartItemsContainer = document.querySelector("[data-cart-items]");
const cartEmpty = document.querySelector("[data-cart-empty]");
const cartTotal = document.querySelector("[data-cart-total]");
const checkoutForm = document.querySelector("[data-checkout-form]");
const checkoutSubmit = document.querySelector(".checkout-submit");
const checkoutMessage = document.querySelector("[data-checkout-message]");

const renderCart = () => {
  if (!cartItemsContainer) return;

  const cart = readCart();
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  cartItemsContainer.innerHTML = cart
    .map((item) => {
      const itemTotal = item.price * item.quantity;

      return `
        <article class="cart-item">
          <img class="cart-item-image" src="${item.image}" alt="${item.name}" />

          <div class="cart-item-info">
            <h2>${item.name}</h2>
            <p>${formatPrice(item.price)}</p>
          </div>

          <div class="cart-quantity" aria-label="Количество ${item.name}">
            <button type="button" data-cart-action="decrease" data-cart-item="${item.name}" aria-label="Уменьшить количество ${item.name}">-</button>
            <span>${item.quantity}</span>
            <button type="button" data-cart-action="increase" data-cart-item="${item.name}" aria-label="Увеличить количество ${item.name}">+</button>
          </div>

          <p class="cart-item-total">${formatPrice(itemTotal)}</p>

          <button class="cart-remove" type="button" data-cart-action="remove" data-cart-item="${item.name}">Удалить</button>
        </article>
      `;
    })
    .join("");

  if (cartEmpty) {
    cartEmpty.hidden = cart.length > 0;
  }

  if (cartItemsContainer) {
    cartItemsContainer.hidden = cart.length === 0;
  }

  if (cartTotal) {
    cartTotal.textContent = formatPrice(total);
  }

  if (checkoutSubmit) {
    checkoutSubmit.disabled = cart.length === 0;
  }

  updateCartBadges();
};

if (cartItemsContainer) {
  cartItemsContainer.addEventListener("click", (event) => {
    const button = event.target.closest("[data-cart-action]");

    if (!button) return;

    const cart = readCart();
    const item = cart.find((cartItem) => cartItem.name === button.dataset.cartItem);

    if (!item) return;

    if (button.dataset.cartAction === "increase") {
      item.quantity += 1;
    }

    if (button.dataset.cartAction === "decrease") {
      item.quantity -= 1;
    }

    if (button.dataset.cartAction === "remove") {
      item.quantity = 0;
    }

    writeCart(cart);
    renderCart();
  });

  renderCart();
}

if (checkoutForm) {
  checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (readCart().length === 0) {
      if (checkoutMessage) {
        checkoutMessage.textContent = "Добавьте товар в корзину перед оплатой";
      }

      return;
    }

    localStorage.removeItem(cartStorageKey);
    checkoutForm.reset();
    renderCart();

    if (checkoutMessage) {
      checkoutMessage.textContent = "Заказ оформлен. Спасибо!";
    }
  });
}

updateCartBadges();
