from sqlalchemy.orm import Session
from database import SessionLocal
import models

def check_rides():
    db = SessionLocal()
    try:
        print("\n--- CURRENT RIDES ---")
        rides = db.query(models.Ride).filter(models.Ride.status.in_(["pending", "assigned"])).all()
        for r in rides:
            print(f"Ride {r.id}: Driver={r.driver_id} | Status={r.status} | Commute={r.is_commute_ride}")
        
        print("\n--- DRIVER AVAILABILITY ---")
        drivers = db.query(models.Driver).all()
        for d in drivers:
            print(f"Driver {d.id} ({d.name}): Available={d.is_available}")
    finally:
        db.close()

if __name__ == "__main__":
    check_rides()
