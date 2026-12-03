document.addEventListener("DOMContentLoaded", () => {
    let allCharacters = [];
    let allRegions = [];

    const highlightsContainer = document.getElementById("highlights-container");
    const charactersContainer = document.getElementById("characters-container");
    const regionsContainer = document.getElementById("regions-container");
    const notesContainer = document.getElementById("notes-container");

    const modal = document.getElementById("detail-modal");
    const modalBody = document.getElementById("modal-body");
    const modalCloseBtn = document.getElementById("modal-close-btn");
    const modalCloseBg = document.getElementById("modal-close-bg");

    function openModal(htmlContent) {
        modalBody.innerHTML = htmlContent;
        modal.classList.remove("hidden");
        modal.setAttribute("aria-hidden", "false");
    }

    function closeModal() {
        modal.classList.add("hidden");
        modal.setAttribute("aria-hidden", "true");
    }

    modalCloseBtn.addEventListener("click", closeModal);
    modalCloseBg.addEventListener("click", closeModal);
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeModal();
    });

    // 1. Загрузка основной информации об игре
    async function loadGameInfo() {
        try {
            const res = await fetch("/api/game-info");
            const data = await res.json();

            document.getElementById("hero-overview").textContent = data.overview;
            document.getElementById("meta-date").textContent = data.release_date;
            document.getElementById("nav-release").textContent = data.release_date;
            document.getElementById("meta-platforms").textContent = data.platforms.join(" • ");

            highlightsContainer.innerHTML = data.highlights
                .map(
                    (item) => `
                    <article class="highlight-card">
                        <h3>${item.title}</h3>
                        <p>${item.desc}</p>
                    </article>
                `
                )
                .join("");
        } catch (err) {
            console.error("Ошибка загрузки информации об игре:", err);
        }
    }

    // 2. Рендер и загрузка персонажей
    function renderCharacters(list) {
        charactersContainer.innerHTML = list
            .map(
                (char) => `
                <article class="char-card" data-char-id="${char.id}" style="border-top: 3px solid ${char.accent};">
                    <div>
                        <div class="char-top">
                            <span class="char-badge" style="color: ${char.accent};">${char.badge}</span>
                        </div>
                        <h3>${char.name}</h3>
                        <div class="char-role">${char.role}</div>
                        <p class="char-short">${char.short}</p>
                    </div>
                    <div>
                        <div class="skills-row">
                            ${char.skills.map((s) => `<span class="skill-chip">${s}</span>`).join("")}
                        </div>
                        <span class="card-link">Открыть досье →</span>
                    </div>
                </article>
            `
            )
            .join("");

        document.querySelectorAll(".char-card").forEach((card) => {
            card.addEventListener("click", () => {
                const char = allCharacters.find((c) => c.id === card.dataset.charId);
                if (!char) return;
                openModal(`
                    <span class="section-tag" style="color: ${char.accent};">${char.badge}</span>
                    <h2 style="margin-bottom: 6px;">${char.name}</h2>
                    <p style="color: var(--cyan); font-weight: 600; margin-bottom: 16px;">${char.role}</p>
                    <p style="color: var(--text-muted); margin-bottom: 20px;">${char.bio}</p>
                    <div class="skills-row">
                        ${char.skills.map((s) => `<span class="skill-chip">${s}</span>`).join("")}
                    </div>
                `);
            });
        });
    }

    async function loadCharacters() {
        try {
            const res = await fetch("/api/characters");
            allCharacters = await res.json();
            renderCharacters(allCharacters);
        } catch (err) {
            console.error("Ошибка загрузки персонажей:", err);
        }
    }

    // Фильтры персонажей
    document.querySelectorAll(".filter-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");

            const filter = btn.dataset.filter;
            if (filter === "all") {
                renderCharacters(allCharacters);
            } else if (filter === "Протагонист") {
                renderCharacters(allCharacters.filter((c) => c.badge === "Протагонист"));
            } else {
                renderCharacters(allCharacters.filter((c) => c.badge !== "Протагонист"));
            }
        });
    });

    // 3. Загрузка регионов Леониды
    async function loadRegions() {
        try {
            const res = await fetch("/api/regions");
            allRegions = await res.json();

            regionsContainer.innerHTML = allRegions
                .map(
                    (reg) => `
                    <article class="region-card" data-region-id="${reg.id}">
                        <span class="region-type">${reg.type}</span>
                        <h3>${reg.name}</h3>
                        <div class="region-atmo">${reg.atmosphere}</div>
                        <p>${reg.description}</p>
                        <div class="skills-row">
                            ${reg.activities.map((act) => `<span class="skill-chip">${act}</span>`).join("")}
                        </div>
                    </article>
                `
                )
                .join("");

            document.querySelectorAll(".region-card").forEach((card) => {
                card.addEventListener("click", () => {
                    const reg = allRegions.find((r) => r.id === card.dataset.regionId);
                    if (!reg) return;
                    openModal(`
                        <span class="section-tag">${reg.type}</span>
                        <h2 style="margin-bottom: 8px;">${reg.name}</h2>
                        <p style="color: var(--cyan); margin-bottom: 14px;">${reg.atmosphere}</p>
                        <p style="color: var(--text-muted); margin-bottom: 18px;">${reg.description}</p>
                        <h4 style="margin-bottom: 10px;">Чем заняться:</h4>
                        <div class="skills-row">
                            ${reg.activities.map((act) => `<span class="skill-chip">${act}</span>`).join("")}
                        </div>
                    `);
                });
            });
        } catch (err) {
            console.error("Ошибка загрузки регионов:", err);
        }
    }

    // 4. Бортжурнал (GET + POST на Flask)
    async function loadNotes() {
        try {
            const res = await fetch("/api/notes");
            const notes = await res.json();

            notesContainer.innerHTML = notes
                .map(
                    (n) => `
                    <div class="note-item">
                        <div class="note-head">
                            <span class="note-author">${escapeHtml(n.author)}</span>
                            <span class="note-tag">${escapeHtml(n.tag)}</span>
                        </div>
                        <p class="note-text">${escapeHtml(n.text)}</p>
                        <span class="note-date">${n.created_at}</span>
                    </div>
                `
                )
                .join("");
        } catch (err) {
            console.error("Ошибка загрузки заметок:", err);
        }
    }

    function escapeHtml(str) {
        const div = document.createElement("div");
        div.textContent = str;
        return div.innerHTML;
    }

    const noteForm = document.getElementById("note-form");
    const formStatus = document.getElementById("form-status");

    noteForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const author = document.getElementById("note-author").value.trim();
        const tag = document.getElementById("note-tag").value;
        const text = document.getElementById("note-text").value.trim();

        if (!text) return;

        formStatus.textContent = "Отправка в Вайс-Сити...";

        try {
            const res = await fetch("/api/notes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ author, tag, text })
            });

            if (!res.ok) {
                const errData = await res.json();
                formStatus.textContent = errData.error || "Ошибка при сохранении.";
                return;
            }

            document.getElementById("note-text").value = "";
            formStatus.textContent = "Запись опубликована!";
            await loadNotes();
            setTimeout(() => {
                formStatus.textContent = "";
            }, 2500);
        } catch (err) {
            formStatus.textContent = "Ошибка соединения с сервером Flask.";
        }
    });

    // Инициализация
    loadGameInfo();
    loadCharacters();
    loadRegions();
    loadNotes();
});
