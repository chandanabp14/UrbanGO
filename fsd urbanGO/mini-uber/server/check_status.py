from database import SessionLocal
import models

db = SessionLocal()

print("=== DRIVERS STATUS ===")
drivers = db.query(models.Driver).all()
for d in drivers:
    print(f"Driver {d.id} ({d.name}): Available={d.is_available}")

print("\n=== PENDING RIDES ===")
pending_rides = db.query(models.Ride).filter(models.Ride.status == "pending").all()
for r in pending_rides:
    print(f"Ride {r.id}: {r.start_location_name} -> {r.destination_location_name} (Commute: {r.is_commute_ride})")

db.close()
