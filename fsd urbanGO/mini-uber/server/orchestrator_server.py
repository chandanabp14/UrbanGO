import asyncio
import math
import datetime
import random
from fastapi import FastAPI, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
import models
from database import get_db, SessionLocal, engine

# Ensure tables are created on startup
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="UrbanGO Orchestrator",
    description="Accepts ride requests, manages commute subscriptions, and runs matching."
)

# --- Pydantic Models ---
class RideRequest(BaseModel):
    rider_id: int
    start_location_name: str
    destination_location_name: str

class ScheduleRequest(BaseModel):
    rider_id: int
    pickup_loc: str
    drop_loc: str
    pickup_time: str # Format "HH:MM"
    return_time: str # Format "HH:MM"
    favorite_driver_id: int = None  # Optional favorite driver

# --- Helper Functions ---
def calculate_distance(lat1, lon1, lat2, lon2):
    return math.sqrt((lat2 - lat1)**2 + (lon2 - lon1)**2)

# --- Core Orchestrator Logic ---
async def run_matching_orchestrator():
    """
    Background process that matches ANY pending ride (On-Demand OR Commute).
    """
    print("Orchestrator background task started...")
    while True:
        db: Session = SessionLocal()
        try:
            # 1. FIFO: Find the oldest pending ride
            pending_ride = db.query(models.Ride)\
                             .filter(models.Ride.status == "pending")\
                             .order_by(models.Ride.created_at)\
                             .first()

            if pending_ride:
                print(f"Orchestrator: Processing Ride #{pending_ride.id} ({'Commute' if pending_ride.is_commute_ride else 'On-Demand'})...")
                
                # 2. Find available drivers
                available_drivers = db.query(models.Driver).filter(models.Driver.is_available == True).all()

                if available_drivers:
                    # Use random selection for fair distribution
                    # (All drivers start at same location, so distance-based matching always picks the same driver)
                    best_driver = random.choice(available_drivers)
                    
                    # 3. Assign Driver
                    pending_ride.driver_id = best_driver.id
                    pending_ride.status = "assigned"
                    best_driver.is_available = False
                    db.commit()
                    print(f"✅ ASSIGNED: Ride #{pending_ride.id} -> Driver {best_driver.name}")
                else:
                    print(f"⏳ No drivers available for Ride #{pending_ride.id}")

        except Exception as e:
            print(f"Orchestrator Error: {e}")
            db.rollback()
        finally:
            db.close()
        
        await asyncio.sleep(5)

@app.on_event("startup")
async def startup_event():
    asyncio.create_task(run_matching_orchestrator())

# --- API Endpoints ---

@app.post("/book-ride", status_code=201)
def book_ride(request: RideRequest, db: Session = Depends(get_db)):
    """Normal on-demand booking"""
    new_ride = models.Ride(
        rider_id=request.rider_id,
        start_location_name=request.start_location_name,
        destination_location_name=request.destination_location_name,
        status="pending",
        is_commute_ride=False
    )
    db.add(new_ride); db.commit(); db.refresh(new_ride)
    return {"message": "Ride requested.", "ride_id": new_ride.id}

@app.post("/commute/subscribe")
def subscribe_commute(request: ScheduleRequest, db: Session = Depends(get_db)):
    """Activate a Commute Pass for a rider"""
    rider = db.query(models.Rider).filter(models.Rider.id == request.rider_id).first()
    if not rider: raise HTTPException(status_code=404, detail="Rider not found")
    
    # Update rider status
    rider.has_commute_pass = True
    
    # Create the schedule
    new_schedule = models.CommuteSchedule(
        rider_id=request.rider_id,
        pickup_location=request.pickup_loc,
        drop_location=request.drop_loc,
        pickup_time=request.pickup_time,
        return_time=request.return_time,
        favorite_driver_id=request.favorite_driver_id
    )
    db.add(new_schedule)
    db.commit()
    return {"message": "Commute Pass Activated! Daily schedule set."}

@app.post("/commute/generate-daily")
def generate_daily_rides(db: Session = Depends(get_db)):
    """
    ADMIN TRIGGER: Simulates the system waking up at 12:00 AM to schedule rides.
    It creates actual 'Ride' entries for every active subscriber.
    """
    schedules = db.query(models.CommuteSchedule).filter(models.CommuteSchedule.is_active == True).all()
    count = 0
    
    for sch in schedules:
        # 1. Create Morning Ride
        morning_ride = models.Ride(
            rider_id=sch.rider_id,
            start_location_name=f"{sch.pickup_location} (Scheduled {sch.pickup_time})",
            destination_location_name=sch.drop_location,
            status="assigned" if sch.favorite_driver_id else "pending",
            is_commute_ride=True,
            scheduled_pickup_time=sch.pickup_time,
            driver_id=sch.favorite_driver_id
        )
        db.add(morning_ride)
        count += 1
        
        # 2. Create Return Ride (if time exists)
        if sch.return_time:
            return_ride = models.Ride(
                rider_id=sch.rider_id,
                start_location_name=f"{sch.drop_location} (Scheduled {sch.return_time})",
                destination_location_name=sch.pickup_location,
                status="assigned" if sch.favorite_driver_id else "pending",
                is_commute_ride=True,
                scheduled_pickup_time=sch.return_time,
                driver_id=sch.favorite_driver_id
            )
            db.add(return_ride)
            count += 1
            
    db.commit()
    return {"message": f"System generated {count} rides from {len(schedules)} subscriptions."}

if __name__ == "__main__":
    import uvicorn
    # reload=True ensures changes apply immediately
    uvicorn.run("orchestrator_server:app", host="127.0.0.1", port=7001, reload=True)