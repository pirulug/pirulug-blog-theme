import "./richtext.scss";

const TOOLBAR_GROUPS = [
  [
    {
      type: "select",
      command: "formatBlock",
      title: "Heading / Block format",
      options: [
        { label: "Paragraph", value: "P" },
        { label: "Heading 1", value: "H1" },
        { label: "Heading 2", value: "H2" },
        { label: "Heading 3", value: "H3" },
        { label: "Quote", value: "BLOCKQUOTE" },
        { label: "Code Block", value: "PRE" },
      ],
    },
  ],
  [
    { command: "bold", icon: "bi-type-bold", title: "Bold (Ctrl+B)" },
    { command: "italic", icon: "bi-type-italic", title: "Italic (Ctrl+I)" },
    {
      command: "underline",
      icon: "bi-type-underline",
      title: "Underline (Ctrl+U)",
    },
    {
      command: "strikeThrough",
      icon: "bi-type-strikethrough",
      title: "Strikethrough",
    },
  ],
  [
    { command: "insertUnorderedList", icon: "bi-list-ul", title: "Bullet List" },
    { command: "insertOrderedList", icon: "bi-list-ol", title: "Numbered List" },
  ],
  [
    { command: "justifyLeft", icon: "bi-text-left", title: "Align Left" },
    { command: "justifyCenter", icon: "bi-text-center", title: "Align Center" },
    { command: "justifyRight", icon: "bi-text-right", title: "Align Right" },
    { command: "justifyFull", icon: "bi-justify", title: "Justify" },
  ],
  [
    { command: "createLink", icon: "bi-link-45deg", title: "Insert Link" },
    { command: "unlink", icon: "bi-link", title: "Remove Link" },
    { command: "insertImage", icon: "bi-image", title: "Insert Image" },
    {
      command: "insertHorizontalRule",
      icon: "bi-hr",
      title: "Horizontal Line",
    },
  ],
  [
    { command: "removeFormat", icon: "bi-eraser", title: "Clear Formatting" },
    { command: "undo", icon: "bi-arrow-counterclockwise", title: "Undo" },
    { command: "redo", icon: "bi-arrow-clockwise", title: "Redo" },
    { command: "toggleSource", icon: "bi-code-slash", title: "HTML Source" },
  ],
];

class RichText {
  constructor(target, options = {}) {
    this.textarea =
      typeof target === "string" ? document.querySelector(target) : target;

    if (!this.textarea || this.textarea.dataset.richtextInit === "true") {
      return;
    }

    this.options = {
      placeholder:
        options.placeholder ||
        this.textarea.getAttribute("placeholder") ||
        "Write your content here...",
      minHeight: options.minHeight || 260,
      ...options,
    };

    this.isSourceMode = false;
    this.buttons = new Map();
    this.textarea.dataset.richtextInit = "true";

    this.build();
    this.bindEvents();
    this.updateStats();
  }

  build() {
    this.wrapper = document.createElement("div");
    this.wrapper.className = "rt-editor";
    const theme = this.options.theme || this.textarea.dataset.rtTheme;
    if (theme === "dark" || theme === "light") {
      this.wrapper.setAttribute("data-rt-theme", theme);
    }

    // Toolbar
    this.toolbar = document.createElement("div");
    this.toolbar.className = "rt-toolbar";
    this.toolbar.setAttribute("role", "toolbar");
    this.toolbar.setAttribute("aria-label", "Text formatting");

    TOOLBAR_GROUPS.forEach((group) => {
      const groupEl = document.createElement("div");
      groupEl.className = "rt-toolbar-group";

      group.forEach((item) => {
        if (item.type === "select") {
          const select = document.createElement("select");
          select.className = "rt-select";
          select.title = item.title;
          select.setAttribute("aria-label", item.title);

          item.options.forEach((opt) => {
            const optionEl = document.createElement("option");
            optionEl.value = opt.value;
            optionEl.textContent = opt.label;
            select.appendChild(optionEl);
          });

          select.addEventListener("change", () => {
            this.exec(item.command, select.value);
          });

          this.blockSelect = select;
          groupEl.appendChild(select);
          return;
        }

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rt-btn";
        btn.title = item.title;
        btn.setAttribute("aria-label", item.title);
        btn.innerHTML = `<i class="bi ${item.icon}"></i>`;
        btn.addEventListener("mousedown", (e) => e.preventDefault());
        btn.addEventListener("click", () => this.handleCommand(item.command));

        this.buttons.set(item.command, btn);
        groupEl.appendChild(btn);
      });

      this.toolbar.appendChild(groupEl);
    });

    // Editable area
    this.content = document.createElement("div");
    this.content.className = "rt-content";
    this.content.contentEditable = "true";
    this.content.style.minHeight = `${this.options.minHeight}px`;
    this.content.dataset.placeholder = this.options.placeholder;
    this.content.innerHTML = this.textarea.value || "";

    // HTML Source textarea
    this.sourceArea = document.createElement("textarea");
    this.sourceArea.className = "rt-source d-none";
    this.sourceArea.style.minHeight = `${this.options.minHeight}px`;
    this.sourceArea.value = this.textarea.value || "";

    // Status bar
    this.footer = document.createElement("div");
    this.footer.className = "rt-footer";
    this.statsEl = document.createElement("span");
    this.modeEl = document.createElement("span");
    this.modeEl.textContent = "Visual";
    this.footer.appendChild(this.statsEl);
    this.footer.appendChild(this.modeEl);

    this.wrapper.appendChild(this.toolbar);
    this.wrapper.appendChild(this.content);
    this.wrapper.appendChild(this.sourceArea);
    this.wrapper.appendChild(this.footer);

    // Hide original textarea and insert editor
    this.textarea.style.display = "none";
    this.textarea.parentNode.insertBefore(this.wrapper, this.textarea.nextSibling);
  }

