const productsContainer =
    document.getElementById("productsContainer");

// Get PAYPAL_CLIENT_ID definition
const paypalConfig = document.getElementById("paypal-config").dataset;

// GET Flask server IP
const API_BASE_URL = paypalConfig.apiBaseUrl;

const language =
    window.location.pathname.startsWith("/en/")
        ? "en"
        : "es";

const purchasePageUrl =
    language === "en"
        ? "/en/retro-fred/documentation/book/"
        : "/es/retro-fred/documentation/book/";

const countrySelect =
    document.getElementById("country");

const zoneSelect =
    document.getElementById("zone");

const summary =
    document.getElementById("summary");

const zoneGroup =
    document.getElementById("zone-group");

const paypalButtonContainer =
    document.getElementById("paypal-button-container");

const soldOutMessage =
    document.getElementById("sold-out-message");

const translations = {

    es: {

        loadingProducts: "Cargando productos...",
        loadingCountries: "Cargando países...",
        loadingZones: "Cargando zonas...",

        productsError: "Error cargando los productos.",
        countriesError: "Error cargando países",
        zonesError: "Error cargando zonas",

        orderSummary: "Resumen del pedido",
        shipping: "Gastos de envío y manipulación",
        taxableAmount: "Base imponible",
        vat: "IVA",
        total: "Total",
        vatIncluded:
            "Los importes del libro y del envío incluyen IVA.",
        orderCompleted: "Pedido realizado correctamente",
        thankMessage: "Gracias por su compra.",
        finalMessage: "En unos minutos recibirá un correo electrónico con la confirmación del pedido.",
        backToPurchase: "Volver a la página del libro",
        orderNotCompleted: "Su pedido no pudo completarse.",
        soldOut: "AGOTADO",
        soldOutMessage: "Esta edición está temporalmente agotada.",
        soldOutDuringPurchase: "Lo sentimos. Esta edición se ha agotado durante la tramitación de su pedido. No se ha realizado ningún cargo.",
        paymentError: "No se ha podido tramitar el pedido.",
        quoteChanged: "Las condiciones de su pedido han cambiado o ya no son válidas. Por favor, vuelva a iniciar la compra para consultar los precios actualizados.",
        restartPurchase: "Reiniciar compra",
        shippingCountryMismatch: "El país de entrega indicado en PayPal no coincide con el seleccionado al iniciar la compra. No se ha realizado ningún cargo. Por favor, reinicie la compra y compruebe el destino de entrega.",

        shippingZoneMismatch: "La dirección de entrega indicada en PayPal no corresponde a la zona de envío seleccionada al iniciar la compra. No se ha realizado ningún cargo. Por favor, reinicie la compra y compruebe el destino de entrega.",

        shippingAddressInvalid: "No se ha podido verificar el destino de entrega indicado en PayPal. No se ha realizado ningún cargo. Por favor, reinicie la compra y compruebe el destino de entrega.",        
        paymentUncertain: "No se ha podido confirmar el resultado del pago. Por favor, contacte con nosotros antes de realizar otro pedido."
    },

    en: {

        loadingProducts: "Loading products...",
        loadingCountries: "Loading countries...",
        loadingZones: "Loading shipping zones...",

        productsError: "Error loading products.",
        countriesError: "Error loading countries.",
        zonesError: "Error loading shipping zones.",

        orderSummary: "Order summary",
        shipping: "Shipping and handling",
        taxableAmount: "Taxable amount",
        vat: "VAT",
        total: "Total",
        vatIncluded:
            "Book and shipping prices include VAT.",
        orderCompleted: "Order completed successfully.",
        thankMessage: "Thank you for your purchase.",
        finalMessage: "You will receive an email shortly with your order confirmation.",
        backToPurchase: "Return to the book page",
        orderNotCompleted: "Your order could not be completed.",
        soldOut: "SOLD OUT",
        soldOutMessage: "This edition is temporarily sold out.",
        soldOutDuringPurchase: "We are sorry. This edition sold out while your order was being processed. You have not been charged.",
        paymentError: "Your order could not be processed.",
        quoteChanged: "Your order conditions have changed or are no longer valid. Please restart your purchase to review the updated prices.",
        restartPurchase: "Restart purchase",
        shippingCountryMismatch: "The delivery country specified in PayPal does not match the country selected when starting your purchase. You have not been charged. Please restart your purchase and check the delivery destination.",

        shippingZoneMismatch: "The delivery address specified in PayPal does not match the shipping zone selected when starting your purchase. You have not been charged. Please restart your purchase and check the delivery destination.",

        shippingAddressInvalid: "The delivery destination specified in PayPal could not be verified. You have not been charged. Please restart your purchase and check the delivery destination.",        
        paymentUncertain: "The payment result could not be confirmed. Please contact us before placing another order."
    }

};

