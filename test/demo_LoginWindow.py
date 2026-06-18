import tkinter as tk
from tkinter import ttk


class LoginWindow(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Окно входа")
        self.geometry("520x420")
        self.resizable(False, False)
        self.setup_styles()
        self.create_variables()
        self.create_widgets()
        self.create_menu()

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
        style.configure("lblName.TLabel", foreground="#003366", font=("Segoe UI", 11, "bold"))
        style.configure("btnInner.TButton", background="#22aa66", foreground="#ffffff")

    def create_variables(self):
        self.chkAgree_var = tk.BooleanVar(value=True)
        self.cmbCity_var = tk.StringVar(value="Москва")
        self.scaleVol_var = tk.DoubleVar(value=0)
        self.pb_var = tk.DoubleVar(value=40)
        self.choice = tk.StringVar(value="A")

    def create_widgets(self):

        # Label: lblName
        self.lblName = ttk.Label(self, text="Имя:", anchor="w", justify="left", style="lblName.TLabel")
        self.lblName.place(x=20, y=20, width=80, height=24)

        # Entry: txtName
        self.txtName = ttk.Entry(self)
        self.txtName.place(x=110, y=20, width=160, height=24)
        self.txtName.insert(0, "значение")
        self.txtName.bind("<Return>", self.on_name_enter)

        # Button: btnOk
        self.btnOk = ttk.Button(self, text="OK", style="Accent.TButton", cursor="hand2", command=self.on_ok)
        self.btnOk.place(x=110, y=60, width=90, height=30)

        # Checkbutton: chkAgree
        self.chkAgree = ttk.Checkbutton(self, text="Согласен", variable=self.chkAgree_var)
        self.chkAgree.place(x=20, y=110, width=120, height=24)

        # Combobox: cmbCity
        self.cmbCity = ttk.Combobox(self, textvariable=self.cmbCity_var, state="readonly")
        self.cmbCity.place(x=20, y=150, width=150, height=26)
        self.cmbCity["values"] = ("Москва", "СПб", "Казань")
        self.cmbCity.bind("<<ComboboxSelected>>", self.on_city)

        # Listbox: lstItems
        self.lstItems = tk.Listbox(self, selectmode="browse", relief="flat", highlightthickness=1, highlightbackground="#cbd2d9", highlightcolor="#2680eb", bg="#ffffff")
        self.lstItems.place(x=300, y=110, width=160, height=100)
        self.lstItems.insert(tk.END, "Один")
        self.lstItems.insert(tk.END, "Два")
        self.lstItems.insert(tk.END, "Три")

        # Scale: scaleVol
        self.scaleVol = ttk.Scale(self, from_=0, to=100, orient="horizontal", variable=self.scaleVol_var, command=self.on_scale)
        self.scaleVol.place(x=20, y=200, width=160, height=45)

        # Progressbar: pb
        self.pb = ttk.Progressbar(self, orient="horizontal", mode="determinate", maximum=100, variable=self.pb_var)
        self.pb.place(x=20, y=260, width=200, height=22)

        # LabelFrame: grpOpts
        self.grpOpts = ttk.LabelFrame(self, text="Опции")
        self.grpOpts.place(x=250, y=230, width=240, height=150)

        # Radiobutton: rb1 (в grpOpts)
        self.rb1 = ttk.Radiobutton(self.grpOpts, text="Вариант A", variable=self.choice, value="A")
        self.rb1.place(x=20, y=30, width=120, height=24)

        # Radiobutton: rb2 (в grpOpts)
        self.rb2 = ttk.Radiobutton(self.grpOpts, text="Вариант B", variable=self.choice, value="B")
        self.rb2.place(x=20, y=60, width=120, height=24)

        # Button: btnInner (в grpOpts)
        self.btnInner = ttk.Button(self.grpOpts, text="Внутри", style="btnInner.TButton", command=self.on_inner)
        self.btnInner.place(x=20, y=100, width=100, height=30)

    def create_menu(self):
        menubar = tk.Menu(self)
        m0 = tk.Menu(menubar, tearoff=0)
        m0.add_command(label="Создать", command=self.on_new)
        m0.add_command(label="Открыть", command=self.on_open)
        m0.add_separator()
        m0.add_command(label="Выход", command=self.on_exit)
        menubar.add_cascade(label="Файл", menu=m0)
        m1 = tk.Menu(menubar, tearoff=0)
        m1.add_command(label="О программе", command=self.on_about)
        menubar.add_cascade(label="Справка", menu=m1)
        self.config(menu=menubar)


    def on_name_enter(self, event=None):
        print("on_name_enter вызван")

    def on_ok(self):
        print("on_ok вызван")

    def on_city(self, event=None):
        print("on_city вызван")

    def on_scale(self, value):
        print("on_scale вызван")

    def on_inner(self):
        print("on_inner вызван")

    def on_new(self):
        print("on_new вызван")

    def on_open(self):
        print("on_open вызван")

    def on_exit(self):
        print("on_exit вызван")

    def on_about(self):
        print("on_about вызван")


if __name__ == "__main__":
    app = LoginWindow()
    app.mainloop()
