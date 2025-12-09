from fastapi import FastAPI, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
import models
from database import get_db, engine
from datetime import datetime, timedelta

# Ensure tables are created (idempotent)
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="API Gateway (State Manager)",
    description="Manages driver/ride state. Runs on Port 9000."
)

# --- Pydantic Models for Input Validation ---
class DriverStatusUpdate(BaseModel):
    is_available: bool

class DriverLocationUpdate(BaseModel):
    latitude: float
    longitude: float

class RideStatusUpdate(BaseModel):
    status: str  # "accepted", "in_progress", "completed"

# --- Helper Functions ---
def is_driver_reserved_for_commute(driver_id: int, db: Session) -> dict:
    """
    Check if driver is reserved for upcoming commute ride (within 10 min window).
    Returns: {"reserved": bool, "ride_id": int or None, "minutes_until": int or None}
    """
    now = datetime.now()
    
    # Find commute rides assigned to this driver with scheduled pickup time
    commute_rides = db.query(models.Ride).filter(
        models.Ride.driver_id == driver_id,
        models.Ride.is_commute_ride == True,
        models.Ride.status.in_(["assigned", "accepted"]),
        models.Ride.scheduled_pickup_time.isnot(None)
    ).all()
    
    for ride in commute_rides:
        # Parse scheduled time (format: "HH:MM")
        try:
            pickup_hour, pickup_min = map(int, ride.scheduled_pickup_time.split(':'))
            scheduled_time = now.replace(hour=pickup_hour, minute=pickup_min, second=0)
            
            # Check if within 10-minute window
            time_diff = (scheduled_time - now).total_seconds() / 60
            if 0 <= time_diff <= 10:
                return {
                    "reserved": True,
                    "ride_id": ride.id,
                    "minutes_until": int(time_diff)
                }
        except ValueError:
            continue
    
    return {"reserved": False, "ride_id": None, "minutes_until": None}

# --- API Endpoints ---

@app.get("/rides/{ride_id}/status", summary="Check Ride Status")
def get_ride_status(ride_id: int, db: Session = Depends(get_db)):
    """
    (Rider Client) Polls this to see if a driver has been assigned.
    """
    ride = db.query(models.Ride).filter(models.Ride.id == ride_id).first()
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found.")

    driver_details = None
    if ride.driver_id:
        driver = db.query(models.Driver).filter(models.Driver.id == ride.driver_id).first()
        if driver:
            driver_details = {"id": driver.id, "name": driver.name}

    return {
        "ride_id": ride.id, 
        "status": ride.status, 
        "driver": driver_details
    }


@app.put("/drivers/{driver_id}/status", summary="Update Driver Availability")
def update_driver_status(driver_id: int, request: DriverStatusUpdate, db: Session = Depends(get_db)):
    """
    (Driver Client) Sets driver to Online/Offline.
    """
    driver = db.query(models.Driver).filter(models.Driver.id == driver_id).first()
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found.")
    
    driver.is_available = request.is_available
    db.commit()
    
    status = "Available" if driver.is_available else "Unavailable"
    return {"message": f"Driver {driver.name} is now {status}."}


@app.post("/drivers/{driver_id}/location", summary="Update Driver Location")
def update_driver_location(driver_id: int, request: DriverLocationUpdate, db: Session = Depends(get_db)):
    """
    (Driver Client) Updates GPS coordinates.
    """
    driver = db.query(models.Driver).filter(models.Driver.id == driver_id).first()
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found.")

    driver.latitude = request.latitude
    driver.longitude = request.longitude
    db.commit()
    
    return {"message": f"Location updated for driver {driver.name}."}


@app.get("/drivers/{driver_id}/rides", summary="Get Driver's Assigned Rides")
def get_driver_rides(driver_id: int, db: Session = Depends(get_db)):
    """
    Get all rides assigned to this driver, PRIORITIZED: Commute first, then regular.
    Also checks if driver is in 10-min reservation window.
    """
    driver = db.query(models.Driver).filter(models.Driver.id == driver_id).first()
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found.")
    
    # Check reservation status
    reservation = is_driver_reserved_for_commute(driver_id, db)
    
    # Get all rides
    rides = db.query(models.Ride).filter(
        models.Ride.driver_id == driver_id,
        models.Ride.status.in_(["assigned", "accepted", "in_progress"])
    ).all()
    
    # Separate and prioritize
    commute_rides = []
    regular_rides = []
    
    for ride in rides:
        rider = db.query(models.Rider).filter(models.Rider.id == ride.rider_id).first()
        ride_data = {
            "ride_id": ride.id,
            "rider_name": rider.name if rider else "Unknown",
            "pickup": ride.start_location_name,
            "destination": ride.destination_location_name,
            "status": ride.status,
            "is_commute": ride.is_commute_ride,
            "scheduled_time": ride.scheduled_pickup_time
        }
        
        if ride.is_commute_ride:
            commute_rides.append(ride_data)
        else:
            regular_rides.append(ride_data)
    
    # If reserved, hide regular rides
    if reservation["reserved"]:
        regular_rides = []
    
    return {
        "rides": commute_rides + regular_rides,  # Commute first!
        "reservation_status": reservation
    }


@app.put("/rides/{ride_id}/status", summary="Update Ride Status")
def update_ride_status(ride_id: int, request: RideStatusUpdate, db: Session = Depends(get_db)):
    """
    (Driver Client) Update ride status (accept, start, complete).
    """
    ride = db.query(models.Ride).filter(models.Ride.id == ride_id).first()
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found.")
    
    ride.status = request.status
    
    # If ride is completed, make driver available again
    if request.status == "completed":
        driver = db.query(models.Driver).filter(models.Driver.id == ride.driver_id).first()
        if driver:
            driver.is_available = True
    
    db.commit()
    
    return {"message": f"Ride {ride_id} status updated to {request.status}."}


if __name__ == "__main__":
    import uvicorn
    # IMPORTANT: This runs on Port 9000
    print("Starting API Gateway on http://127.0.0.1:9000")
    uvicorn.run("api_gateway:app", host="127.0.0.1", port=9000, reload=True)