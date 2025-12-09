from sqlalchemy import create_engine, text
from database import DATABASE_URL

def update_schema():
    engine = create_engine(DATABASE_URL)
    with engine.connect() as conn:
        # Add scheduled_pickup_time to rides
        try:
            conn.execute(text("ALTER TABLE rides ADD COLUMN scheduled_pickup_time VARCHAR"))
            print("Added scheduled_pickup_time to rides table.")
        except Exception as e:
            print(f"Error adding scheduled_pickup_time (might already exist): {e}")

        # Add favorite_driver_id to commute_schedules
        try:
            conn.execute(text("ALTER TABLE commute_schedules ADD COLUMN favorite_driver_id INTEGER REFERENCES drivers(id)"))
            print("Added favorite_driver_id to commute_schedules table.")
        except Exception as e:
            print(f"Error adding favorite_driver_id (might already exist): {e}")
            
        conn.commit()

if __name__ == "__main__":
    update_schema()
