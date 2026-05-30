from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Inventory
from ..schemas import InventoryCreate, InventoryUpdate

router = APIRouter()

@router.patch("/stock/{item_id}")
def update_stock(item_id: int, data: dict, db: Session = Depends(get_db)):
    item = db.query(Inventory).filter(Inventory.id == item_id).first()

    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    change = float(data.get("change", 0))

    new_quantity = float(item.quantity) + change
    if new_quantity < 0:
        new_quantity = 0

    item.quantity = new_quantity

    db.commit()
    db.refresh(item)

    return {
        "message": "Stock updated successfully",
        "item": {
            "id": item.id,
            "item_name": item.item_name,
            "category": item.category,
            "quantity": item.quantity,
            "unit": item.unit,
            "price_per_unit": item.price_per_unit,
            "low_stock_limit": item.low_stock_limit,
        },
    }
    
    
@router.get("/")
def get_inventory(db: Session = Depends(get_db)):
    return db.query(Inventory).all()


@router.post("/")
def add_inventory(data: InventoryCreate, db: Session = Depends(get_db)):
    item = Inventory(
        item_name=data.item_name,
        category=data.category,
        quantity=data.quantity,
        unit=data.unit,
        price_per_unit=data.price_per_unit,
        low_stock_limit=data.low_stock_limit,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/{item_id}")
def update_inventory(item_id: int, data: InventoryUpdate, db: Session = Depends(get_db)):
    item = db.query(Inventory).filter(Inventory.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Inventory item not found")

    item.item_name = data.item_name
    item.category = data.category
    item.quantity = data.quantity
    item.unit = data.unit
    item.price_per_unit = data.price_per_unit
    item.low_stock_limit = data.low_stock_limit

    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}")
def delete_inventory(item_id: int, db: Session = Depends(get_db)):
    item = db.query(Inventory).filter(Inventory.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Inventory item not found")

    db.delete(item)
    db.commit()
    return {"message": "Inventory item deleted successfully"}