  bindEvents() {
    this.content.addEventListener("input", () => {
      this.syncToTextarea();
      this.updateStats();
    });

    this.content.addEventListener("keyup", () => this.updateToolbarState());
    this.content.addEventListener("mouseup", () => this.updateToolbarState());

    this.sourceArea.addEventListener("input", () => {
      this.textarea.value = this.sourceArea.value;
      this.updateStats();
    });

    const form = this.textarea.closest("form");
    if (form) {
      form.addEventListener("submit", () => {
        if (this.isSourceMode) {
          this.content.innerHTML = this.sourceArea.value;
        }
        this.syncToTextarea();
      });
    }
  }

  handleCommand(command) {
    if (command === "toggleSource") {
      this.toggleSource();
      return;
    }

    if (this.isSourceMode) return;

    if (command === "createLink") {
      const url = window.prompt("Enter the URL:", "https://");
      if (url) {
        this.exec("createLink", url);
      }
      return;
    }

    if (command === "insertImage") {
      const url = window.prompt("Enter the image URL:", "https://");
      if (url) {
        this.exec("insertImage", url);
      }
      return;
    }

    this.exec(command);
  }

  exec(command, value = null) {
    this.content.focus();
    document.execCommand(command, false, value);
    this.syncToTextarea();
    this.updateToolbarState();
    this.updateStats();
  }

  toggleSource() {
    this.isSourceMode = !this.isSourceMode;
    const sourceBtn = this.buttons.get("toggleSource");

    if (this.isSourceMode) {
      this.sourceArea.value = this.content.innerHTML;
      this.content.classList.add("d-none");
      this.sourceArea.classList.remove("d-none");
      this.sourceArea.focus();
      this.modeEl.textContent = "HTML";
    } else {
      this.content.innerHTML = this.sourceArea.value;
      this.sourceArea.classList.add("d-none");
      this.content.classList.remove("d-none");
      this.content.focus();
      this.modeEl.textContent = "Visual";
    }

    if (sourceBtn) {
      sourceBtn.classList.toggle("is-active", this.isSourceMode);
    }

    this.buttons.forEach((btn, cmd) => {
      if (cmd !== "toggleSource") {
        btn.disabled = this.isSourceMode;
      }
    });
    if (this.blockSelect) {
      this.blockSelect.disabled = this.isSourceMode;
    }

    this.syncToTextarea();
    this.updateStats();
  }

  updateToolbarState() {
    if (this.isSourceMode) return;

    const statefulCommands = [
      "bold",
      "italic",
      "underline",
      "strikeThrough",
      "insertUnorderedList",
      "insertOrderedList",
      "justifyLeft",
      "justifyCenter",
      "justifyRight",
      "justifyFull",
    ];

    statefulCommands.forEach((cmd) => {
      const btn = this.buttons.get(cmd);
      if (!btn) return;
      try {
        btn.classList.toggle("is-active", document.queryCommandState(cmd));
      } catch {
        btn.classList.remove("is-active");
      }
    });

    if (this.blockSelect) {
      try {
        const block = (document.queryCommandValue("formatBlock") || "P")
          .replace(/[<>]/g, "")
          .toUpperCase();
        const exists = Array.from(this.blockSelect.options).some(
          (opt) => opt.value === block
        );
        this.blockSelect.value = exists ? block : "P";
      } catch {
        this.blockSelect.value = "P";
      }
    }
  }

  syncToTextarea() {
    this.textarea.value = this.isSourceMode
      ? this.sourceArea.value
      : this.content.innerHTML;
  }

  updateStats() {
    const text = (
      this.isSourceMode ? this.sourceArea.value : this.content.innerText || ""
    ).trim();
    const words = text ? text.split(/\s+/).length : 0;
    const chars = text.length;
    this.statsEl.textContent = `${words} ${words === 1 ? "word" : "words"} · ${chars} ${chars === 1 ? "character" : "characters"}`;
  }

  getHTML() {
    this.syncToTextarea();
    return this.textarea.value;
  }

  setHTML(html) {
    this.content.innerHTML = html;
    this.sourceArea.value = html;
    this.syncToTextarea();
    this.updateStats();
  }

  static initAll(selector = "textarea[data-richtext]") {
    document.querySelectorAll(selector).forEach((el) => new RichText(el));
  }
}

window.RichText = RichText;

document.addEventListener("DOMContentLoaded", () => {
  RichText.initAll();
});

export default RichText;
