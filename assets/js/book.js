async function updateBookAvailability() {

    const container =
        document.getElementById("book-editions");

    if (!container) {
        return;
    }

    const apiBaseUrl =
        container.dataset.apiBaseUrl;

    const language =
        container.dataset.language;

    try {

        const response = await fetch(
            `${apiBaseUrl}/api/products?lang=${language}`,
            {
                cache: "no-store"
            }
        );

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const products = await response.json();

        container
            .querySelectorAll(".book-edition")
            .forEach(edition => {

                const product = products.find(
                    p => p.code === edition.dataset.productCode
                );

                edition.classList.toggle(
                    "sold-out",
                    product?.available === false
                );

            });

    }
    catch (error) {

        console.warn(
            "Error checking book availability:",
            error
        );

    }

}

document.addEventListener(
    "DOMContentLoaded",
    updateBookAvailability
);
