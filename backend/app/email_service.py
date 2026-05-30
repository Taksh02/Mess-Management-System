import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

SMTP_EMAIL = "takshbarot248@gmail.com"
SMTP_PASSWORD = "rncg iuyf rkip wbdj"
SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 587


async def send_email(subject, recipients, body):
    try:
        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()

        print("Logging in...")
        server.login(SMTP_EMAIL, SMTP_PASSWORD)

        for recipient in recipients:
            msg = MIMEMultipart()
            msg["From"] = f"Mess Management System <{SMTP_EMAIL}>"
            msg["To"] = recipient
            msg["Subject"] = subject

            msg.attach(MIMEText(body, "html"))

            server.sendmail(SMTP_EMAIL, recipient, msg.as_string())

        server.quit()
        print("EMAIL SENT SUCCESSFULLY")

    except Exception as e:
        print("EMAIL FAILED:", str(e))
        raise