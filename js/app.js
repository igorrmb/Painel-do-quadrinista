
const STORAGE_KEY = "painelQuadrinista_v1";

const emptyData = {
    projects: [],
    scripts: [],
    tasks: [],
    references: []
};

let data = loadData();
let currentFilter = "all";

// CARREGAR DADOS SALVOS

function loadData() {
    try {
        return {
            ...emptyData,
            ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")
        };
    } catch {
        return { ...emptyData };
    }
}

// SALVAR DADOS

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    updateDashboard();
}

// GERAR IDENTIFICADORES

function makeId() {
    return Date.now().toString(36) +
        Math.random().toString(36).slice(2, 7);
}

// PROTEGER TEXTOS INSERIDOS PELO USUÁRIO

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// MENSAGEM QUANDO NÃO EXISTIREM REGISTROS

function renderEmpty(container, message) {
    container.innerHTML =
        `<p class="empty-state">${message}</p>`;
}

// EXIBIR PROJETOS

function renderProjects() {
    const list = document.querySelector("#project-list");

    if (!list) return;

    document.querySelector("#project-count").textContent =
        `${data.projects.length} projeto(s)`;

    if (!data.projects.length) {
        return renderEmpty(
            list,
            "Ainda não há projetos. Cadastre sua primeira HQ ao lado."
        );
    }

    list.innerHTML = data.projects.map(item => `
        <article class="item-card">

            <div class="item-body">

                <p class="item-meta">
                    ${escapeHTML(item.genre)}
                    ·
                    ${escapeHTML(item.status)}
                </p>

                <h3>${escapeHTML(item.name)}</h3>

            </div>

            <button
                class="delete-button"
                data-delete="projects"
                data-id="${item.id}"
                aria-label="Excluir projeto ${escapeHTML(item.name)}">
                Excluir
            </button>

        </article>
    `).join("");
}

// EXIBIR ROTEIROS

function renderScripts() {
    const list = document.querySelector("#script-list");

    if (!list) return;

    document.querySelector("#script-count").textContent =
        `${data.scripts.length} texto(s)`;

    if (!data.scripts.length) {
        return renderEmpty(
            list,
            "Suas anotações aparecerão aqui."
        );
    }

    list.innerHTML = data.scripts.map(item => `
        <article class="item-card">

            <div class="item-body">

                <p class="item-meta">
                    ${escapeHTML(item.type)}
                </p>

                <h3>${escapeHTML(item.title)}</h3>

                <p>${escapeHTML(item.content)}</p>

            </div>

            <button
                class="delete-button"
                data-delete="scripts"
                data-id="${item.id}"
                aria-label="Excluir anotação ${escapeHTML(item.title)}">
                Excluir
            </button>

        </article>
    `).join("");
}

// EXIBIR TAREFAS

function renderTasks() {
    const list = document.querySelector("#task-list");

    if (!list) return;

    document.querySelector("#task-count").textContent =
        `${data.tasks.length} tarefa(s)`;

    const tasks = data.tasks.filter(task => {

        if (currentFilter === "done") {
            return task.done;
        }

        if (currentFilter === "open") {
            return !task.done;
        }

        return true;
    });

    if (!tasks.length) {
        return renderEmpty(
            list,
            "Nenhuma tarefa nesta visualização."
        );
    }

    list.innerHTML = tasks.map(item => `
        <article class="item-card ${item.done ? "is-done" : ""}">

            <input
                class="task-check"
                type="checkbox"
                data-toggle-task="${item.id}"
                ${item.done ? "checked" : ""}
                aria-label="Marcar ${escapeHTML(item.title)} como concluída">

            <div class="item-body">

                <h3>${escapeHTML(item.title)}</h3>

                <p>
                    ${item.date
                        ? "Prazo: " + escapeHTML(formatDate(item.date))
                        : "Sem prazo definido"
                    }

                    ${item.project
                        ? " · " + escapeHTML(item.project)
                        : ""
                    }
                </p>

            </div>

            <button
                class="delete-button"
                data-delete="tasks"
                data-id="${item.id}"
                aria-label="Excluir tarefa">
                Excluir
            </button>

        </article>
    `).join("");
}

// EXIBIR REFERÊNCIAS

