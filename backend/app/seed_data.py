from datetime import date, timedelta
from .database import SessionLocal
from .models import Student, Menu
from .security import hash_password


def seed():
    db = SessionLocal()

    try:
        admin = db.query(Student).filter(Student.email == "admin@mess.com").first()
        if not admin:
            db.add(
                Student(
                    name="Admin",
                    email="admin@mess.com",
                    room_no="OFFICE",
                    phone="9999999999",
                    password=hash_password("admin123"),
                    role="admin",
                    otp_code=None,
                    otp_verified=True,
                    temp_password=None,
                )
            )

        student = db.query(Student).filter(Student.email == "rahul@gmail.com").first()
        if not student:
            db.add(
                Student(
                    name="Rahul",
                    email="rahul@gmail.com",
                    room_no="A-101",
                    phone="9876543210",
                    password=hash_password("123456"),
                    role="student",
                    otp_code=None,
                    otp_verified=True,
                    temp_password=None,
                )
            )

        today = str(date.today())
        tomorrow = str(date.today() + timedelta(days=1))

        today_menu = db.query(Menu).filter(Menu.menu_date == today).first()
        if not today_menu:
            db.add(
                Menu(
                    menu_date=today,
                    breakfast="Poha",
                    lunch="Dal Rice",
                    dinner="Roti Sabji",
                    breakfast_price=20,
                    lunch_price=50,
                    dinner_price=40,
                )
            )

        tomorrow_menu = db.query(Menu).filter(Menu.menu_date == tomorrow).first()
        if not tomorrow_menu:
            db.add(
                Menu(
                    menu_date=tomorrow,
                    breakfast="Upma",
                    lunch="Rajma Chawal",
                    dinner="Khichdi",
                    breakfast_price=20,
                    lunch_price=55,
                    dinner_price=35,
                )
            )

        db.commit()
        print("Seed data inserted successfully")

    except Exception as e:
        db.rollback()
        print("Error while seeding data:", e)

    finally:
        db.close()


if __name__ == "__main__":
    seed()