function t(key) {

    return (
        translations[language]?.[key]
        ?? translations.es[key]
        ?? key
    );

}

let shippingRate = null;
let products = [];
let countries = [];
let zones = [];

let paymentProductCode = null;
let paymentErrorHandled = false;
let paymentCaptureStarted = false;
let paymentBlocked = false;
let paymentBlockReason = null;

function getSelectedProductCode() {

    return document.querySelector(
        "input[name='product']:checked"
    ).value;

}

document.addEventListener("DOMContentLoaded", async () => {

    // Check backend availability before loading products and countries
    // try {
    //     await fetch(`${API_BASE_URL}/`, {
    //         method: "GET",
    //         cache: "no-store"
    //     });
    // } catch (error) {
    //     console.warn("Backend request failed:", error);
    // }

    await loadProducts();

    await loadCountries();

});

async function loadProducts() {

    productsContainer.innerHTML = t("loadingProducts");

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/products?lang=${language}`
        );

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        products = await response.json();

        productsContainer.innerHTML = "";

        products.forEach((product, index) => {

            productsContainer.innerHTML += `
                <label style="display:block; margin-bottom:15px; cursor:pointer;">

                    <input
                        type="radio"
                        name="product"
                        value="${product.code}"
                        ${index === 0 ? "checked" : ""}>

                    <strong>${product.title}</strong>

                    <span
                        class="product-stock-label"
                        data-product-code="${product.code}"
                        style="color:#c62828; font-weight:bold; margin-left:8px;"
                        ${product.available === false ? "" : "hidden"}>
                        ${t("soldOut")}
                    </span>

                    <br>

                    ${Number(product.price).toFixed(2)} ${product.currency}

                </label>
            `;

        });

        document
            .querySelectorAll("input[name='product']")
            .forEach(radio => {

                radio.addEventListener("change", updateSummary);

            });


    }
    catch (error) {

        console.error(error);

        productsContainer.innerHTML =
            t("productsError");

    }

}

async function loadCountries() {

    countrySelect.innerHTML =
        `<option>${t("loadingCountries")}</option>`;

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/countries?lang=${language}`
        );

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        countries = await response.json();

        countrySelect.innerHTML = "";

        countries.forEach(country => {

            const selected =
                country.code === "ES"
                    ? "selected"
                    : "";

            countrySelect.innerHTML += `
                <option
                    value="${country.code}"
                    ${selected}>
                    ${country.name}
                </option>
            `;

        });

    }
    catch (error) {

        console.error(error);

        countrySelect.innerHTML =
            `<option>${t("countriesError")}</option>`;

    }

    await loadZones(countrySelect.value);

    await updateSummary();
}

