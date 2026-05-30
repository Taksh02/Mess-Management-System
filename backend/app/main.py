from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .database import Base, engine
from .routes import auth, students, menu, meals, complaints, payments, extras, notices, dashboard, inventory, attendance, mess_timings

app = FastAPI(title="Mess Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(auth.router, prefix="/auth", tags=["Auth"])
app.include_router(students.router, prefix="/students", tags=["Students"])
app.include_router(menu.router, prefix="/menu", tags=["Menu"])
app.include_router(meals.router, prefix="/meals", tags=["Meals"])
app.include_router(complaints.router, prefix="/complaints", tags=["Complaints"])
app.include_router(payments.router, prefix="/payments", tags=["Payments"])
app.include_router(extras.router, prefix="/extras", tags=["Extras"])
app.include_router(notices.router, prefix="/notices", tags=["Notices"])
app.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
app.include_router(inventory.router, prefix="/inventory", tags=["Inventory"])
app.include_router(attendance.router, prefix="/attendance", tags=["Attendance"])
app.include_router(mess_timings.router, prefix="/mess-timings", tags=["Mess Timings"])

@app.get("/")
def root():
    return {"message": "Mess Management API is running"}