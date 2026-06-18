// Tkinter Form Designer - VS Code extension entry point
// Расширение даёт:
//  1) автономный конструктор (команда «Открыть конструктор форм»);
//  2) кастомный редактор файлов *.tkform.json — открытие, правка и
//     сохранение формы прямо в редакторе VS Code (Ctrl+S).
// Python-код генерируется внутри webview; сохранение файлов и правка
// документа выполняются на стороне расширения.

const vscode = require("vscode");
const fs = require("fs");
const path = require("path");

/**
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
  // Автономный конструктор (новая форма без привязки к файлу).
  context.subscriptions.push(
    vscode.commands.registerCommand("tkinterFormDesigner.open", () =>
      openDesignerPanel(context)
    )
  );

  // Открыть выбранный .tkform.json в визуальном редакторе.
  context.subscriptions.push(
    vscode.commands.registerCommand("tkinterFormDesigner.openFile", (uri) => {
      if (uri) {
        vscode.commands.executeCommand(
          "vscode.openWith",
          uri,
          TkFormEditorProvider.viewType
        );
      }
    })
  );

  // Кастомный редактор для файлов формы.
  context.subscriptions.push(
    vscode.window.registerCustomEditorProvider(
      TkFormEditorProvider.viewType,
      new TkFormEditorProvider(context),
      {
        webviewOptions: { retainContextWhenHidden: true },
        supportsMultipleEditorsPerDocument: false,
      }
    )
  );

  // Пустое представление в Activity Bar (приветствие из viewsWelcome).
  context.subscriptions.push(
    vscode.window.registerTreeDataProvider("tkinterDesigner.start", {
      getTreeItem: (el) => el,
      getChildren: () => [],
    })
  );
}

// --- Автономная панель-конструктор -----------------------------------------

function openDesignerPanel(context) {
  const panel = vscode.window.createWebviewPanel(
    "tkinterFormDesigner",
    "Tkinter Form Designer",
    vscode.ViewColumn.One,
    { enableScripts: true, retainContextWhenHidden: true }
  );
  panel.webview.html = getHtml(context);

  let lastSavedUri = null; // путь проекта для кнопки-дискеты в режиме панели

  panel.webview.onDidReceiveMessage(
    async (msg) => {
      if (await handleSharedMessage(panel.webview, msg)) return;
      if (msg.type === "requestLoad") {
        const uris = await vscode.window.showOpenDialog({
          canSelectMany: false,
          openLabel: "Открыть проект формы",
          filters: { "Tkinter Form": ["json"] },
        });
        if (uris && uris[0]) {
          lastSavedUri = uris[0];
          panel.webview.postMessage({
            type: "loadDesign",
            json: fs.readFileSync(uris[0].fsPath, "utf8"),
          });
        }
      } else if (msg.type === "saveProject") {
        let uri = lastSavedUri;
        if (!uri) {
          uri = await vscode.window.showSaveDialog({
            saveLabel: "Сохранить проект формы",
            defaultUri: vscode.Uri.file(
              path.join(defaultDir(), (msg.filename || "project") + ".tkform.json")
            ),
            filters: { "Tkinter Form": ["json"] },
          });
          if (!uri) return;
          lastSavedUri = uri;
        }
        fs.writeFileSync(uri.fsPath, msg.json, "utf8");
        panel.webview.postMessage({ type: "saved" });
        vscode.window.showInformationMessage("Проект сохранён: " + uri.fsPath);
      }
    },
    undefined,
    context.subscriptions
  );
}

// --- Кастомный редактор *.tkform.json --------------------------------------

class TkFormEditorProvider {
  constructor(context) {
    this.context = context;
  }

  resolveCustomTextEditor(document, webviewPanel) {
    const webview = webviewPanel.webview;
    webview.options = { enableScripts: true };
    webview.html = getHtml(this.context);

    // Текст, который мы сами записали в документ — чтобы не зациклиться
    // на собственном изменении (эхо).
    let lastFromWebview = null;

    const pushToWebview = () =>
      webview.postMessage({
        type: "loadDesign",
        json: document.getText() || "",
        isEditor: true,
      });

    const changeSub = vscode.workspace.onDidChangeTextDocument((e) => {
      if (e.document.uri.toString() !== document.uri.toString()) return;
      if (document.getText() === lastFromWebview) return; // наша же правка
      pushToWebview();
    });
    const saveSub = vscode.workspace.onDidSaveTextDocument((d) => {
      if (d.uri.toString() === document.uri.toString()) {
        webview.postMessage({ type: "saved" });
      }
    });
    webviewPanel.onDidDispose(() => { changeSub.dispose(); saveSub.dispose(); });

    webview.onDidReceiveMessage(async (msg) => {
      if (msg.type === "ready") {
        pushToWebview();
        return;
      }
      if (msg.type === "docChanged") {
        lastFromWebview = msg.json;
        const edit = new vscode.WorkspaceEdit();
        const fullRange = new vscode.Range(
          0,
          0,
          document.lineCount,
          0
        );
        edit.replace(document.uri, fullRange, msg.json);
        await vscode.workspace.applyEdit(edit);
        return;
      }
      if (msg.type === "saveProject") {
        await document.save();
        // saved-сообщение отправит onDidSaveTextDocument
        return;
      }
      await handleSharedMessage(webview, msg);
    });
  }
}
TkFormEditorProvider.viewType = "tkinterFormDesigner.editor";

// --- Общая обработка сообщений (экспорт/сохранение/уведомления) -------------

async function handleSharedMessage(webview, msg) {
  try {
    switch (msg.type) {
      case "export": {
        // Каждая форма выгружается в отдельный файл {Заголовок}.py.
        const files = Array.isArray(msg.files)
          ? msg.files
          : [{ filename: msg.filename || "form", code: msg.code }];
        if (files.length === 1) {
          const uri = await vscode.window.showSaveDialog({
            saveLabel: "Выгрузить в Python",
            defaultUri: vscode.Uri.file(
              path.join(defaultDir(), files[0].filename + ".py")
            ),
            filters: { Python: ["py"] },
          });
          if (uri) {
            fs.writeFileSync(uri.fsPath, files[0].code, "utf8");
            const doc = await vscode.workspace.openTextDocument(uri);
            await vscode.window.showTextDocument(doc, vscode.ViewColumn.Beside);
            vscode.window.showInformationMessage("Форма выгружена в " + uri.fsPath);
          }
        } else {
          const dirs = await vscode.window.showOpenDialog({
            canSelectFolders: true,
            canSelectFiles: false,
            canSelectMany: false,
            openLabel: "Выгрузить формы сюда",
            defaultUri: vscode.Uri.file(defaultDir()),
          });
          if (dirs && dirs[0]) {
            const dir = dirs[0].fsPath;
            const names = files.map((f) => f.filename + ".py");
            files.forEach((f) => fs.writeFileSync(path.join(dir, f.filename + ".py"), f.code, "utf8"));
            vscode.window.showInformationMessage(
              "Выгружено форм: " + files.length + " (" + names.join(", ") + ")"
            );
          }
        }
        return true;
      }
      case "saveDesign": {
        const uri = await vscode.window.showSaveDialog({
          saveLabel: "Сохранить проект формы",
          defaultUri: vscode.Uri.file(
            path.join(defaultDir(), (msg.filename || "form") + ".tkform.json")
          ),
          filters: { "Tkinter Form": ["json"] },
        });
        if (uri) {
          fs.writeFileSync(uri.fsPath, msg.json, "utf8");
          vscode.window.showInformationMessage("Проект сохранён.");
        }
        return true;
      }
      case "info":
        vscode.window.showInformationMessage(msg.message);
        return true;
      case "error":
        vscode.window.showErrorMessage(msg.message);
        return true;
    }
  } catch (err) {
    vscode.window.showErrorMessage("Ошибка: " + err.message);
    return true;
  }
  return false; // не обработано — пусть решит вызывающий
}

function defaultDir() {
  const folders = vscode.workspace.workspaceFolders;
  if (folders && folders.length) return folders[0].uri.fsPath;
  return require("os").homedir();
}

function getHtml(context) {
  const mediaPath = path.join(context.extensionPath, "media");
  const css = fs.readFileSync(path.join(mediaPath, "style.css"), "utf8");
  const js = fs.readFileSync(path.join(mediaPath, "main.js"), "utf8");
  const html = fs.readFileSync(path.join(mediaPath, "index.html"), "utf8");

  // Функциональная форма replace, чтобы спецсимволы ($&, $1 и т.п.)
  // в коде css/js не интерпретировались как шаблоны замены.
  return html
    .replace("/*__STYLE__*/", () => css)
    .replace("//__SCRIPT__", () => js);
}

function deactivate() {}

module.exports = { activate, deactivate };
