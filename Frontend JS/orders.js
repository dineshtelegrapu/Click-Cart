// MY ORDERS PAGE

const ordersContainer = document.getElementById("orders-container");

if (ordersContainer) {

    const noOrders = document.getElementById("no-orders");

    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");
    const isLoggedIn = localStorage.getItem("isLoggedIn");

    // Prevent HTML injection when showing order data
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

    // Show / hide the "no orders" message safely
    function showNoOrders(show) {
        if (noOrders) {
            noOrders.style.display = show ? "block" : "none";
        }
    }

    // Check login
    if (!user || isLoggedIn !== "true" || !token) {

        alert("Please login first.");
        window.location.href = "login.html";

    } else {

        const fetchOrders = async () => {

            try {

                const response = await fetch(
                    `${window.API_BASE_URL}/api/orders`,
                    {
                        method: "GET",
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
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
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    localStorage.removeItem("isLoggedIn");
                    localStorage.removeItem("userEmail");

                    alert("Session expired. Please login again.");
                    window.location.href = "login.html";
                    return;
                }

                if (!response.ok) {
                    throw new Error(
                        data.message || `Unable to fetch orders (error ${response.status})`
                    );
                }

                const orders = data.orders;

                ordersContainer.innerHTML = "";

                // No orders
                if (!orders || orders.length === 0) {
                    showNoOrders(true);
                    return;
                }

                showNoOrders(false);

                // Display orders
                orders.forEach(order => {

                    const orderCard = document.createElement("div");

                    orderCard.className = "order-card";

                    let productsHTML = "";

                    (order.products || []).forEach(product => {

                        productsHTML += `
                            <div class="order-product">
                                <img
                                    src="${escapeHTML(product.image)}"
                                    alt="${escapeHTML(product.name)}"
                                >

                                <div class="order-product-info">

                                    <h3>${escapeHTML(product.name)}</h3>

                                    <p>
                                        Quantity: ${Number(product.quantity)}
                                    </p>

                                    <p>
                                        Price: ${formatPrice(product.price)}
                                    </p>

                                </div>
                            </div>
                        `;

                    });

                    const orderDate = new Date(
                        order.createdAt
                    ).toLocaleString("en-IN");

                    orderCard.innerHTML = `

                        <div class="order-header">

                            <h3>
                                Order #${escapeHTML(order._id)}
                            </h3>

                            <span class="order-status">
                                ${escapeHTML(order.status)}
                            </span>

                        </div>

                        <p>
                            Date: ${orderDate}
                        </p>

                        ${productsHTML}

                        <div class="order-footer">

                            <span class="order-total">
                                Total: ${formatPrice(order.total)}
                            </span>

                        </div>

                    `;

                    ordersContainer.appendChild(orderCard);

                });

            } catch (error) {

                console.error("Fetch orders error:", error);

                showNoOrders(false);

                ordersContainer.innerHTML = `
                    <p>Unable to load orders.
                    If the server was idle, wait a few seconds and refresh the page.</p>
                `;

            }

        };

        fetchOrders();

    }

}