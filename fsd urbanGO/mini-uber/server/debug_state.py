from sqlalchemy.orm import Session
from database import SessionLocal
import models

def check_state():
    db = SessionLocal()
    try:
        print("\n--- RIDES ---")
        rides = db.query(models.Ride).filter(models.Ride.status.in_(["pending", "assigned"])).all()
        for r in rides:
            print(f"ID:{r.id} | Rider:{r.rider_id} | Sts:{r.status} | Commute:{r.is_commute_ride} | Drv:{r.driver_id}")

    finally:
        db.close()

if __name__ == "__main__":
    check_state()
