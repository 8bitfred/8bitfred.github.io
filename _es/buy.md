---
layout: page
title: Comprar libro
nav_exclude: true
lang: es
ref: buy
permalink: /es/buy/
---

<div id="checkout">

<h2>Tramitar pedido</h2>

<div style="margin-bottom: 20px;"></div>

<p>
Edición:
</p>

<div id="productsContainer">

    Cargando productos...

</div>

<div id="productImageContainer"
     style="
         margin:20px 0;
         text-align:center;
         clear:both;
     ">

    <img id="productImage"
         src=""
         alt=""
         style="
             display:none;
             height:100%;
             max-height:300px;
             width:auto;
         ">
</div>

<hr style="margin:40px 0;">

<div id="customerData">

    <p>
    Zona de envío:
    </p>

    <p>

    <label>

    País *<br>

    <select id="country"
            style="width:370px;padding:8px;">

    <option>

    Cargando países...

    </option>

    </select>

    </label>

    </p>

</div>

<div id="zone-group">

<p>

<label>

Zona *<br>

<select id="zone"
        style="width:370px;padding:8px;">

<option>

Cargando zonas...

</option>

</select>

</label>

</p>

</div>

<hr style="margin:40px 0;">

<div id="summary">

</div>

<div
    id="paypal-button-container"
    style="margin-top:30px;"
    hidden>
</div>

<div
    id="sold-out-message"
    role="status"
    style="
        margin-top:30px;
        padding:16px;
        max-width:520px;
        text-align:center;
        background-color:#ffebee;
        border:1px solid #c62828;
        border-radius:6px;
        color:#c62828;
        font-weight:bold;
    "
    hidden>
</div>

{% include paypal-checkout.html %}

<script src="{{ '/assets/js/buy.js' | relative_url }}?v=9"></script>

<p style="margin-top:40px;font-size:90%;color:#666;line-height:1.5;">
El precio no incluye los impuestos, aranceles o gastos de gestión que, en su caso, puedan exigir las autoridades o el operador postal del país de destino. Estos importes serán responsabilidad del destinatario.
<br><br>
¿Necesita realizar un pedido de varios ejemplares o tiene alguna consulta sobre la compra, el envío o la factura?
<br><br>
Puede ponerse en contacto con nosotros en
<a href="mailto:pedidos@recursivaediciones.com">
pedidos@recursivaediciones.com
</a>.
</p>

</div>

<div id="order-result" style="margin-top:30px;"></div>