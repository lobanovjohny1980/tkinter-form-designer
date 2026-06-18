(function () {
  "use strict";
  const vscode = acquireVsCodeApi();

  // ---------------------------------------------------------------------------
  // Реестр виджетов: свойства (схема для инспектора) и доступные события.
  // ---------------------------------------------------------------------------
  // Типы полей: text, number, color, bool, select, multiline, list
  const COMMON_PROPS = [
    { key: "background", label: "Цвет фона", type: "color" },
    { key: "foreground", label: "Цвет текста", type: "color" },
    { key: "fontFamily", label: "Шрифт", type: "select", options: ["", "Arial", "Helvetica", "Times New Roman", "Courier New", "Verdana", "Tahoma", "Segoe UI"] },
    { key: "fontSize", label: "Размер шрифта", type: "number" },
    { key: "bold", label: "Жирный", type: "bool" },
    { key: "italic", label: "Курсив", type: "bool" },
    { key: "state", label: "Состояние", type: "select", options: ["normal", "disabled", "readonly"] },
    { key: "cursor", label: "Курсор", type: "select", options: ["", "arrow", "hand2", "watch", "xterm", "crosshair"] },
  ];

  const RELIEF = ["flat", "raised", "sunken", "groove", "ridge", "solid"];

  const WIDGETS = {
    Label: {
      icon: "🏷", label: "Label", ttk: false,
      defaults: { text: "Label", w: 80, h: 24, anchor: "w", justify: "left", relief: "flat", borderwidth: 0 },
      props: [
        { key: "text", label: "Текст", type: "text" },
        { key: "anchor", label: "Выравнивание", type: "select", options: ["nw", "n", "ne", "w", "center", "e", "sw", "s", "se"] },
        { key: "justify", label: "Justify", type: "select", options: ["left", "center", "right"] },
        { key: "relief", label: "Рамка", type: "select", options: RELIEF },
        { key: "borderwidth", label: "Толщина рамки", type: "number" },
      ],
      events: ["<Button-1>", "<Double-Button-1>", "<Enter>", "<Leave>"],
    },
    Button: {
      icon: "🔘", label: "Button", ttk: false,
      defaults: { text: "Button", w: 90, h: 30, relief: "raised", borderwidth: 1, accent: false },
      props: [
        { key: "text", label: "Текст", type: "text" },
        { key: "accent", label: "Акцентная", type: "bool" },
        { key: "relief", label: "Рамка", type: "select", options: RELIEF },
        { key: "borderwidth", label: "Толщина рамки", type: "number" },
      ],
      command: true,
      events: ["<Button-1>", "<Return>", "<Enter>", "<Leave>"],
    },
    Entry: {
      icon: "📝", label: "Entry", ttk: false,
      defaults: { text: "", w: 140, h: 24, justify: "left", show: "" },
      props: [
        { key: "text", label: "Текст", type: "text" },
        { key: "justify", label: "Justify", type: "select", options: ["left", "center", "right"] },
        { key: "show", label: "Маска (пароль)", type: "text" },
      ],
      events: ["<Return>", "<KeyRelease>", "<FocusIn>", "<FocusOut>"],
    },
    Text: {
      icon: "📄", label: "Text (многострочный)", ttk: false,
      defaults: { text: "", w: 200, h: 90, wrap: "word" },
      props: [
        { key: "text", label: "Содержимое", type: "multiline" },
        { key: "wrap", label: "Перенос", type: "select", options: ["word", "char", "none"] },
      ],
      events: ["<KeyRelease>", "<FocusIn>", "<FocusOut>"],
    },
    Checkbutton: {
      icon: "☑", label: "Checkbutton", ttk: false,
      defaults: { text: "Check", w: 110, h: 24, checked: false },
      props: [
        { key: "text", label: "Текст", type: "text" },
        { key: "checked", label: "Отмечен", type: "bool" },
      ],
      variable: "bool",
      command: true,
      events: ["<Button-1>", "<Enter>", "<Leave>"],
    },
    Radiobutton: {
      icon: "🔵", label: "Radiobutton", ttk: false,
      defaults: { text: "Radio", w: 110, h: 24, value: "1", group: "var_group" },
      props: [
        { key: "text", label: "Текст", type: "text" },
        { key: "group", label: "Группа (var)", type: "text" },
        { key: "value", label: "Значение", type: "text" },
      ],
      command: true,
      events: ["<Button-1>"],
    },
    Listbox: {
      icon: "📋", label: "Listbox", ttk: false,
      defaults: { items: "Элемент 1\nЭлемент 2\nЭлемент 3", w: 160, h: 100, selectmode: "browse" },
      props: [
        { key: "items", label: "Элементы", type: "multiline" },
        { key: "selectmode", label: "Выбор", type: "select", options: ["browse", "single", "multiple", "extended"] },
      ],
      events: ["<<ListboxSelect>>", "<Double-Button-1>"],
    },
    Combobox: {
      icon: "🔽", label: "Combobox", ttk: true,
      defaults: { items: "Один\nДва\nТри", text: "", w: 150, h: 26 },
      props: [
        { key: "items", label: "Значения", type: "multiline" },
        { key: "text", label: "Текущее", type: "text" },
      ],
      events: ["<<ComboboxSelected>>", "<Return>"],
    },
    Spinbox: {
      icon: "🔢", label: "Spinbox", ttk: false,
      defaults: { from: 0, to: 100, increment: 1, w: 100, h: 24 },
      props: [
        { key: "from", label: "От", type: "number" },
        { key: "to", label: "До", type: "number" },
        { key: "increment", label: "Шаг", type: "number" },
      ],
      command: true,
      events: ["<KeyRelease>"],
    },
    Scale: {
      icon: "🎚", label: "Scale (ползунок)", ttk: false,
      defaults: { from: 0, to: 100, orient: "horizontal", w: 160, h: 45 },
      props: [
        { key: "from", label: "От", type: "number" },
        { key: "to", label: "До", type: "number" },
        { key: "orient", label: "Ориентация", type: "select", options: ["horizontal", "vertical"] },
      ],
      command: true,
      events: [],
    },
    Progressbar: {
      icon: "📊", label: "Progressbar", ttk: true,
      defaults: { orient: "horizontal", mode: "determinate", value: 40, maximum: 100, w: 180, h: 22 },
      props: [
        { key: "orient", label: "Ориентация", type: "select", options: ["horizontal", "vertical"] },
        { key: "mode", label: "Режим", type: "select", options: ["determinate", "indeterminate"] },
        { key: "value", label: "Значение", type: "number" },
        { key: "maximum", label: "Максимум", type: "number" },
      ],
      events: [],
    },
    Frame: {
      icon: "🔳", label: "Frame", ttk: false,
      defaults: { w: 180, h: 120, relief: "groove", borderwidth: 2 },
      props: [
        { key: "relief", label: "Рамка", type: "select", options: RELIEF },
        { key: "borderwidth", label: "Толщина рамки", type: "number" },
      ],
      events: ["<Button-1>"],
    },
    LabelFrame: {
      icon: "🗂", label: "LabelFrame", ttk: false,
      defaults: { text: "Группа", w: 180, h: 120, relief: "groove", borderwidth: 2 },
      props: [
        { key: "text", label: "Заголовок", type: "text" },
        { key: "relief", label: "Рамка", type: "select", options: RELIEF },
        { key: "borderwidth", label: "Толщина рамки", type: "number" },
      ],
      events: [],
    },
    Canvas: {
      icon: "🖼", label: "Canvas", ttk: false,
      defaults: { w: 200, h: 150 },
      props: [],
      events: ["<Button-1>", "<B1-Motion>", "<ButtonRelease-1>"],
    },
  };

  // ---------------------------------------------------------------------------
  // Состояние документа
  // ---------------------------------------------------------------------------
  const DEFAULT_FORM = {
    title: "MyForm", className: "Application", width: 480, height: 360,
    background: "#f5f6f8", resizable: true,
    theme: "modern", accent: "#2680eb", menu: "",
  };

  function newFormObj(title) {
    return {
      form: Object.assign({}, DEFAULT_FORM, { title: title || "Form1", className: classFromTitle(title || "Form1") }),
      elements: [],
      counter: {},
    };
  }
  function classFromTitle(t) {
    const c = String(t || "").replace(/[^A-Za-z0-9_]/g, "");
    return /^[A-Za-z_]/.test(c) ? c : "Form";
  }

  // Проект = несколько форм (окон).
  let project = { version: 2, forms: [newFormObj("Form1")], active: 0 };
  let model = project.forms[0];   // активная форма: { form, elements, counter }
  let selectedId = null;
  let editorMode = false;     // открыт как файл .tkform.json в кастомном редакторе
  let applyingRemote = false; // идёт применение содержимого документа -> не эхоить обратно
  let dirty = false;          // есть несохранённые изменения

  function nextName(type) {
    model.counter[type] = (model.counter[type] || 0) + 1;
    return type.toLowerCase() + model.counter[type];
  }

  function setActiveForm(i) {
    project.active = Math.max(0, Math.min(i, project.forms.length - 1));
    model = project.forms[project.active];
    selectedId = null;
    formOffset = { x: 0, y: 0 };
    render();
  }
  function addForm() {
    let n = project.forms.length + 1;
    const existing = new Set(project.forms.map((fo) => fo.form.title));
    let title = "Form" + n;
    while (existing.has(title)) { n++; title = "Form" + n; }
    project.forms.push(newFormObj(title));
    setActiveForm(project.forms.length - 1);
    persist();
    status("Добавлена форма " + title);
  }
  function deleteForm(i) {
    if (project.forms.length <= 1) { status("Нельзя удалить единственную форму"); return; }
    const title = project.forms[i].form.title;
    project.forms.splice(i, 1);
    if (project.active >= project.forms.length) project.active = project.forms.length - 1;
    setActiveForm(project.active);
    persist();
    status("Удалена форма " + title);
  }

  function genId() {
    return "el_" + Math.random().toString(36).slice(2, 9);
  }

  // ---------------------------------------------------------------------------
  // Палитра
  // ---------------------------------------------------------------------------
  const paletteList = document.getElementById("paletteList");
  Object.keys(WIDGETS).forEach((type) => {
    const def = WIDGETS[type];
    const item = document.createElement("div");
    item.className = "pal-item";
    item.draggable = true;
    item.dataset.type = type;
    item.innerHTML = `<span class="ico">${def.icon}</span><span>${def.label}</span>`;
    item.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("widget-type", type);
      e.dataTransfer.effectAllowed = "copy";
    });
    paletteList.appendChild(item);
  });

  // ---------------------------------------------------------------------------
  // Холст: drop, выбор, перетаскивание, ресайз
  // ---------------------------------------------------------------------------
  const canvas = document.getElementById("canvas");
  const formArea = document.getElementById("formArea");
  const formWrap = document.getElementById("formWrap");
  const formTitleText = document.getElementById("formTitleText");
  const statusEl = document.getElementById("status");

  // Маркеры изменения размера (8 направлений)
  const HANDLE_DIRS = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
  const MIN_W = 16, MIN_H = 12;          // минимум для элементов
  const MIN_FW = 100, MIN_FH = 80;       // минимум для формы

  // Косметический сдвиг превью формы (чтобы при ресайзе слева/сверху
  // противоположный край оставался на месте). В модель не сохраняется.
  let formOffset = { x: 0, y: 0 };
  function applyFormOffset() {
    formWrap.style.transform =
      formOffset.x || formOffset.y ? `translate(${formOffset.x}px, ${formOffset.y}px)` : "";
  }
  function applyFormStyle() {
    canvas.style.width = model.form.width + "px";
    canvas.style.height = model.form.height + "px";
    canvas.style.background = model.form.background || "#f5f6f8";
    formTitleText.textContent = model.form.title;
  }
  function updateFormFields() {
    const fw = document.querySelector('[data-prop="fw"]');
    const fh = document.querySelector('[data-prop="fh"]');
    if (fw) fw.value = model.form.width;
    if (fh) fh.value = model.form.height;
  }

  function status(text) { statusEl.textContent = text; }

  formArea.addEventListener("dragover", (e) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; });
  formArea.addEventListener("drop", (e) => {
    e.preventDefault();
    const type = e.dataTransfer.getData("widget-type");
    if (!type || !WIDGETS[type]) return;
    const rect = formArea.getBoundingClientRect();
    let x = Math.round((e.clientX - rect.left) / 5) * 5;
    let y = Math.round((e.clientY - rect.top) / 5) * 5;
    addElement(type, x, y);
  });

  function addElement(type, x, y) {
    const def = WIDGETS[type];
    const el = {
      id: genId(),
      type,
      name: nextName(type),
      x: Math.max(0, x), y: Math.max(0, y),
      props: Object.assign(
        { background: "", foreground: "", fontFamily: "", fontSize: "", bold: false, italic: false, state: "normal", cursor: "" },
        JSON.parse(JSON.stringify(def.defaults))
      ),
      command: "",
      events: {},
    };
    model.elements.push(el);
    selectedId = el.id;
    render();
    persist();
    status("Добавлен " + el.name);
  }

  function getEl(id) { return model.elements.find((e) => e.id === id); }

  // --- Перетаскивание и изменение размера элементов ---
  const round5 = (v) => Math.round(v / 5) * 5;
  let drag = null;       // перетаскивание/ресайз элемента
  let formDrag = null;   // ресайз формы

  formArea.addEventListener("mousedown", (e) => {
    const node = e.target.closest(".w");
    if (!node) { return; }
    const el = getEl(node.dataset.id);
    if (!el) return;
    selectedId = el.id;
    renderInspector();
    highlightSelection();

    if (e.target.classList.contains("handle")) {
      drag = {
        mode: "resize", dir: e.target.dataset.dir, el,
        startX: e.clientX, startY: e.clientY,
        ox: el.x, oy: el.y, ow: el.props.w, oh: el.props.h,
      };
    } else {
      drag = { mode: "move", el, startX: e.clientX, startY: e.clientY, ox: el.x, oy: el.y };
    }
    e.preventDefault();
  });

  window.addEventListener("mousemove", (e) => {
    // Ресайз формы
    if (formDrag) {
      const dx = e.clientX - formDrag.startX;
      const dy = e.clientY - formDrag.startY;
      const d = formDrag.dir;
      let nw = formDrag.ow, nh = formDrag.oh;
      let offX = formDrag.offX, offY = formDrag.offY;
      if (d.includes("e")) nw = formDrag.ow + dx;
      if (d.includes("w")) nw = formDrag.ow - dx;
      if (d.includes("s")) nh = formDrag.oh + dy;
      if (d.includes("n")) nh = formDrag.oh - dy;
      nw = Math.max(MIN_FW, round5(nw));
      nh = Math.max(MIN_FH, round5(nh));
      // Держим противоположный край на месте при тяге за лево/верх
      if (d.includes("w")) offX = formDrag.offX + (formDrag.ow - nw);
      if (d.includes("n")) offY = formDrag.offY + (formDrag.oh - nh);
      model.form.width = nw;
      model.form.height = nh;
      formOffset.x = offX;
      formOffset.y = offY;
      applyFormStyle();
      applyFormOffset();
      updateFormFields();
      status("Форма: " + nw + "×" + nh);
      return;
    }

    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (drag.mode === "move") {
      drag.el.x = Math.max(0, round5(drag.ox + dx));
      drag.el.y = Math.max(0, round5(drag.oy + dy));
    } else {
      const d = drag.dir;
      let left = drag.ox, top = drag.oy;
      let right = drag.ox + drag.ow, bottom = drag.oy + drag.oh;
      if (d.includes("e")) right = drag.ox + drag.ow + dx;
      if (d.includes("w")) left = drag.ox + dx;
      if (d.includes("s")) bottom = drag.oy + drag.oh + dy;
      if (d.includes("n")) top = drag.oy + dy;
      left = round5(left); top = round5(top);
      right = round5(right); bottom = round5(bottom);
      if (right - left < MIN_W) { if (d.includes("w")) left = right - MIN_W; else right = left + MIN_W; }
      if (bottom - top < MIN_H) { if (d.includes("n")) top = bottom - MIN_H; else bottom = top + MIN_H; }
      if (left < 0) left = 0;
      if (top < 0) top = 0;
      drag.el.x = left;
      drag.el.y = top;
      drag.el.props.w = right - left;
      drag.el.props.h = bottom - top;
    }
    applyNodeStyle(drag.el);
    updatePosFields(drag.el);
    status(drag.el.name + ": " + drag.el.x + "," + drag.el.y + " · " + drag.el.props.w + "×" + drag.el.props.h);
  });

  window.addEventListener("mouseup", () => {
    if (formDrag) { persist(); formDrag = null; }
    if (drag) { persist(); drag = null; }
  });

  canvas.addEventListener("mousedown", (e) => {
    const fh = e.target.closest(".form-handle");
    if (fh) {
      selectedId = null;
      renderInspector();
      highlightSelection();
      formDrag = {
        dir: fh.dataset.dir,
        startX: e.clientX, startY: e.clientY,
        ow: model.form.width, oh: model.form.height,
        offX: formOffset.x, offY: formOffset.y,
      };
      e.preventDefault();
      return;
    }
    if (e.target === canvas || e.target === formArea || e.target.id === "formTitleBar" || e.target.id === "formTitleText") {
      selectedId = null;
      renderInspector();
      highlightSelection();
    }
  });

  canvas.addEventListener("keydown", (e) => {
    if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
      deleteElement(selectedId);
    }
  });

  function deleteElement(id) {
    model.elements = model.elements.filter((e) => e.id !== id);
    if (selectedId === id) selectedId = null;
    render();
    persist();
  }

  // ---------------------------------------------------------------------------
  // Рендеринг
  // ---------------------------------------------------------------------------
  function cssColor(c) { return c && c.trim() ? c : null; }

  function applyNodeStyle(el) {
    const node = document.querySelector(`.w[data-id="${el.id}"]`);
    if (!node) return;
    const p = el.props;
    node.style.left = el.x + "px";
    node.style.top = el.y + "px";
    node.style.width = p.w + "px";
    node.style.height = p.h + "px";
    const accentBtn = el.type === "Button" && p.accent;
    if (accentBtn) {
      node.style.background = model.form.accent || "#2680eb";
      node.style.color = cssColor(p.foreground) || "#ffffff";
    } else {
      node.style.background = cssColor(p.background) || "";
      node.style.color = cssColor(p.foreground) || "";
    }
    node.classList.toggle("accent", !!accentBtn);
    node.style.fontFamily = p.fontFamily || "";
    node.style.fontSize = p.fontSize ? p.fontSize + "px" : "";
    node.style.fontWeight = p.bold ? "bold" : "";
    node.style.fontStyle = p.italic ? "italic" : "";
    node.style.opacity = p.state === "disabled" ? ".55" : "1";

    // Текст-представление
    const labelText = nodeText(el);
    const txt = node.querySelector(".wtext");
    if (txt) txt.textContent = labelText;
  }

  function nodeText(el) {
    const p = el.props;
    switch (el.type) {
      case "Listbox": return (p.items || "").split("\n").slice(0, 6).join("\n");
      case "Combobox": return p.text || (p.items || "").split("\n")[0] || "";
      case "Entry": return p.show ? "•".repeat(Math.min((p.text || "").length || 5, 12)) : (p.text || "");
      case "Spinbox": return String(p.from ?? 0);
      case "Scale": return "";
      case "Progressbar": return "";
      case "Canvas": return "Canvas";
      case "Frame": return "";
      case "LabelFrame": return p.text || "";
      default: return p.text != null ? p.text : "";
    }
  }

  function render() {
    formArea.innerHTML = "";
    model.elements.forEach((el) => {
      const node = document.createElement("div");
      node.className = "w w-" + el.type;
      node.dataset.id = el.id;
      const span = document.createElement("span");
      span.className = "wtext";
      node.appendChild(span);
      HANDLE_DIRS.forEach((dir) => {
        const h = document.createElement("div");
        h.className = "handle " + dir;
        h.dataset.dir = dir;
        node.appendChild(h);
      });
      formArea.appendChild(node);
      applyNodeStyle(el);
    });
    // Форма
    document.body.classList.toggle("classic-theme", model.form.theme === "classic");
    document.documentElement.style.setProperty("--form-accent", model.form.accent || "#2680eb");
    applyFormStyle();
    applyFormOffset();
    highlightSelection();
    renderInspector();
    renderFormTabs();
  }

  // Вкладки форм проекта
  const formTabsEl = document.getElementById("formTabs");
  function renderFormTabs() {
    if (!formTabsEl) return;
    formTabsEl.innerHTML = "";
    const dups = new Set(duplicateTitles().map((t) => t.toLowerCase()));
    project.forms.forEach((fo, i) => {
      const tab = document.createElement("div");
      const title = fo.form.title || "(без имени)";
      const bad = !fo.form.title || !fo.form.title.trim() || dups.has((fo.form.title || "").trim().toLowerCase());
      tab.className = "form-tab" + (i === project.active ? " active" : "") + (bad ? " dup" : "");
      tab.title = bad ? "Имя формы должно быть непустым и уникальным" : title;
      const label = document.createElement("span");
      label.className = "ft-label";
      label.textContent = title;
      tab.appendChild(label);
      if (project.forms.length > 1) {
        const x = document.createElement("span");
        x.className = "ft-close";
        x.textContent = "✕";
        x.title = "Удалить форму";
        x.addEventListener("click", (e) => { e.stopPropagation(); deleteForm(i); });
        tab.appendChild(x);
      }
      tab.addEventListener("click", () => { if (i !== project.active) setActiveForm(i); });
      formTabsEl.appendChild(tab);
    });
    const add = document.createElement("div");
    add.className = "form-tab add";
    add.textContent = "+";
    add.title = "Добавить форму";
    add.addEventListener("click", addForm);
    formTabsEl.appendChild(add);
  }

  function highlightSelection() {
    document.querySelectorAll(".w").forEach((n) => n.classList.toggle("selected", n.dataset.id === selectedId));
    renderTree();
  }

  function updatePosFields(el) {
    const fx = document.querySelector('[data-prop="x"]');
    const fy = document.querySelector('[data-prop="y"]');
    const fw = document.querySelector('[data-prop="w"]');
    const fh = document.querySelector('[data-prop="h"]');
    if (fx) fx.value = el.x;
    if (fy) fy.value = el.y;
    if (fw) fw.value = el.props.w;
    if (fh) fh.value = el.props.h;
  }

  // ---------------------------------------------------------------------------
  // Инспектор: свойства / события / дерево
  // ---------------------------------------------------------------------------
  const tabProps = document.getElementById("tab-props");
  const tabEvents = document.getElementById("tab-events");
  const tabTree = document.getElementById("tab-tree");

  function renderInspector() {
    renderProps();
    renderEvents();
    renderTree();
  }

  function row(label, ctl) {
    const r = document.createElement("div");
    r.className = "prop-row";
    const l = document.createElement("label");
    l.textContent = label;
    const c = document.createElement("div");
    c.className = "ctl";
    c.appendChild(ctl);
    r.appendChild(l);
    r.appendChild(c);
    return r;
  }

  function groupTitle(text) {
    const d = document.createElement("div");
    d.className = "prop-group-title";
    d.textContent = text;
    return d;
  }

  function makeField(field, value, onChange, propTag) {
    let input;
    switch (field.type) {
      case "bool":
        input = document.createElement("input");
        input.type = "checkbox";
        input.checked = !!value;
        input.addEventListener("change", () => onChange(input.checked));
        break;
      case "number":
        input = document.createElement("input");
        input.type = "number";
        input.value = value ?? "";
        input.addEventListener("input", () => onChange(input.value === "" ? "" : Number(input.value)));
        break;
      case "select":
        input = document.createElement("select");
        field.options.forEach((o) => {
          const opt = document.createElement("option");
          opt.value = o; opt.textContent = o === "" ? "(нет)" : o;
          if (String(value) === String(o)) opt.selected = true;
          input.appendChild(opt);
        });
        input.addEventListener("change", () => onChange(input.value));
        break;
      case "multiline":
        input = document.createElement("textarea");
        input.value = value ?? "";
        input.addEventListener("input", () => onChange(input.value));
        break;
      case "color": {
        const wrap = document.createElement("div");
        wrap.className = "colorwrap";
        const picker = document.createElement("input");
        picker.type = "color";
        picker.value = /^#([0-9a-f]{6})$/i.test(value || "") ? value : "#f0f0f0";
        const text = document.createElement("input");
        text.type = "text";
        text.placeholder = "(не задан)";
        text.value = value || "";
        picker.addEventListener("input", () => { text.value = picker.value; onChange(picker.value); });
        text.addEventListener("input", () => onChange(text.value));
        wrap.appendChild(picker);
        wrap.appendChild(text);
        if (propTag) text.dataset.prop = propTag;
        return wrap;
      }
      default:
        input = document.createElement("input");
        input.type = "text";
        input.value = value ?? "";
        input.addEventListener("input", () => onChange(input.value));
    }
    if (propTag) input.dataset.prop = propTag;
    return input;
  }

  function renderProps() {
    tabProps.innerHTML = "";
    if (!selectedId) {
      // Свойства формы
      tabProps.appendChild(groupTitle("Форма"));
      const f = model.form;
      tabProps.appendChild(row("Заголовок", makeField({ type: "text" }, f.title, (v) => { f.title = v; formTitleText.textContent = v; renderFormTabs(); persist(); })));
      tabProps.appendChild(row("Имя класса", makeField({ type: "text" }, f.className, (v) => { f.className = v; persist(); })));
      tabProps.appendChild(row("Ширина", makeField({ type: "number" }, f.width, (v) => { f.width = v || MIN_FW; applyFormStyle(); persist(); }, "fw")));
      tabProps.appendChild(row("Высота", makeField({ type: "number" }, f.height, (v) => { f.height = v || MIN_FH; applyFormStyle(); persist(); }, "fh")));
      tabProps.appendChild(row("Цвет фона", makeField({ type: "color" }, f.background, (v) => { f.background = v; render(); persist(); })));
      tabProps.appendChild(row("Изменять размер", makeField({ type: "bool" }, f.resizable, (v) => { f.resizable = v; persist(); })));

      tabProps.appendChild(groupTitle("Оформление"));
      tabProps.appendChild(row("Дизайн", makeField(
        { type: "select", options: ["modern", "classic"] }, f.theme,
        (v) => { f.theme = v; document.body.classList.toggle("classic-theme", v === "classic"); render(); persist(); }
      )));
      tabProps.appendChild(row("Акцентный цвет", makeField({ type: "color" }, f.accent, (v) => { f.accent = v; render(); persist(); })));

      tabProps.appendChild(groupTitle("Меню (по строке на пункт)"));
      tabProps.appendChild(row("Меню", makeField(
        { type: "multiline" }, f.menu,
        (v) => { f.menu = v; persist(); }
      )));
      const mh = document.createElement("div");
      mh.className = "hint"; mh.style.textAlign = "left";
      mh.textContent = "Формат: Файл | Создать=on_new; -; Выход=on_exit";
      tabProps.appendChild(mh);
      return;
    }
    const el = getEl(selectedId);
    if (!el) return;
    const def = WIDGETS[el.type];

    tabProps.appendChild(groupTitle(el.type));
    tabProps.appendChild(row("Имя (name)", makeField({ type: "text" }, el.name, (v) => { el.name = v || el.name; persist(); renderTree(); })));

    // Геометрия
    tabProps.appendChild(groupTitle("Положение и размер"));
    tabProps.appendChild(row("X", makeField({ type: "number" }, el.x, (v) => { el.x = v || 0; applyNodeStyle(el); persist(); }, "x")));
    tabProps.appendChild(row("Y", makeField({ type: "number" }, el.y, (v) => { el.y = v || 0; applyNodeStyle(el); persist(); }, "y")));
    tabProps.appendChild(row("Ширина", makeField({ type: "number" }, el.props.w, (v) => { el.props.w = v || 16; applyNodeStyle(el); persist(); }, "w")));
    tabProps.appendChild(row("Высота", makeField({ type: "number" }, el.props.h, (v) => { el.props.h = v || 12; applyNodeStyle(el); persist(); }, "h")));

    // Специфичные свойства
    if (def.props.length) {
      tabProps.appendChild(groupTitle("Свойства элемента"));
      def.props.forEach((field) => {
        tabProps.appendChild(row(field.label, makeField(field, el.props[field.key], (v) => {
          el.props[field.key] = v; applyNodeStyle(el); persist();
        })));
      });
    }

    // Внешний вид (общие)
    tabProps.appendChild(groupTitle("Оформление"));
    COMMON_PROPS.forEach((field) => {
      tabProps.appendChild(row(field.label, makeField(field, el.props[field.key], (v) => {
        el.props[field.key] = v; applyNodeStyle(el); persist();
      })));
    });
  }

  // Имя обработчика по умолчанию: <имя элемента>_<событие>.
  function defaultHandlerName(el, token) {
    const raw = token === "command" ? "command" : String(token).replace(/[<>]/g, "");
    const evslug = slugId(raw, "evt").toLowerCase();
    return slugId(el.name, "w") + "_" + evslug;
  }

  // Поле события: при клике, если обработчик не задан — создаётся имя
  // автоматически (пустой метод сгенерируется в Python при выгрузке).
  function makeEventField(value, onChange, genDefault) {
    const input = document.createElement("input");
    input.type = "text";
    input.value = value || "";
    input.placeholder = "кликните — создать обработчик";
    input.addEventListener("focus", () => {
      if (!input.value.trim()) {
        const name = genDefault();
        input.value = name;
        onChange(name);
        input.select();
      }
    });
    input.addEventListener("input", () => onChange(input.value));
    return input;
  }

  function renderEvents() {
    tabEvents.innerHTML = "";
    if (!selectedId) {
      tabEvents.innerHTML = '<div class="hint">Выберите элемент, чтобы задать обработчики событий.</div>';
      return;
    }
    const el = getEl(selectedId);
    const def = WIDGETS[el.type];

    if (def.command) {
      tabEvents.appendChild(groupTitle("command"));
      tabEvents.appendChild(row("Обработчик", makeEventField(
        el.command,
        (v) => { el.command = v; persist(); },
        () => defaultHandlerName(el, "command")
      )));
      const hint = document.createElement("div");
      hint.className = "hint";
      hint.style.textAlign = "left";
      hint.textContent = "Кликните по полю — если обработчика нет, он создастся автоматически.";
      tabEvents.appendChild(hint);
    }

    if (def.events && def.events.length) {
      tabEvents.appendChild(groupTitle("bind — привязка событий"));
      def.events.forEach((ev) => {
        tabEvents.appendChild(row(ev, makeEventField(
          el.events[ev] || "",
          (v) => { if (v) el.events[ev] = v; else delete el.events[ev]; persist(); },
          () => defaultHandlerName(el, ev)
        )));
      });
    }

    if (!def.command && (!def.events || !def.events.length)) {
      tabEvents.innerHTML = '<div class="hint">У этого элемента нет настраиваемых событий.</div>';
    }
  }

  function renderTree() {
    tabTree.innerHTML = "";
    if (!model.elements.length) {
      tabTree.innerHTML = '<div class="hint">Перетащите элементы из палитры на форму.</div>';
      return;
    }
    const formItem = document.createElement("div");
    formItem.className = "tree-item" + (selectedId === null ? " sel" : "");
    formItem.innerHTML = `<span>🪟</span><span>${escapeHtml(model.form.className)} (форма)</span>`;
    formItem.addEventListener("click", () => { selectedId = null; renderInspector(); highlightSelection(); });
    tabTree.appendChild(formItem);

    model.elements.forEach((el) => {
      const item = document.createElement("div");
      item.className = "tree-item" + (el.id === selectedId ? " sel" : "");
      item.innerHTML = `<span style="margin-left:14px">${WIDGETS[el.type].icon}</span><span>${escapeHtml(el.name)}</span><span class="del" title="Удалить">✕</span>`;
      item.addEventListener("click", (e) => {
        if (e.target.classList.contains("del")) { deleteElement(el.id); return; }
        selectedId = el.id; renderInspector(); highlightSelection();
      });
      tabTree.appendChild(item);
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  // Вкладки
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".tabpane").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById("tab-" + tab.dataset.tab).classList.add("active");
    });
  });

  // ---------------------------------------------------------------------------
  // Генерация Python-кода
  // ---------------------------------------------------------------------------
  function pyStr(s) {
    return '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\t/g, "\\t") + '"';
  }

  function fontTuple(p) {
    if (!p.fontFamily && !p.fontSize && !p.bold && !p.italic) return null;
    const fam = p.fontFamily || "TkDefaultFont";
    const size = p.fontSize || 10;
    const styles = [];
    if (p.bold) styles.push("bold");
    if (p.italic) styles.push("italic");
    let t = `(${pyStr(fam)}, ${size}`;
    if (styles.length) t += `, ${pyStr(styles.join(" "))}`;
    t += ")";
    return t;
  }

  function slugId(s, fallback) {
    let r = String(s == null ? "" : s).trim().replace(/[^A-Za-z0-9_]/g, "_");
    if (!r || /^[0-9]/.test(r)) r = (fallback || "item") + (r ? "_" + r : "");
    return r;
  }
  function num(v, d) {
    return (v === "" || v == null || isNaN(Number(v))) ? d : Number(v);
  }
  function isModern() { return model.form.theme !== "classic"; }

  const MODERN_TTK = { Label: 1, Button: 1, Entry: 1, Checkbutton: 1, Radiobutton: 1, Spinbox: 1, Scale: 1, Frame: 1, LabelFrame: 1, Combobox: 1, Progressbar: 1 };
  const TTK_STYLE_BASE = { Label: "TLabel", Button: "TButton", Entry: "TEntry", Checkbutton: "TCheckbutton", Radiobutton: "TRadiobutton", Combobox: "TCombobox", Spinbox: "TSpinbox", Frame: "TFrame" };

  function isTtk(el) {
    if (el.type === "Combobox" || el.type === "Progressbar") return true; // нет tk-аналога
    return isModern() && !!MODERN_TTK[el.type];
  }
  function groupVar(p) { return slugId(p.group || "var_group", "group"); }

  // Вложенность: для каждого элемента ищем наименьший контейнер, целиком его содержащий.
  function buildParentMap() {
    const map = {};
    model.elements.forEach((el) => {
      let best = null, bestArea = Infinity;
      model.elements.forEach((c) => {
        if (c === el || (c.type !== "Frame" && c.type !== "LabelFrame")) return;
        const cw = c.props.w, ch = c.props.h;
        if (c.x <= el.x && c.y <= el.y && (el.x + el.props.w) <= (c.x + cw) && (el.y + el.props.h) <= (c.y + ch)) {
          const area = cw * ch;
          if (area < bestArea) { best = c; bestArea = area; }
        }
      });
      map[el.id] = best;
    });
    // разрываем возможные циклы
    model.elements.forEach((el) => {
      const seen = new Set([el.id]);
      let p = map[el.id];
      while (p) { if (seen.has(p.id)) { map[el.id] = null; break; } seen.add(p.id); p = map[p.id]; }
    });
    return map;
  }
  function nestDepth(el, map) {
    let d = 0, p = map[el.id], g = 0;
    while (p && g++ < 200) { d++; p = map[p.id]; }
    return d;
  }

  function parseMenu(text) {
    const menus = [];
    (text || "").split("\n").forEach((line) => {
      line = line.trim();
      if (!line) return;
      const bar = line.indexOf("|");
      const label = (bar >= 0 ? line.slice(0, bar) : line).trim();
      const rest = bar >= 0 ? line.slice(bar + 1).trim() : "";
      if (!label) return;
      const items = [];
      rest.split(";").forEach((tok) => {
        tok = tok.trim();
        if (!tok) return;
        if (tok === "-") { items.push({ sep: true }); return; }
        const eq = tok.indexOf("=");
        const itLabel = (eq >= 0 ? tok.slice(0, eq) : tok).trim();
        let handler = eq >= 0 ? tok.slice(eq + 1).trim() : "";
        if (!handler) handler = "on_" + slugId(itLabel, "menu").toLowerCase();
        items.push({ label: itLabel, handler });
      });
      menus.push({ label, items });
    });
    return menus;
  }

  // Функциональные/структурные опции конструктора (без оформления).
  function structuralOptions(el, ttk) {
    const p = el.props;
    const o = [];
    switch (el.type) {
      case "Label":
        o.push(`text=${pyStr(p.text || "")}`);
        if (p.anchor) o.push(`anchor=${pyStr(p.anchor)}`);
        if (p.justify) o.push(`justify=${pyStr(p.justify)}`);
        if (p.relief && p.relief !== "flat") o.push(`relief=${pyStr(p.relief)}`);
        if (p.borderwidth) o.push(`borderwidth=${num(p.borderwidth, 0)}`);
        break;
      case "Button":
        o.push(`text=${pyStr(p.text || "")}`);
        if (!ttk) {
          if (p.relief && p.relief !== "raised") o.push(`relief=${pyStr(p.relief)}`);
          if (p.borderwidth != null && p.borderwidth !== 1) o.push(`borderwidth=${num(p.borderwidth, 1)}`);
        }
        break;
      case "Entry":
        if (p.justify && p.justify !== "left") o.push(`justify=${pyStr(p.justify)}`);
        if (p.show) o.push(`show=${pyStr(p.show)}`);
        break;
      case "Text":
        if (p.wrap) o.push(`wrap=${pyStr(p.wrap)}`);
        break;
      case "Checkbutton":
        o.push(`text=${pyStr(p.text || "")}`, `variable=self.${el.name}_var`);
        break;
      case "Radiobutton":
        o.push(`text=${pyStr(p.text || "")}`, `variable=self.${groupVar(p)}`, `value=${pyStr(p.value || "")}`);
        break;
      case "Listbox":
        if (p.selectmode) o.push(`selectmode=${pyStr(p.selectmode)}`);
        break;
      case "Combobox":
        o.push(`textvariable=self.${el.name}_var`);
        break;
      case "Spinbox":
        o.push(`from_=${num(p.from, 0)}`, `to=${num(p.to, 100)}`, `increment=${num(p.increment, 1)}`, `textvariable=self.${el.name}_var`);
        break;
      case "Scale":
        o.push(`from_=${num(p.from, 0)}`, `to=${num(p.to, 100)}`, `orient=${pyStr(p.orient || "horizontal")}`, `variable=self.${el.name}_var`);
        break;
      case "Progressbar":
        o.push(`orient=${pyStr(p.orient || "horizontal")}`, `mode=${pyStr(p.mode || "determinate")}`, `maximum=${num(p.maximum, 100)}`, `variable=self.${el.name}_var`);
        break;
      case "Frame":
        if (p.relief) o.push(`relief=${pyStr(p.relief)}`);
        if (p.borderwidth != null) o.push(`borderwidth=${num(p.borderwidth, 0)}`);
        break;
      case "LabelFrame":
        o.push(`text=${pyStr(p.text || "")}`);
        if (!ttk) {
          if (p.relief) o.push(`relief=${pyStr(p.relief)}`);
          if (p.borderwidth != null) o.push(`borderwidth=${num(p.borderwidth, 0)}`);
        }
        break;
    }
    return o;
  }

  // Опции оформления: для ttk — через ttk.Style, для tk — напрямую.
  function visualOptions(el, ttk, styleLines, f) {
    const p = el.props;
    const o = [];
    const hasColor = (p.background && p.background.trim()) || (p.foreground && p.foreground.trim());
    const font = fontTuple(p);
    if (ttk) {
      const base = TTK_STYLE_BASE[el.type];
      if (el.type === "Button" && p.accent && !hasColor && !font) {
        o.push(`style="Accent.TButton"`);
      } else if (base && (hasColor || font || (el.type === "Button" && p.accent))) {
        const sName = `${el.name}.${base}`;
        let bg = p.background && p.background.trim() ? p.background : "";
        let fg = p.foreground && p.foreground.trim() ? p.foreground : "";
        if (el.type === "Button" && p.accent) { bg = bg || (f.accent || "#2680eb"); fg = fg || "#ffffff"; }
        const cfg = [];
        if (bg) cfg.push(`background=${pyStr(bg)}`);
        if (fg) cfg.push(`foreground=${pyStr(fg)}`);
        if (font) cfg.push(`font=${font}`);
        if (bg && ["Entry", "Combobox", "Spinbox"].includes(el.type)) cfg.push(`fieldbackground=${pyStr(bg)}`);
        styleLines.push(`        style.configure(${pyStr(sName)}, ${cfg.join(", ")})`);
        o.push(`style=${pyStr(sName)}`);
      }
      if (p.cursor) o.push(`cursor=${pyStr(p.cursor)}`);
      if (p.state && p.state !== "normal" && el.type !== "Progressbar") o.push(`state=${pyStr(p.state)}`);
    } else {
      if (p.background && p.background.trim()) o.push(`bg=${pyStr(p.background)}`);
      if (p.foreground && p.foreground.trim()) o.push(`fg=${pyStr(p.foreground)}`);
      if (font) o.push(`font=${font}`);
      if (p.cursor) o.push(`cursor=${pyStr(p.cursor)}`);
      if (p.state && p.state !== "normal") o.push(`state=${pyStr(p.state)}`);
      // Современная отделка для виджетов без ttk-аналога.
      if (isModern() && ["Text", "Listbox", "Canvas"].includes(el.type)) {
        o.push(`relief="flat"`, `highlightthickness=1`, `highlightbackground=${pyStr("#cbd2d9")}`, `highlightcolor=${pyStr(f.accent || "#2680eb")}`);
        if (!(p.background && p.background.trim())) o.push(`bg="#ffffff"`);
      }
    }
    return o;
  }

  function generatePython() {
    const f = model.form;
    const modern = isModern();
    const cls = (f.className || "Application").replace(/[^A-Za-z0-9_]/g, "") || "Application";
    const menus = parseMenu(f.menu);
    const parentMap = buildParentMap();
    const handlers = {}; // name -> kind (method|scale|event), приоритет event > scale > method
    const rank = { method: 1, scale: 2, event: 3 };
    const addHandler = (name, kind) => { if (!handlers[name] || rank[kind] > rank[handlers[name]]) handlers[name] = kind; };

    const L = [];
    L.push("import tkinter as tk");
    L.push("from tkinter import ttk");
    L.push("");
    L.push("");
    L.push(`class ${cls}(tk.Tk):`);
    L.push("    def __init__(self):");
    L.push("        super().__init__()");
    L.push(`        self.title(${pyStr(f.title)})`);
    L.push(`        self.geometry(${pyStr(f.width + "x" + f.height)})`);
    if (!f.resizable) L.push("        self.resizable(False, False)");
    if (modern) L.push("        self.setup_styles()");
    else if (f.background) L.push(`        self.configure(bg=${pyStr(f.background)})`);
    L.push("        self.create_variables()");
    L.push("        self.create_widgets()");
    if (menus.length) L.push("        self.create_menu()");
    L.push("");

    // Стили (современная тема)
    const styleLines = [];

    // Переменные
    const vars = [];
    const seenGroups = {};
    model.elements.forEach((el) => {
      if (el.type === "Checkbutton") {
        vars.push(`        self.${el.name}_var = tk.BooleanVar(value=${el.props.checked ? "True" : "False"})`);
      } else if (el.type === "Radiobutton") {
        const g = groupVar(el.props);
        if (!seenGroups[g]) { vars.push(`        self.${g} = tk.StringVar(value=${pyStr(el.props.value || "")})`); seenGroups[g] = true; }
      } else if (el.type === "Combobox") {
        vars.push(`        self.${el.name}_var = tk.StringVar(value=${pyStr(el.props.text || "")})`);
      } else if (el.type === "Spinbox") {
        vars.push(`        self.${el.name}_var = tk.StringVar(value=${pyStr(String(num(el.props.from, 0)))})`);
      } else if (el.type === "Scale") {
        vars.push(`        self.${el.name}_var = tk.DoubleVar(value=${num(el.props.from, 0)})`);
      } else if (el.type === "Progressbar") {
        vars.push(`        self.${el.name}_var = tk.DoubleVar(value=${num(el.props.value, 0)})`);
      }
    });

    // Виджеты — контейнеры создаём раньше вложенных элементов.
    const widgetLines = [];
    const ordered = model.elements
      .map((el, i) => ({ el, i }))
      .sort((a, b) => (nestDepth(a.el, parentMap) - nestDepth(b.el, parentMap)) || (a.i - b.i))
      .map((o) => o.el);

    ordered.forEach((el) => {
      const p = el.props;
      const ttk = isTtk(el);
      const parent = parentMap[el.id];
      const master = parent ? `self.${parent.name}` : "self";
      const mod = ttk ? "ttk" : "tk";

      const opts = [];
      opts.push(...structuralOptions(el, ttk));
      opts.push(...visualOptions(el, ttk, styleLines, f));
      if (WIDGETS[el.type].command && el.command) {
        opts.push(`command=self.${el.command}`);
        addHandler(el.command, el.type === "Scale" ? "scale" : "method");
      }

      const px = parent ? el.x - parent.x : el.x;
      const py = parent ? el.y - parent.y : el.y;

      widgetLines.push("");
      widgetLines.push(`        # ${el.type}: ${el.name}` + (parent ? ` (в ${parent.name})` : ""));
      widgetLines.push(`        self.${el.name} = ${mod}.${el.type}(${master}${opts.length ? ", " + opts.join(", ") : ""})`);
      widgetLines.push(`        self.${el.name}.place(x=${px}, y=${py}, width=${p.w}, height=${p.h})`);
      postCreate(el, widgetLines);
      Object.keys(el.events || {}).forEach((ev) => {
        const h = el.events[ev];
        widgetLines.push(`        self.${el.name}.bind(${pyStr(ev)}, self.${h})`);
        addHandler(h, "event");
      });
    });

    // setup_styles
    if (modern) {
      L.push("    def setup_styles(self):");
      L.push("        style = ttk.Style(self)");
      L.push('        try:');
      L.push('            style.theme_use("clam")');
      L.push('        except tk.TclError:');
      L.push('            pass');
      L.push(`        bg = ${pyStr(f.background || "#f5f6f8")}`);
      L.push('        fg = "#1f2933"');
      L.push(`        accent = ${pyStr(f.accent || "#2680eb")}`);
      L.push('        self.configure(bg=bg)');
      L.push('        base_font = ("Segoe UI", 10)');
      L.push('        style.configure(".", background=bg, foreground=fg, font=base_font)');
      L.push('        style.configure("TLabel", background=bg, foreground=fg)');
      L.push('        style.configure("TButton", padding=(10, 4), relief="flat", anchor="center", background="#e4e7eb", foreground=fg)');
      L.push('        style.map("TButton", background=[("active", "#d2d6dc"), ("disabled", "#eceef0")])');
      L.push('        style.configure("Accent.TButton", padding=(10, 4), relief="flat", anchor="center", background=accent, foreground="#ffffff")');
      L.push('        style.map("Accent.TButton", background=[("active", accent), ("disabled", "#9fb6cc")], foreground=[("disabled", "#eef2f6")])');
      L.push('        style.configure("TEntry", padding=4, fieldbackground="#ffffff")');
      L.push('        style.configure("TCombobox", padding=4, fieldbackground="#ffffff")');
      L.push('        style.configure("TSpinbox", padding=4, fieldbackground="#ffffff")');
      L.push('        style.configure("TCheckbutton", background=bg, foreground=fg)');
      L.push('        style.configure("TRadiobutton", background=bg, foreground=fg)');
      L.push('        style.configure("TFrame", background=bg)');
      L.push('        style.configure("TLabelframe", background=bg, foreground=fg)');
      L.push('        style.configure("TLabelframe.Label", background=bg, foreground=fg)');
      L.push('        style.configure("TProgressbar", background=accent)');
      if (styleLines.length) { L.push('        # индивидуальные стили элементов'); L.push(...styleLines); }
      L.push("");
    }

    L.push("    def create_variables(self):");
    if (vars.length) L.push(...vars); else L.push("        pass");
    L.push("");

    L.push("    def create_widgets(self):");
    if (!widgetLines.length) L.push("        pass"); else L.push(...widgetLines);
    L.push("");

    // Меню
    if (menus.length) {
      L.push("    def create_menu(self):");
      L.push("        menubar = tk.Menu(self)");
      menus.forEach((m, i) => {
        const mv = "m" + i;
        L.push(`        ${mv} = tk.Menu(menubar, tearoff=0)`);
        m.items.forEach((it) => {
          if (it.sep) { L.push(`        ${mv}.add_separator()`); return; }
          L.push(`        ${mv}.add_command(label=${pyStr(it.label)}, command=self.${it.handler})`);
          addHandler(it.handler, "method");
        });
        L.push(`        menubar.add_cascade(label=${pyStr(m.label)}, menu=${mv})`);
      });
      L.push("        self.config(menu=menubar)");
      L.push("");
    }

    // Обработчики
    Object.keys(handlers).forEach((name) => {
      const kind = handlers[name];
      L.push("");
      if (kind === "event") L.push(`    def ${name}(self, event=None):`);
      else if (kind === "scale") L.push(`    def ${name}(self, value):`);
      else L.push(`    def ${name}(self):`);
      L.push(`        print(${pyStr(name + " вызван")})`);
    });

    L.push("");
    L.push("");
    L.push('if __name__ == "__main__":');
    L.push(`    app = ${cls}()`);
    L.push("    app.mainloop()");
    L.push("");

    return L.join("\n");
  }

  function postCreate(el, L) {
    const p = el.props;
    switch (el.type) {
      case "Entry":
        if (p.text) {
          L.push(`        self.${el.name}.insert(0, ${pyStr(p.text)})`);
        }
        break;
      case "Text":
        if (p.text) {
          L.push(`        self.${el.name}.insert("1.0", ${pyStr(p.text)})`);
        }
        break;
      case "Listbox": {
        const items = (p.items || "").split("\n").filter((s) => s.length);
        items.forEach((it) => L.push(`        self.${el.name}.insert(tk.END, ${pyStr(it)})`));
        break;
      }
      case "Combobox": {
        const items = (p.items || "").split("\n").filter((s) => s.length);
        if (items.length) L.push(`        self.${el.name}["values"] = (${items.map(pyStr).join(", ")})`);
        break;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Проект: уникальность имён, имя файла, генерация всех форм
  // ---------------------------------------------------------------------------
  function duplicateTitles() {
    const seen = {}, dups = new Set();
    project.forms.forEach((fo) => {
      const t = (fo.form.title || "").trim().toLowerCase();
      if (!t) return;
      if (seen[t]) dups.add((fo.form.title || "").trim());
      seen[t] = true;
    });
    return [...dups];
  }
  function validateProject() {
    if (project.forms.some((fo) => !(fo.form.title || "").trim()))
      return "У некоторых форм пустой заголовок. Задайте имя каждой форме.";
    const dups = duplicateTitles();
    if (dups.length) return "Формы с одинаковым названием: " + dups.join(", ") + ". Имена должны быть уникальны.";
    return null;
  }
  function sanitizeFilename(t) {
    return (String(t || "").replace(/[\\/:*?"<>|]/g, "_").trim()) || "form";
  }
  function generatePythonFor(formObj) {
    const prev = model;
    model = formObj;
    try { return generatePython(); } finally { model = prev; }
  }

  // ---------------------------------------------------------------------------
  // Тулбар: действия
  // ---------------------------------------------------------------------------
  const btnSaveProject = document.getElementById("btnSaveProject");
  function setDirty(v) {
    dirty = v;
    if (btnSaveProject) btnSaveProject.disabled = !v;
  }

  document.getElementById("btnExport").addEventListener("click", () => {
    const err = validateProject();
    if (err) { vscode.postMessage({ type: "error", message: err }); status(err); return; }
    const files = project.forms.map((fo) => ({ filename: sanitizeFilename(fo.form.title), code: generatePythonFor(fo) }));
    vscode.postMessage({ type: "export", files });
  });

  if (btnSaveProject) btnSaveProject.addEventListener("click", () => {
    if (btnSaveProject.disabled) return;
    const err = validateProject();
    if (err) { vscode.postMessage({ type: "error", message: err }); status(err); return; }
    vscode.postMessage({ type: "saveProject", json: JSON.stringify(serialize(), null, 2), filename: sanitizeFilename(project.forms[0] && project.forms[0].form.title) });
  });

  document.getElementById("btnSave").addEventListener("click", () => {
    const err = validateProject();
    if (err) { vscode.postMessage({ type: "error", message: err }); status(err); return; }
    vscode.postMessage({ type: "saveDesign", json: JSON.stringify(serialize(), null, 2), filename: sanitizeFilename(project.forms[0] && project.forms[0].form.title) });
  });

  document.getElementById("btnLoad").addEventListener("click", () => {
    vscode.postMessage({ type: "requestLoad" });
  });

  document.getElementById("btnNew").addEventListener("click", () => {
    project = { version: 2, forms: [newFormObj("Form1")], active: 0 };
    selectedId = null;
    setActiveForm(0);
    persist();
    status("Новый проект");
  });

  function serialize() {
    return { version: 2, forms: project.forms, active: project.active };
  }

  // Загрузка проекта с поддержкой старых форматов.
  function loadProjectData(data) {
    if (data && Array.isArray(data.forms)) {
      project = { version: 2, forms: data.forms, active: data.active || 0 };
    } else if (data && data.model && data.model.form) {
      project = { version: 2, forms: [{ form: data.model.form, elements: data.model.elements || [], counter: data.counter || {} }], active: 0 };
    } else if (data && data.form) {
      project = { version: 2, forms: [{ form: data.form, elements: data.elements || [], counter: data.counter || {} }], active: 0 };
    } else {
      project = { version: 2, forms: [newFormObj("Form1")], active: 0 };
    }
    project.forms.forEach((fo) => {
      fo.counter = fo.counter || {};
      fo.elements = fo.elements || [];
      fo.form = Object.assign({}, DEFAULT_FORM, fo.form);
    });
    if (project.active >= project.forms.length) project.active = 0;
    model = project.forms[project.active];
    formOffset = { x: 0, y: 0 };
  }

  function persist() {
    vscode.setState({ project });
    if (!applyingRemote) setDirty(true);
    // В режиме редактора файла отправляем изменения в документ.
    if (editorMode && !applyingRemote) {
      vscode.postMessage({ type: "docChanged", json: JSON.stringify(serialize(), null, 2) });
    }
  }

  // ---------------------------------------------------------------------------
  // Сообщения от расширения
  // ---------------------------------------------------------------------------
  window.addEventListener("message", (event) => {
    const msg = event.data;
    if (msg.type === "loadDesign") {
      applyingRemote = true;
      try {
        if (msg.isEditor) { editorMode = true; document.body.classList.add("editor-mode"); }
        const raw = (msg.json || "").trim();
        if (!raw) {
          project = { version: 2, forms: [newFormObj("Form1")], active: 0 };
          model = project.forms[0];
        } else {
          loadProjectData(JSON.parse(raw));
        }
        selectedId = null;
        render(); persist();
        setDirty(false);
        status(editorMode ? "Форма открыта в редакторе" : "Проект загружен");
      } catch (e) {
        vscode.postMessage({ type: "error", message: "Не удалось прочитать форму: " + e.message });
      } finally {
        applyingRemote = false;
      }
    } else if (msg.type === "saved") {
      setDirty(false);
      status("Проект сохранён");
    }
  });

  // ---------------------------------------------------------------------------
  // Восстановление состояния / старт
  // ---------------------------------------------------------------------------
  const prev = vscode.getState();
  if (prev && prev.project) {
    loadProjectData(prev.project);
  }
  setDirty(false);
  render();
  // Сообщаем расширению, что webview готов (для кастомного редактора файла).
  vscode.postMessage({ type: "ready" });

  // Хук для модульного тестирования генератора под Node (в браузере не влияет).
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      __test: {
        generatePython,
        generatePythonFor,
        setModel: (m) => { model = m; },
        setProject: (p) => { project = p; model = project.forms[project.active]; },
        WIDGETS,
      },
    };
  }
})();
