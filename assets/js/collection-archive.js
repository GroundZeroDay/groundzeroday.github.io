"use strict";

document.querySelectorAll("[data-collection-archive]").forEach((archive) => {
    const items = Array.from(
        archive.querySelectorAll("[data-archive-item]")
    );

    const controls = archive.querySelector("[data-archive-controls]");
    const input = archive.querySelector("[data-archive-input]");
    const count = archive.querySelector("[data-archive-count]");
    const empty = archive.querySelector("[data-archive-empty]");
    const pagination = archive.querySelector("[data-archive-pagination]");
    const groups = archive.querySelectorAll("[data-archive-group]");

    if (!items.length || !controls || !input || !count || !empty || !pagination) {
        return;
    }

    const pageSize = Math.max(
        1,
        Number.parseInt(archive.dataset.pageSize, 10) || 6
    );

    const initialUrl = new URL(window.location.href);

    input.value = initialUrl.searchParams.get("q") || "";

    let currentPage = Math.max(
        1,
        Number.parseInt(initialUrl.searchParams.get("page"), 10) || 1
    );

    function normalize(value) {
        return value.toLowerCase().trim();
    }

    function updateUrl() {
        const url = new URL(window.location.href);
        const query = input.value.trim();

        if (query) {
            url.searchParams.set("q", query);
        } else {
            url.searchParams.delete("q");
        }

        if (currentPage > 1) {
            url.searchParams.set("page", currentPage);
        } else {
            url.searchParams.delete("page");
        }

        if (url.href !== window.location.href) {
            window.history.replaceState(window.history.state, "", url);
        }
    }

    function goToPage(page) {
        currentPage = page;
        render();

        count.focus({ preventScroll: true });
        controls.scrollIntoView({ block: "start" });
    }

    function createButton(label, page, disabled = false, active = false) {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent = label;
        button.disabled = disabled;

        if (active) {
            button.setAttribute("aria-current", "page");
        }

        button.addEventListener("click", () => {
            goToPage(page);
        });

        pagination.appendChild(button);
    }

    function renderPagination(pageCount) {
        pagination.replaceChildren();
        pagination.hidden = pageCount <= 1;

        if (pageCount <= 1) {
            return;
        }

        createButton("Previous", currentPage - 1, currentPage === 1);

        for (let page = 1; page <= pageCount; page++) {
            if (
                pageCount <= 7 ||
                page === 1 ||
                page === pageCount ||
                Math.abs(page - currentPage) <= 1
            ) {
                createButton(
                    String(page),
                    page,
                    false,
                    page === currentPage
                );
            } else if (
                page === 2 ||
                page === pageCount - 1
            ) {
                const separator = document.createElement("span");
                separator.textContent = "…";
                separator.setAttribute("aria-hidden", "true");
                pagination.appendChild(separator);
            }
        }

        createButton("Next", currentPage + 1, currentPage === pageCount);
    }

    function render() {
        const terms = normalize(input.value)
            .split(/\s+/)
            .filter(Boolean);

        const matching = items.filter((item) => {
            const searchable = normalize(item.dataset.archiveSearch || "");

            return terms.every((term) => searchable.includes(term));
        });

        const pageCount = Math.max(
            1,
            Math.ceil(matching.length / pageSize)
        );

        currentPage = Math.min(
            Math.max(1, currentPage),
            pageCount
        );

        const start = (currentPage - 1) * pageSize;
        const visible = new Set(matching.slice(start, start + pageSize));

        items.forEach((item) => {
            item.hidden = !visible.has(item);
        });

        groups.forEach((group) => {
            group.hidden = !group.querySelector(
                "[data-archive-item]:not([hidden])"
            );
        });

        empty.hidden = matching.length !== 0;

        if (matching.length === 0) {
            count.textContent = "0 entries found";
        } else {
            const first = start + 1;
            const last = Math.min(start + pageSize, matching.length);
            const range = first === last ? String(first) : `${first}–${last}`;
            const noun = matching.length === 1 ? "entry" : "entries";

            count.textContent =
                `Showing ${range} of ${matching.length} ${noun}`;
        }

        renderPagination(pageCount);
        updateUrl();
    }

    input.addEventListener("input", () => {
        currentPage = 1;
        render();
    });

    count.tabIndex = -1;
    controls.hidden = false;
    count.hidden = false;

    render();
});