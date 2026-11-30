// CLIK-CART - CART PAGE

const cartContainer = document.getElementById("cart-container");

if (cartContainer) {

    // GET CART FROM LOCAL STORAGE

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    const totalItems = document.getElementById("total-items");
    const totalAmount = document.getElementById("total-amount");
    const cartIconCount = document.querySelector(".cart-card-count");
    const searchBar = document.querySelector(".search-bar");
    const proceedButton = document.getElementById("proceed-to-buy");

    // DISPLAY CART
    function displayCart() {
        cartContainer.innerHTML = "";

        // EMPTY CART

        if (cart.length === 0) {

            cartContainer.innerHTML = `
                <div class="empty-cart">
                    <h2>Your cart is empty</h2>
                    <p>Add some products to your cart.</p>
                    <a href="products.html">Continue Shopping</a>
                </div>
            `;

            updateSummary();
            return;
        }


        // DISPLAY PRODUCTS

        cart.forEach((product, index) => {

            const card = document.createElement("div");

            card.className = "cart-card";

            card.innerHTML = `

                <!-- PRODUCT IMAGE -->

                <img
                    src="${product.image}"
                    alt="${product.name}"
                >

                <!-- PRODUCT INFORMATION -->

                <div class="cart-card-info">

                    <h3>${product.name}</h3>

                    <p>
                        ${product.description || "No description available."}
                    </p>

                    <!-- PRICE -->

                    <div class="price">
                        ₹${Number(product.price).toLocaleString("en-IN")}
                    </div>

                    <!-- QUANTITY -->

                    <h4 class="cart-count">
                        Quantity: ${product.quantity}
                    </h4>

                    <!-- QUANTITY AND REMOVE BUTTONS -->

                    <div class="cart-actions">

                        <div class="quantity-control">

                            <button
                                type="button"
                                class="quantity-btn decrease-quantity"
                                data-index="${index}"
                                aria-label="Decrease quantity"
                            >
                                −
                            </button>

                            <span class="quantity-value">
                                ${product.quantity}
                            </span>

                            <button
                                type="button"
                                class="quantity-btn increase-quantity"
                                data-index="${index}"
                                aria-label="Increase quantity"
                            >
                                +
                            </button>

                        </div>

                        <button
                            type="button"
                            class="remove-from-cart"
                            data-index="${index}"
                        >
                            Remove
                        </button>

                    </div>

                </div>
            `;

            cartContainer.appendChild(card);

        });

        addCartEvents();

        updateSummary();
    }

    // ADD / REMOVE CART EVENTS

    function addCartEvents() {


        // INCREASE QUANTITY (+)

        document.querySelectorAll(".increase-quantity").forEach(button => {

            button.addEventListener("click", function() {

                const index = Number(this.dataset.index);

                if (Number(cart[index].quantity) < 10) {

                    cart[index].quantity =
                        Number(cart[index].quantity) + 1;

                    saveCart();

                } else {

                    alert("Maximum quantity of 10 reached!");

                }

            });

        });


        // DECREASE QUANTITY (-)

        document.querySelectorAll(".decrease-quantity").forEach(button => {

            button.addEventListener("click", function() {

                const index = Number(this.dataset.index);

                if (Number(cart[index].quantity) > 1) {

                    cart[index].quantity =
                        Number(cart[index].quantity) - 1;

                } else {

                    // REMOVE PRODUCT IF QUANTITY IS 1

                    cart.splice(index, 1);

                }

                saveCart();

            });

        });


        // REMOVE PRODUCT

        document.querySelectorAll(".remove-from-cart").forEach(button => {

            button.addEventListener("click", function() {

                const index = Number(this.dataset.index);

                cart.splice(index, 1);

                saveCart();

            });

        });

    }

    // UPDATE CART SUMMARY

    function updateSummary() {

        let items = 0;
        let amount = 0;

        cart.forEach(product => {

            items += Number(product.quantity);

            amount +=
                Number(product.price) * Number(product.quantity);

        });


        // TOTAL ITEMS

        if (totalItems) {

            totalItems.textContent = items;

        }


        // TOTAL AMOUNT

        if (totalAmount) {

            totalAmount.textContent =
                "₹" + amount.toLocaleString("en-IN");

        }


        // CART ICON COUNT

        if (cartIconCount) {

            cartIconCount.textContent = items;

        }


        // DISABLE CHECKOUT WHEN CART IS EMPTY

        if (proceedButton) {

            proceedButton.style.pointerEvents =
                cart.length === 0 ? "none" : "auto";

            proceedButton.style.opacity =
                cart.length === 0 ? "0.5" : "1";

        }

    }

    // SAVE CART

    function saveCart() {

        localStorage.setItem(
            "cart",
            JSON.stringify(cart)
        );

        displayCart();

    }

    // CART SEARCH

    if (searchBar) {

        searchBar.addEventListener("input", function() {

            const searchText = this.value.toLowerCase();

            document.querySelectorAll(".cart-card").forEach(card => {

                const productName =
                    card.querySelector("h3").textContent.toLowerCase();

                const productDescription =
                    card.querySelector("p").textContent.toLowerCase();

                const matchesSearch =
                    productName.includes(searchText) ||
                    productDescription.includes(searchText);

                card.style.display =
                    matchesSearch ? "flex" : "none";

            });

        });

    }

    // PROCEED TO CHECKOUT

    if (proceedButton) {

        proceedButton.addEventListener("click", function(event) {

            if (cart.length === 0) {

                event.preventDefault();

                alert(
                    "Your cart is empty! Please add products before checkout."
                );

            }

        });

    }
    // INITIAL CART LOAD
    displayCart();
}