function renderReferences() {
    const list = document.querySelector("#reference-list");

    if (!list) return;

    document.querySelector("#reference-count").textContent =
        `${data.references.length} item(ns)`;

    if (!data.references.length) {
        return renderEmpty(
            list,
            "Seu mural ainda está vazio."
        );
    }

    list.innerHTML = data.references.map(item => `
        <article class="item-card">

            <div class="item-body">

                <h3>${escapeHTML(item.title)}</h3>

                <p>
                    ${escapeHTML(item.notes || "Sem anotações.")}
                </p>

                ${item.link ? `
                    <p>
                        <a
                            href="${escapeHTML(item.link)}"
                            target="_blank"
                            rel="noopener noreferrer">
                            Abrir referência ↗
                        </a>
                    </p>
                ` : ""}

            </div>

            <button
                class="delete-button"
                data-delete="references"
                data-id="${item.id}"
                aria-label="Excluir referência ${escapeHTML(item.title)}">
                Excluir
            </button>

        </article>
    `).join("");
}

// FORMATAR DATA

function formatDate(date) {
    const [year, month, day] = date.split("-");

    return `${day}/${month}/${year}`;
}

// ATUALIZAR PAINEL INICIAL

function updateDashboard() {

    const projects = document.querySelector("#stat-projects");

    if (projects) {

        projects.textContent = data.projects.length;

        document.querySelector("#stat-scripts").textContent =
            data.scripts.length;

        document.querySelector("#stat-done").textContent =
            data.tasks.filter(task => task.done).length;
    }
}

// CONFIGURAR FORMULÁRIOS

function bindForm(id, handler) {

    const form = document.getElementById(id);

    if (!form) return;

    form.addEventListener("submit", event => {

        event.preventDefault();

        handler(new FormData(form));

        form.reset();

        saveData();

        renderAll();
    });
}

// FORMULÁRIO DE PROJETOS

bindForm("project-form", form => {

    data.projects.unshift({

        id: makeId(),

        name: form.get("name").trim(),

        genre: form.get("genre"),

        status: form.get("status")

    });

});

// FORMULÁRIO DE ROTEIROS

bindForm("script-form", form => {

    data.scripts.unshift({

        id: makeId(),

        title: form.get("script-title").trim(),

        type: form.get("script-type"),

        content: form.get("script-content").trim()

    });

});

// FORMULÁRIO DE TAREFAS

bindForm("task-form", form => {

    data.tasks.unshift({

        id: makeId(),

        title: form.get("task-title").trim(),

        date: form.get("task-date"),

        project: form.get("task-project").trim(),

        done: false

    });

});

// FORMULÁRIO DE REFERÊNCIAS

bindForm("reference-form", form => {

    data.references.unshift({

        id: makeId(),

        title: form.get("reference-title").trim(),

        link: form.get("reference-link").trim(),

        notes: form.get("reference-notes").trim()

    });

});

// EXCLUIR REGISTROS E FILTRAR TAREFAS

document.addEventListener("click", event => {

    const deleteButton = event.target.closest("[data-delete]");

    if (deleteButton) {

        const group = deleteButton.dataset.delete;

        data[group] = data[group].filter(item =>
            item.id !== deleteButton.dataset.id
        );

        saveData();

        renderAll();
    }

    const filterButton = event.target.closest("[data-filter]");

    if (filterButton) {

        currentFilter = filterButton.dataset.filter;

        document.querySelectorAll("[data-filter]").forEach(button => {

            button.classList.toggle(
                "selected",
                button === filterButton
            );

        });

        renderTasks();
    }

});

// MARCAR TAREFAS COMO CONCLUÍDAS

document.addEventListener("change", event => {

    if (event.target.matches("[data-toggle-task]")) {

        const task = data.tasks.find(item =>
            item.id === event.target.dataset.toggleTask
        );

        if (task) {
            task.done = event.target.checked;
        }

        saveData();

        renderTasks();
    }

});

// MENU RESPONSIVO

const menuToggle = document.querySelector(".menu-toggle");

if (menuToggle) {

    menuToggle.addEventListener("click", () => {

        const navElement = document.querySelector(".main-nav");

        const isOpen = navElement.classList.toggle("open");

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Fechar menu" : "Abrir menu"
        );

    });

}

// ATUALIZAR TODAS AS PÁGINAS

function renderAll() {

    renderProjects();

    renderScripts();

    renderTasks();

    renderReferences();

    updateDashboard();

}

// EXECUTAR AO ABRIR A PÁGINA

renderAll();
