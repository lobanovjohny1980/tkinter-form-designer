// Дымовой тест генератора Python: стабит DOM, строит форму, печатает .py.
const fs = require("fs");
const path = require("path");

function makeEl() {
  const obj = {
    style: { setProperty() {} }, dataset: {},
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    children: [],
    appendChild(c) { this.children.push(c); return c; },
    addEventListener() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    setAttribute() {}, removeAttribute() {},
    innerHTML: "", textContent: "", value: "",
  };
  return new Proxy(obj, { get(t, p) { return p in t ? t[p] : makeEl(); } });
}

global.document = {
  getElementById: () => makeEl(),
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: () => makeEl(),
  body: makeEl(),
  documentElement: makeEl(),
};
global.window = { addEventListener() {} };
global.acquireVsCodeApi = () => ({ postMessage() {}, setState() {}, getState() { return null; } });

const mod = require(path.join(__dirname, "..", "media", "main.js"));
const { generatePython, generatePythonFor, setModel, setProject } = mod.__test;

function base(extra) {
  return Object.assign({ w: 80, h: 24, background: "", foreground: "", fontFamily: "", fontSize: "", bold: false, italic: false, state: "normal", cursor: "" }, extra);
}

const model = {
  form: {
    title: "DemoForm", className: "DemoApp", width: 520, height: 420,
    background: "#f5f6f8", resizable: false, theme: "modern", accent: "#2680eb",
    menu: "Файл | Создать=on_new; Открыть=on_open; -; Выход=on_exit\nСправка | О программе=on_about",
  },
  elements: [
    { id: "1", type: "Label", name: "lblName", x: 20, y: 20, props: base({ text: "Имя:", anchor: "w", justify: "left", relief: "flat", borderwidth: 0, foreground: "#003366", fontFamily: "Segoe UI", fontSize: 11, bold: true }), command: "", events: {} },
    { id: "2", type: "Entry", name: "txtName", x: 110, y: 20, props: base({ text: "значение", w: 160, justify: "left", show: "" }), command: "", events: { "<Return>": "on_name_enter" } },
    { id: "3", type: "Button", name: "btnOk", x: 110, y: 60, props: base({ text: "OK", w: 90, h: 30, relief: "raised", borderwidth: 1, accent: true, cursor: "hand2" }), command: "on_ok", events: {} },
    { id: "4", type: "Checkbutton", name: "chkAgree", x: 20, y: 110, props: base({ text: "Согласен", w: 120, checked: true }), command: "", events: {} },
    { id: "5", type: "Combobox", name: "cmbCity", x: 20, y: 150, props: base({ items: "Москва\nСПб\nКазань", text: "Москва", w: 150, h: 26, state: "readonly" }), command: "", events: { "<<ComboboxSelected>>": "on_city" } },
    { id: "6", type: "Listbox", name: "lstItems", x: 300, y: 110, props: base({ items: "Один\nДва\nТри", w: 160, h: 100, selectmode: "browse" }), command: "", events: {} },
    { id: "7", type: "Scale", name: "scaleVol", x: 20, y: 200, props: base({ from: 0, to: 100, orient: "horizontal", w: 160, h: 45 }), command: "on_scale", events: {} },
    { id: "8", type: "Progressbar", name: "pb", x: 20, y: 260, props: base({ orient: "horizontal", mode: "determinate", value: 40, maximum: 100, w: 200, h: 22 }), command: "", events: {} },
    // Контейнер с вложенными элементами
    { id: "9", type: "LabelFrame", name: "grpOpts", x: 250, y: 230, props: base({ text: "Опции", w: 240, h: 150, relief: "groove", borderwidth: 2 }), command: "", events: {} },
    { id: "10", type: "Radiobutton", name: "rb1", x: 270, y: 260, props: base({ text: "Вариант A", w: 120, value: "A", group: "choice" }), command: "", events: {} },
    { id: "11", type: "Radiobutton", name: "rb2", x: 270, y: 290, props: base({ text: "Вариант B", w: 120, value: "B", group: "choice" }), command: "", events: {} },
    { id: "12", type: "Button", name: "btnInner", x: 270, y: 330, props: base({ text: "Внутри", w: 100, h: 30, relief: "raised", borderwidth: 1, background: "#22aa66", foreground: "#ffffff" }), command: "on_inner", events: {} },
  ],
};

function emit(theme, file) {
  model.form.theme = theme;
  setModel(JSON.parse(JSON.stringify(model)));
  const code = generatePython();
  const out = path.join(__dirname, file);
  fs.writeFileSync(out, code, "utf8");
  console.log("=== " + theme + " -> " + file + " ===\n");
  console.log(code);
  console.log("");
}

emit("modern", "demo_form.py");
emit("classic", "demo_form_classic.py");

// Проверка мульти-формового проекта: каждая форма -> свой код по generatePythonFor.
const formA = { form: Object.assign({}, model.form, { title: "Окно входа", className: "LoginWindow", theme: "modern" }), elements: model.elements, counter: {} };
const formB = {
  form: { title: "Настройки", className: "SettingsWindow", width: 360, height: 240, background: "#f5f6f8", resizable: true, theme: "modern", accent: "#2680eb", menu: "" },
  elements: [
    { id: "b1", type: "Label", name: "lbl", x: 20, y: 20, props: base({ text: "Параметры", fontSize: 12, bold: true }), command: "", events: {} },
    { id: "b2", type: "Button", name: "btnApply", x: 20, y: 60, props: base({ text: "Применить", w: 110, h: 30, accent: true }), command: "btnApply_command", events: {} },
  ],
  counter: {},
};
const proj = { version: 2, forms: [formA, formB], active: 0 };
setProject(proj);
let okMulti = true;
proj.forms.forEach((fo) => {
  const code = generatePythonFor(fo);
  const file = "demo_" + fo.form.className + ".py";
  fs.writeFileSync(path.join(__dirname, file), code, "utf8");
  if (!code.includes("class " + fo.form.className)) okMulti = false;
  console.log("multi-form -> " + file + " (" + fo.form.title + ")");
});
console.log("multi-form generation: " + (okMulti ? "OK" : "FAIL"));
