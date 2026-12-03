// ======================================================
// Clik-Cart - CHECKOUT JAVASCRIPT
// ======================================================

const checkoutForm = document.getElementById("checkoutForm");

if (checkoutForm) {

    // GET CART AND AUTHENTICATION
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");
    const isLoggedIn = localStorage.getItem("isLoggedIn");

    // HTML ELEMENTS
    const checkoutProducts =
        document.getElementById("checkout-products");

    const checkoutItems =
        document.getElementById("checkout-items");

    const checkoutSubtotal =
        document.getElementById("checkout-subtotal");

    const checkoutTotal =
        document.getElementById("checkout-total");

    const placeOrderButton =
        document.getElementById("placeOrder");

    // Prevent HTML injection when showing product data
    function escapeHTML(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    // Format money in Indian rupees
    function formatPrice(amount) {
        return "₹" + Number(amount).toLocaleString("en-IN");
    }

    // Remove login information (cart is kept)
    function clearLogin() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("userEmail");
    }

    // CHECK LOGIN
    if (!user || !token || isLoggedIn !== "true") {
        alert("Please login first.");
        window.location.href = "login.html";
    }

    // CHECK EMPTY CART
    else if (cart.length === 0) {
        alert("Your cart is empty.");
        window.location.href = "products.html";
    }

    else {

        let isSubmitting = false;

        // DISPLAY CHECKOUT PRODUCTS
        function displayCheckoutProducts() {

            checkoutProducts.innerHTML = "";

            let totalItems = 0;
            let subtotal = 0;

            cart.forEach(product => {

                const productTotal =
                    Number(product.price) * Number(product.quantity);

                totalItems += Number(product.quantity);
                subtotal += productTotal;

                const productCard = document.createElement("div");
                productCard.className = "checkout-product";

                productCard.innerHTML = `
                    <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}">

                    <div class="checkout-product-info">
                        <h3>${escapeHTML(product.name)}</h3>
                        <p>Quantity: ${Number(product.quantity)}</p>
                        <p>Price: ${formatPrice(product.price)}</p>
                        <strong>${formatPrice(productTotal)}</strong>
                    </div>
                `;

                checkoutProducts.appendChild(productCard);
            });

            checkoutItems.textContent = totalItems;
            checkoutSubtotal.textContent = formatPrice(subtotal);
            checkoutTotal.textContent = formatPrice(subtotal);
        }

        // PLACE ORDER
        checkoutForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            // Ignore repeated clicks while an order is being placed
            if (isSubmitting) {
                return;
            }

            // GET CUSTOMER INFORMATION
            const fullName =
                document.getElementById("fullName").value.trim();

            const phone =
                document.getElementById("phone").value.trim();

            const address =
                document.getElementById("address").value.trim();

            const city =
                document.getElementById("city").value.trim();

            const state =
                document.getElementById("state").value.trim();

            const pincode =
                document.getElementById("pincode").value.trim();

            const paymentMethod =
                document.querySelector('input[name="payment"]:checked');

            // VALIDATION
            if (
                !fullName ||
                !phone ||
                !address ||
                !city ||
                !state ||
                !pincode
            ) {
                alert("Please fill in all delivery information.");
                return;
            }

            if (!/^\d{10}$/.test(phone)) {
                alert("Please enter a valid 10-digit phone number.");
                return;
            }

            if (!/^\d{6}$/.test(pincode)) {
                alert("Please enter a valid 6-digit pincode.");
                return;
            }

            if (!paymentMethod) {
                alert("Please select a payment method.");
                return;
            }

            // CHECK PRODUCT IDs
            if (cart.some(product =>
                !product.productId ||
                !Number.isInteger(Number(product.quantity)) ||
                Number(product.quantity) < 1
            )) {
                alert("Your cart contains invalid products. Please add the products again.");
                return;
            }

            // PREPARE ORDER DATA
            const orderData = {

                products: cart.map(product => ({
                    productId: product.productId,
                    quantity: Number(product.quantity)
                })),

                customer: {
                    name: fullName,
                    phone: phone,
                    address: address,
                    city: city,
                    state: state,
                    pincode: pincode
                },

                paymentMethod: paymentMethod.value
            };

            try {

                // DISABLE BUTTON
                isSubmitting = true;
                placeOrderButton.disabled = true;
                placeOrderButton.textContent = "Placing Order...";

                // SEND ORDER TO BACKEND
                const response = await fetch(
                    `${window.API_BASE_URL}/api/orders`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${token}`
                        },

                        body: JSON.stringify(orderData)
                    }
                );

                let data = {};
                try {
                    data = await response.json();
                } catch {
                    data = {};
                }

                // Token expired or invalid
                if (response.status === 401) {
                    clearLogin();
                    alert("Session expired. Please login again.");
                    window.location.href = "login.html";
                    return;
                }

                if (!response.ok) {
                    throw new Error(
                        data.message || `Unable to place order (error ${response.status}).`
                    );
                }

                // CLEAR CART ONLY AFTER SUCCESS
                localStorage.removeItem("cart");

                alert("Order placed successfully!");

                // Button stays disabled while the page redirects
                window.location.href = "orders.html";

            }

            catch (error) {

                console.error("Order placement error:", error);

                if (error instanceof TypeError) {
                    alert("Unable to connect to the server. If it was idle, wait a few seconds and try again.");
                } else {
                    alert(error.message || "Unable to place order. Please try again.");
                }

                // Allow the user to try again
                isSubmitting = false;
                placeOrderButton.disabled = false;
                placeOrderButton.textContent = "Place Order";

            }

        });

        // INITIAL LOAD
        displayCheckoutProducts();
    }
}