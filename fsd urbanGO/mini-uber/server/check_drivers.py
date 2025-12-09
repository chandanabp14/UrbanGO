from sqlalchemy.orm import Session
from database import SessionLocal
import models

def check_drivers():
    db = SessionLocal()
    try:
        print("\n--- DRIVER STATUS ---")
        drivers = db.query(models.Driver).all()
        for d in drivers:
            print(f"Driver {d.id} ({d.name}): Available={d.is_available}")
    finally:
        db.close()

if __name__ == "__main__":
    check_drivers()
