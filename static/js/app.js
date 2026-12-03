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


// ==========================================
// WebGPU Fragment Shader (WGSL) — Vice City
// ==========================================
(async function initViceWebGPU() {
    const canvas = document.getElementById("vice-shader-canvas");
    const statusEl = document.getElementById("shader-status");
    const modeButtons = document.querySelectorAll(".shader-mode-btn");
    if (!canvas) return;

    let currentMode = 0; // 0: Закат, 1: Неон, 2: Волна
    let pointer = [0.5, 0.5];

    modeButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            modeButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            currentMode = Number(btn.dataset.mode || 0);
        });
    });

    canvas.addEventListener("pointermove", (e) => {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        pointer = [
            Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
            Math.min(1, Math.max(0, 1.0 - (e.clientY - rect.top) / rect.height)),
        ];
    });

    function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(1, Math.floor(rect.width * dpr));
        const h = Math.max(1, Math.floor(rect.height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
        }
    }

    function startFallback2D() {
        if (statusEl) statusEl.textContent = "Fallback 2D Shader (WebGPU недоступен)";
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        function render2D(now) {
            resizeCanvas();
            const t = now * 0.001;
            const w = canvas.width;
            const h = canvas.height;
            const grad = ctx.createLinearGradient(0, 0, w, h);
            if (currentMode === 0) {
                grad.addColorStop(0, "#1a0b2e");
                grad.addColorStop(0.55, "#ff2a85");
                grad.addColorStop(1, "#ff9e44");
            } else if (currentMode === 1) {
                grad.addColorStop(0, "#070b1f");
                grad.addColorStop(0.55, "#7b2cbf");
                grad.addColorStop(1, "#00f0ff");
            } else {
                grad.addColorStop(0, "#091826");
                grad.addColorStop(0.55, "#00b4d8");
                grad.addColorStop(1, "#ff2a85");
            }
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            const sunX = w * (0.35 + pointer[0] * 0.3);
            const sunY = h * 0.42;
            const sunR = Math.min(w, h) * 0.24;
            const sunGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.1, sunX, sunY, sunR);
            sunGrad.addColorStop(0, "#fff3b0");
            sunGrad.addColorStop(1, "rgba(255, 42, 133, 0)");
            ctx.fillStyle = sunGrad;
            ctx.beginPath();
            ctx.arc(sunX, sunY + Math.sin(t * 2.0) * 6, sunR, 0, Math.PI * 2);
            ctx.fill();

            requestAnimationFrame(render2D);
        }
        requestAnimationFrame(render2D);
    }

    if (!navigator.gpu) {
        startFallback2D();
        return;
    }

    try {
        const adapter = await navigator.gpu.requestAdapter();
        if (!adapter) {
            startFallback2D();
            return;
        }
        const device = await adapter.requestDevice();
        const context = canvas.getContext("webgpu");
        const format = navigator.gpu.getPreferredCanvasFormat();

        const shaderCode = `
            struct Uniforms {
                time : f32,
                mode : f32,
                mouseX : f32,
                mouseY : f32,
                width : f32,
                height : f32,
                _pad0 : f32,
                _pad1 : f32,
            };

            @group(0) @binding(0) var<uniform> u : Uniforms;

            struct VSOut {
                @builtin(position) pos : vec4<f32>,
                @location(0) uv : vec2<f32>,
            };

            @vertex
            fn vs_main(@builtin(vertex_index) idx : u32) -> VSOut {
                var positions = array<vec2<f32>, 6>(
                    vec2<f32>(-1.0, -1.0),
                    vec2<f32>( 1.0, -1.0),
                    vec2<f32>(-1.0,  1.0),
                    vec2<f32>(-1.0,  1.0),
                    vec2<f32>( 1.0, -1.0),
                    vec2<f32>( 1.0,  1.0)
                );
                let p = positions[idx];
                var out : VSOut;
                out.pos = vec4<f32>(p, 0.0, 1.0);
                out.uv = p * 0.5 + vec2<f32>(0.5, 0.5);
                return out;
            }

            @fragment
            fn fs_main(in : VSOut) -> @location(0) vec4<f32> {
                let aspect = u.width / max(u.height, 1.0);
                var uv = in.uv;
                let sunCenter = vec2<f32>(0.35 + u.mouseX * 0.3, 0.56);

                var skyTop = vec3<f32>(0.08, 0.03, 0.19);
                var skyMid = vec3<f32>(0.62, 0.09, 0.45);
                var sunCol = vec3<f32>(1.00, 0.78, 0.25);
                var gridCol = vec3<f32>(1.00, 0.16, 0.52);

                if (u.mode > 0.5 && u.mode < 1.5) {
                    skyTop = vec3<f32>(0.03, 0.05, 0.16);
                    skyMid = vec3<f32>(0.35, 0.12, 0.68);
                    sunCol = vec3<f32>(0.00, 0.94, 1.00);
                    gridCol = vec3<f32>(0.00, 0.94, 1.00);
                } else if (u.mode >= 1.5) {
                    skyTop = vec3<f32>(0.03, 0.12, 0.20);
                    skyMid = vec3<f32>(0.05, 0.52, 0.66);
                    sunCol = vec3<f32>(1.00, 0.48, 0.33);
                    gridCol = vec3<f32>(0.20, 0.95, 0.78);
                }

                var col = mix(skyMid, skyTop, pow(clamp(uv.y, 0.0, 1.0), 1.3));

                // Солнце с горизонтальными полосами
                let pSun = vec2<f32>((uv.x - sunCenter.x) * aspect, uv.y - sunCenter.y);
                let dist = length(pSun);
                let radius = 0.21;
                if (dist < radius) {
                    let stripeWave = sin(uv.y * 95.0 - u.time * 2.5);
                    let mask = smoothstep(-0.2, 0.4, stripeWave) + step(0.55, uv.y);
                    let sunGrad = mix(sunCol, vec3<f32>(1.0, 0.22, 0.55), 1.0 - uv.y * 1.4);
                    col = mix(col, sunGrad, clamp(mask, 0.0, 1.0));
                }

                // Неоновая сетка / волна в нижней части карточки
                let horizon = 0.42;
                if (uv.y < horizon) {
                    let depth = (horizon - uv.y) / horizon;
                    let perspX = (uv.x - 0.5) / max(depth + 0.12, 0.12);
                    let vLines = abs(fract(perspX * 4.5 + (u.mouseX - 0.5) * 2.0) - 0.5);
                    let hLines = abs(fract(depth * 10.0 - u.time * 1.4) - 0.5);
                    let gridMask = smoothstep(0.06, 0.01, min(vLines, hLines));
                    let baseGround = mix(vec3<f32>(0.06, 0.02, 0.12), gridCol * 0.22, depth);
                    col = baseGround + gridCol * gridMask * (0.35 + 0.65 * depth);
                }

                return vec4<f32>(col, 1.0);
            }
        `;

        const shaderModule = device.createShaderModule({ code: shaderCode });
        const uniformBuffer = device.createBuffer({
            size: 32,
            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
        });

        const pipeline = device.createRenderPipeline({
            layout: "auto",
            vertex: { module: shaderModule, entryPoint: "vs_main" },
            fragment: {
                module: shaderModule,
                entryPoint: "fs_main",
                targets: [{ format }],
            },
            primitive: { topology: "triangle-list" },
        });

        const bindGroup = device.createBindGroup({
            layout: pipeline.getBindGroupLayout(0),
            entries: [{ binding: 0, resource: { buffer: uniformBuffer } }],
        });

        if (statusEl) statusEl.textContent = "WebGPU Active (WGSL)";

        function frame(now) {
            resizeCanvas();
            context.configure({
                device,
                format,
                alphaMode: "opaque",
            });

            const uniforms = new Float32Array([
                now * 0.001,
                currentMode,
                pointer[0],
                pointer[1],
                canvas.width,
                canvas.height,
                0,
                0,
            ]);
            device.queue.writeBuffer(uniformBuffer, 0, uniforms);

            const encoder = device.createCommandEncoder();
            const view = context.getCurrentTexture().createView();
            const pass = encoder.beginRenderPass({
                colorAttachments: [{
                    view,
                    clearValue: { r: 0.05, g: 0.02, b: 0.1, a: 1.0 },
                    loadOp: "clear",
                    storeOp: "store",
                }],
            });
            pass.setPipeline(pipeline);
            pass.setBindGroup(0, bindGroup);
            pass.draw(6);
            pass.end();

            device.queue.submit([encoder.finish()]);
            requestAnimationFrame(frame);
        }

        requestAnimationFrame(frame);
    } catch (e) {
        startFallback2D();
    }
})();
