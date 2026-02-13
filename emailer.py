import smtplib
from email.message import EmailMessage

def send_report_email(to_email):
    msg = EmailMessage()
    msg['Subject'] = 'Malicious URL Scan Report'
    msg['From'] = 'your-email@example.com'
    msg['To'] = to_email
    msg.set_content("Please find the attached report.")

    with open('reports/report.csv', 'rb') as f:
        msg.add_attachment(f.read(), maintype='application', subtype='csv', filename='report.csv')

    with smtplib.SMTP('smtp.gmail.com', 587) as smtp:
        smtp.starttls()
        smtp.login('your-email@example.com', 'your-password')
        smtp.send_message(msg)