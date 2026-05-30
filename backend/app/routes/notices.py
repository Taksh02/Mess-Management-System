from fastapi import APIRouter
from ..schemas import NoticeCreate

router = APIRouter()

notices_data = [
    {
        "id": 1,
        "title": "Mess Timing",
        "message": "Dinner closes at 10:00 PM",
        "date": "2026-03-30",
    }
]


@router.get("/")
def get_notices():
    return notices_data


@router.post("/")
def add_notice(data: NoticeCreate):
    item = {
        "id": len(notices_data) + 1,
        "title": data.title,
        "message": data.message,
        "date": data.date,
    }
    notices_data.append(item)
    return item