from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import MessTiming
from ..schemas import MessTimingCreate

router = APIRouter()


@router.get("/")
def get_mess_timings(db: Session = Depends(get_db)):
    timing = db.query(MessTiming).first()

    if not timing:
        timing = MessTiming(
            breakfast_start="7:30 AM",
            breakfast_end="9:30 AM",
            lunch_start="12:30 PM",
            lunch_end="2:30 PM",
            dinner_start="7:30 PM",
            dinner_end="9:30 PM",
        )
        db.add(timing)
        db.commit()
        db.refresh(timing)

    return timing


@router.post("/")
def create_or_update_mess_timings(data: MessTimingCreate, db: Session = Depends(get_db)):
    timing = db.query(MessTiming).first()

    if not timing:
        timing = MessTiming(
            breakfast_start=data.breakfast_start,
            breakfast_end=data.breakfast_end,
            lunch_start=data.lunch_start,
            lunch_end=data.lunch_end,
            dinner_start=data.dinner_start,
            dinner_end=data.dinner_end,
        )
        db.add(timing)
    else:
        timing.breakfast_start = data.breakfast_start
        timing.breakfast_end = data.breakfast_end
        timing.lunch_start = data.lunch_start
        timing.lunch_end = data.lunch_end
        timing.dinner_start = data.dinner_start
        timing.dinner_end = data.dinner_end

    db.commit()
    db.refresh(timing)

    return {
        "message": "Mess timings saved successfully",
        "timing": timing,
    }