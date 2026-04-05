const parkingSpots = [
  { id: 1, name: "Tech Park Avenue Parking 1", lat: 12.8230, lng: 80.0448, capacity: 50, vehicleType: "Bike" },
  { id: 2, name: "Java Canteen Parking", lat: 12.8238, lng: 80.0461, capacity: 40, vehicleType: "Bike" },
  { id: 3, name: "Bell Labs Parking", lat: 12.8218, lng: 80.0440, capacity: 60, vehicleType: "Bike" },
  { id: 4, name: "Fab Labs Parking", lat: 12.8225, lng: 80.0455, capacity: 45, vehicleType: "Bike" },
  { id: 5, name: "Tech Park Ground Parking", lat: 12.8235, lng: 80.0435, capacity: 120, vehicleType: "Bike/Car" },
  { id: 6, name: "Tech Park Avenue Parking 2", lat: 12.8228, lng: 80.0442, capacity: 50, vehicleType: "Bike" },
  { id: 7, name: "Tech Park Avenue Professor Parking", lat: 12.8232, lng: 80.0438, capacity: 30, vehicleType: "Car" },
  { id: 8, name: "Medical College Parking", lat: 12.8210, lng: 80.0430, capacity: 80, vehicleType: "Car/Bike" },
];

function simulateOccupancy() {
  return parkingSpots.map((spot) => {
    const occupied = Math.floor(Math.random() * spot.capacity);
    const available = spot.capacity - occupied;
    const percentage = Math.round((occupied / spot.capacity) * 100);
    return {
      ...spot,
      occupied,
      available,
      percentage,
      congestionScore: percentage > 80 ? "High" : percentage > 50 ? "Medium" : "Low"
    };
  });
}

export { simulateOccupancy };