async function loadZones(country) {

    zoneSelect.innerHTML =
        `<option>${t("loadingZones")}</option>`;

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/zones?country=${country}&lang=${language}`
        );

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        zones = await response.json();

        zoneSelect.innerHTML = "";

        if (zones.length === 1) {

            zoneSelect.innerHTML = `
                <option value="${zones[0].code}" selected>
                    ${zones[0].name}
                </option>
            `;

            zoneSelect.disabled = true;
            zoneGroup.style.display = "";

            return;
        }

        zoneGroup.style.display = "";

        zoneSelect.disabled = false;

        zones.forEach(zone => {

            const selected =
                zone.code === "SPAIN_PENINSULA_STANDARD"
                    ? "selected"
                    : "";

            zoneSelect.innerHTML += `
                <option
                    value="${zone.code}"
                    ${selected}>
                    ${zone.name}
                </option>
            `;

        });

    }
    catch (error) {

        console.error(error);

        zoneSelect.innerHTML =
            `<option>${t("zonesError")}</option>`;

    }

}

countrySelect.addEventListener("change", async () => {

    await loadZones(countrySelect.value);

    await updateSummary();

});

zoneSelect.addEventListener("change", () => {

    updateSummary();

});

function updateProductAvailability(productCode, available) {

    const product = products.find(
        p => p.code === productCode
    );

    if (!product) {
        return;
    }

    product.available = available;

    document
        .querySelectorAll(".product-stock-label")
        .forEach(label => {

            if (label.dataset.productCode === productCode) {

                label.hidden = available !== false;

            }

        });

    const selectedProduct = document.querySelector(
        "input[name='product']:checked"
    );

    if (
        selectedProduct?.value === productCode &&
        !paymentBlocked
    ) {    
        paypalButtonContainer.hidden =
            available !== true;

        soldOutMessage.hidden =
            available !== false;

        soldOutMessage.textContent =
            t("soldOutMessage");

    }

}

async function updateSummary() {

    if (paymentBlocked) {
        return;
    }

    paypalButtonContainer.hidden = true;
    soldOutMessage.hidden = true;

    const selectedProduct =
        document.querySelector(
            "input[name='product']:checked"
        );

    if (
        !selectedProduct ||
        !countrySelect.value ||
        !zoneSelect.value
    ) {
        summary.innerHTML = "";
        return;
    }

    const productCode =
        selectedProduct.value;

    const product =
        products.find(
            p => p.code === productCode
        );

    const country =
        countries.find(
            c => c.code === countrySelect.value
        );

    const zone =
        zones.find(
            z => z.code === zoneSelect.value
        );

    const response = await fetch(
        `${API_BASE_URL}/api/orders/quote`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                product_code: product.code,

                country: country.code,

                zone: zone.code,
                
                language: language

            })

        }
    );

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    const quote =
        await response.json();

    if (
        document.querySelector(
            "input[name='product']:checked"
        )?.value !== productCode ||
        countrySelect.value !== country.code ||
        zoneSelect.value !== zone.code
    ) {
        return;
    }

    updateProductAvailability(
        productCode,
        quote.product.available
    );

    summary.innerHTML = `
    <h3>${t("orderSummary")}</h3>

    <table style="width:100%;max-width:520px">

    <tr>
        <td>${product.title}</td>
        <td style="text-align:right">
            ${quote.product.price.toFixed(2)} €
        </td>
    </tr>

    <tr>
        <td>
            ${t("shipping")}<br>
            <span style="font-size:90%;color:#666;">
                ${quote.shipping.description}
            </span>
        </td>
        <td style="text-align:right">
            ${quote.shipping.price.toFixed(2)} €
        </td>
    </tr>

    <tr>
        <td colspan="2"><hr></td>
    </tr>

    <tr>
        <td>${t("taxableAmount")}</td>
        <td style="text-align:right">
            ${quote.taxable_amount.toFixed(2)} €
        </td>
    </tr>

    <tr>
        <td>${t("vat")} (${quote.vat_rate} %)</td>
        <td style="text-align:right">
            ${quote.vat.toFixed(2)} €
        </td>
    </tr>

    <tr style="font-size:18px;font-weight:bold">
        <td>${t("total")}</td>
        <td style="text-align:right">
            ${quote.total.toFixed(2)} €
        </td>
    </tr>

    </table>

    <p style="margin-top:15px;font-size:90%;color:#666;">
        ${t("vatIncluded")}
    </p>
    `;
}

function showPaymentError(messageKey) {

    paymentErrorHandled = true;

    paypalButtonContainer.hidden = true;

    soldOutMessage.textContent =
        t(messageKey);

    soldOutMessage.hidden = false;

    const restartRequired = [

        "quoteChanged",
        "shippingCountryMismatch",
        "shippingZoneMismatch",
        "shippingAddressInvalid"

    ].includes(messageKey);

    if (
        messageKey === "paymentUncertain" ||
        restartRequired
    ) {

        paymentBlocked = true;
        paymentBlockReason = messageKey;

    }

    if (restartRequired) {

        const restartButton =
            document.createElement("button");

        restartButton.type = "button";

        restartButton.textContent =
            t("restartPurchase");

        restartButton.style.cssText = `
            display: block;
            margin: 15px auto 0;
            padding: 8px 16px;
            cursor: pointer;
        `;

        restartButton.addEventListener("click", () => {

            window.location.reload();

        });

        soldOutMessage.appendChild(restartButton);

    }

}

function handleSoldOut(productCode) {

    paymentErrorHandled = true;

    updateProductAvailability(
        productCode,
        false
    );

    showPaymentError("soldOutDuringPurchase");

}

paypal.Buttons({

    async createOrder() {

        paymentErrorHandled = false;
        paymentCaptureStarted = false;

        if (paymentBlocked) {

            showPaymentError(
                paymentBlockReason || "paymentUncertain"
            );

            throw new Error("Payment blocked");

        }

        paymentProductCode =
            getSelectedProductCode();

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/paypal/create-order`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({

                        product_code: paymentProductCode,

                        country: countrySelect.value,

                        zone: zoneSelect.value,

                        language: language

                    })

                }
            );

            const result = await response.json();

            if (!response.ok) {

                if (result.code === "OUT_OF_STOCK") {

                    handleSoldOut(paymentProductCode);

                } else {

                    showPaymentError("paymentError");

                }

                throw new Error(
                    result.code || `HTTP ${response.status}`
                );

            }

            if (!result.id) {

                throw new Error("Missing PayPal order ID");

            }

            return result.id;

        }
        catch (error) {

            if (!paymentErrorHandled) {

                showPaymentError("paymentError");

            }

            throw error;

        }

    },

    async onApprove(data) {

        paymentCaptureStarted = true;

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/paypal/capture-order`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({

                        order_id: data.orderID

                    })

                }
            );

            const result = await response.json();

             if (!response.ok) {

                if (result.code === "OUT_OF_STOCK") {

                    handleSoldOut(paymentProductCode);

                } else if (
                    response.status === 409 &&
                    (
                        result.code === "QUOTE_CHANGED" ||
                        result.code === "QUOTE_EXPIRED"
                    )
                ) {

                    showPaymentError("quoteChanged");

                } else if (
                    response.status === 409 &&
                    result.code === "SHIPPING_COUNTRY_MISMATCH"
                ) {

                    showPaymentError("shippingCountryMismatch");

                } else if (
                    response.status === 409 &&
                    result.code === "SHIPPING_ZONE_MISMATCH"
                ) {

                    showPaymentError("shippingZoneMismatch");

                } else if (
                    response.status === 409 &&
                    result.code === "SHIPPING_ADDRESS_INVALID"
                ) {

                    showPaymentError("shippingAddressInvalid");

                } else {

                    showPaymentError("paymentUncertain");

                }

                return;

            }

            if (result.status !== "paid") {

                showPaymentError("paymentUncertain");

                return;

            }

            document.getElementById("checkout").style.display =
                "none";

            document.getElementById("order-result").innerHTML = `

                <h3>${t("orderCompleted")}</h3>

                <p>
                    ${t("thankMessage")}
                </p>

                <p>
                    ${t("finalMessage")}
                </p>

                <p style="margin-top:24px;">
                    <a href="${purchasePageUrl}">
                        ${t("backToPurchase")}
                    </a>
                </p>

            `;

        }
        catch (error) {

            console.error(error);

            showPaymentError("paymentUncertain");

        }

    },

    onCancel(data) {

        if (paymentErrorHandled || paymentBlocked) {

            return;

        }

        document.getElementById("checkout").style.display =
            "none";

        document.getElementById("order-result").innerHTML = `

            <h3>${t("orderNotCompleted")}</h3>

            <p style="margin-top:24px;">
                <a href="${purchasePageUrl}">
                    ${t("backToPurchase")}
                </a>
            </p>

        `;

    },

    onError(error) {

        console.error(error);

        if (paymentErrorHandled) {

            return;

        }

        if (paymentCaptureStarted) {

            showPaymentError("paymentUncertain");

        } else {

            showPaymentError("paymentError");

        }

    }

}).render("#paypal-button-container");