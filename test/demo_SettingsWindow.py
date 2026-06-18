import tkinter as tk
from tkinter import ttk


class SettingsWindow(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Настройки")
        self.geometry("360x240")
        self.setup_styles()
        self.create_variables()
        self.create_widgets()

    def setup_styles(self):
        style = ttk.Style(self)
        try:
            style.theme_use("clam")
        except tk.TclError:
            pass
        bg = "#f5f6f8"
        fg = "#1f2933"
        accent = "#2680eb"
        self.configure(bg=bg)
        base_font = ("Segoe UI", 10)
        style.configure(".", background=bg, foreground=fg, font=base_font)
        style.configure("TLabel", background=bg, foreground=fg)
        style.configure("TButton", padding=(10, 4), relief="flat", anchor="center", background="#e4e7eb", foreground=fg)
        style.map("TButton", background=[("active", "#d2d6dc"), ("disabled", "#eceef0")])
        style.configure("Accent.TButton", padding=(10, 4), relief="flat", anchor="center", background=accent, foreground="#ffffff")
        style.map("Accent.TButton", background=[("active", accent), ("disabled", "#9fb6cc")], foreground=[("disabled", "#eef2f6")])
        style.configure("TEntry", padding=4, fieldbackground="#ffffff")
        style.configure("TCombobox", padding=4, fieldbackground="#ffffff")
        style.configure("TSpinbox", padding=4, fieldbackground="#ffffff")
        style.configure("TCheckbutton", background=bg, foreground=fg)
        style.configure("TRadiobutton", background=bg, foreground=fg)
        style.configure("TFrame", background=bg)
        style.configure("TLabelframe", background=bg, foreground=fg)
        style.configure("TLabelframe.Label", background=bg, foreground=fg)
        style.configure("TProgressbar", background=accent)
        # индивидуальные стили элементов
        style.configure("lbl.TLabel", font=("TkDefaultFont", 12, "bold"))

    def create_variables(self):
        pass

    def create_widgets(self):

        # Label: lbl
        self.lbl = ttk.Label(self, text="Параметры", style="lbl.TLabel")
        self.lbl.place(x=20, y=20, width=80, height=24)

        # Button: btnApply
        self.btnApply = ttk.Button(self, text="Применить", style="Accent.TButton", command=self.btnApply_command)
        self.btnApply.place(x=20, y=60, width=110, height=30)


    def btnApply_command(self):
        print("btnApply_command вызван")


if __name__ == "__main__":
    app = SettingsWindow()
    app.mainloop()
