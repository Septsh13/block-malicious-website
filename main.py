import tkinter as tk
from tkinter import filedialog, messagebox
from checker import check_url, check_bulk_urls
from password_gen import generate_password
from emailer import send_report_email

def scan_url():
    url = url_entry.get()
    if not url:
        messagebox.showwarning("Warning", "Please enter a website URL")
        return
    result = check_url(url)
    messagebox.showinfo("Scan Result", result)

def upload_file():
    path = filedialog.askopenfilename(filetypes=[("CSV files", "*.csv"), ("Text files", "*.txt")])
    if path:
        results = check_bulk_urls(path)
        messagebox.showinfo("Bulk Scan Done", results)

def gen_pass():
    pw = generate_password()
    messagebox.showinfo("Password", f"Generated Password: {pw}")

def send_email():
    send_report_email("youremail@example.com")
    messagebox.showinfo("Email", "Report Sent Successfully")

root = tk.Tk()
root.title("Block Malicious Websites")

tk.Label(root, text="Enter Website URL:").pack()
url_entry = tk.Entry(root, width=40)
url_entry.pack()

tk.Button(root, text="Scan URL", command=scan_url).pack(pady=5)
tk.Button(root, text="Upload URL List", command=upload_file).pack(pady=5)
tk.Button(root, text="Generate Password", command=gen_pass).pack(pady=5)
tk.Button(root, text="Send Report via Email", command=send_email).pack(pady=5)

root.mainloop()