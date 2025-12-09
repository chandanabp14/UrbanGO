from database import SessionLocal
import models

db = SessionLocal()

# Set all drivers to available
drivers = db.query(models.Driver).all()
for driver in drivers:
    driver.is_available = True
    print(f"Setting Driver {driver.id} ({driver.name}) to Available")

db.commit()
print("\n✅ All drivers are now available!")

# Show current status
print("\n=== UPDATED DRIVERS STATUS ===")
for d in drivers:
    print(f"Driver {d.id} ({d.name}): Available={d.is_available}")

db.close()
