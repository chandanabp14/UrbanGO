from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models
from sqlalchemy import text

def reset_data():
    db = SessionLocal()
    try:
        # Delete all rides and schedules
        db.query(models.Ride).delete()
        db.query(models.CommuteSchedule).delete()
        db.commit()
        print("✅ Database cleared: All rides and schedules deleted.")
        
        # Reset drivers to available
        db.execute(text("UPDATE drivers SET is_available = true"))
        db.commit()
        print("✅ Drivers reset to Available.")
        
    except Exception as e:
        print(f"Error resetting data: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    reset_data()
