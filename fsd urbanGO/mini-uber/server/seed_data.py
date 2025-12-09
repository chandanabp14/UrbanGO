from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models

print("--- HARD RESET MODE (Applying Commute Schema) ---")
print("Dropping all existing tables...")
# This deletes all data and tables to ensure the new schema is applied correctly
models.Base.metadata.drop_all(bind=engine)

print("Recreating tables...")
models.Base.metadata.create_all(bind=engine)

def seed_database():
    db: Session = SessionLocal()
    try:
        # --- Drivers ---
        print("Seeding drivers...")
        drivers_data = [
            models.Driver(name="Arjun", latitude=12.9345, longitude=77.6264), # Koramangala
            models.Driver(name="Priya", latitude=12.9784, longitude=77.6408), # Indiranagar
            models.Driver(name="Rohan", latitude=12.9293, longitude=77.5826), # Jayanagar
            models.Driver(name="Sneha", latitude=12.9719, longitude=77.6412), # MG Road
            models.Driver(name="Vikram", latitude=12.9592, longitude=77.6433) # HSR Layout
        ]
        db.add_all(drivers_data)

        # --- Riders ---
        print("Seeding riders...")
        riders_data = [
            models.Rider(name="Anjali"),
            models.Rider(name="Ben"),
            models.Rider(name="Catherine"),
            models.Rider(name="David"),
            models.Rider(name="Elina")
        ]
        db.add_all(riders_data)
        
        db.commit()
        print("✅ Success! Database reset with new Commute schema.")

    except Exception as e:
        print(f"An error occurred: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()