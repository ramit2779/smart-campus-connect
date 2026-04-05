/**
 * Mock parking slot data for campus areas (frontend simulation only).
 * Each slot: id, slotId, area, areaName, vehicleType, status, distanceFromGate, areaPriority.
 * Used by Parking module and for recommendation logic (priority + distance).
 */
export const initialParkingData = [
  { id: 'TPA-01', slotId: 'TPA-01', area: 'Tech Park Avenue Parking (Bike and Scooty)', areaName: 'Tech Park Avenue Parking (Bike and Scooty)', vehicleType: 'Bike', status: 'free', distanceFromGate: 180, areaPriority: 5 },
  { id: 'TPA-02', slotId: 'TPA-02', area: 'Tech Park Avenue Parking (Bike and Scooty)', areaName: 'Tech Park Avenue Parking (Bike and Scooty)', vehicleType: 'Scooty', status: 'occupied', distanceFromGate: 190, areaPriority: 5 },
  { id: 'TPR-01', slotId: 'TPR-01', area: 'TP Avenue Right Side Parking (Bike and Scooty)', areaName: 'TP Avenue Right Side Parking (Bike and Scooty)', vehicleType: 'Bike', status: 'free', distanceFromGate: 200, areaPriority: 4 },
  { id: 'TPR-02', slotId: 'TPR-02', area: 'TP Avenue Right Side Parking (Bike and Scooty)', areaName: 'TP Avenue Right Side Parking (Bike and Scooty)', vehicleType: 'Scooty', status: 'free', distanceFromGate: 210, areaPriority: 4 },
  { id: 'JCP-01', slotId: 'JCP-01', area: 'Java Canteen Parking (Bike and Scooty)', areaName: 'Java Canteen Parking (Bike and Scooty)', vehicleType: 'Bike', status: 'occupied', distanceFromGate: 260, areaPriority: 3 },
  { id: 'JCP-02', slotId: 'JCP-02', area: 'Java Canteen Parking (Bike and Scooty)', areaName: 'Java Canteen Parking (Bike and Scooty)', vehicleType: 'Scooty', status: 'free', distanceFromGate: 250, areaPriority: 3 },
  { id: 'BLP-01', slotId: 'BLP-01', area: 'Bell Labs Parking (Bike and Scooty)', areaName: 'Bell Labs Parking (Bike and Scooty)', vehicleType: 'Bike', status: 'free', distanceFromGate: 230, areaPriority: 4 },
  { id: 'BLP-02', slotId: 'BLP-02', area: 'Bell Labs Parking (Bike and Scooty)', areaName: 'Bell Labs Parking (Bike and Scooty)', vehicleType: 'Scooty', status: 'occupied', distanceFromGate: 235, areaPriority: 4 },
  { id: 'CLP-01', slotId: 'CLP-01', area: 'Chemistry Lab Parking (Cars)', areaName: 'Chemistry Lab Parking (Cars)', vehicleType: 'Car', status: 'free', distanceFromGate: 300, areaPriority: 3 },
  { id: 'CLP-02', slotId: 'CLP-02', area: 'Chemistry Lab Parking (Cars)', areaName: 'Chemistry Lab Parking (Cars)', vehicleType: 'Car', status: 'occupied', distanceFromGate: 310, areaPriority: 3 },
  { id: 'SHR-01', slotId: 'SHR-01', area: 'SRM Hotel Road Parking (Cars and Bike)', areaName: 'SRM Hotel Road Parking (Cars and Bike)', vehicleType: 'Car', status: 'free', distanceFromGate: 220, areaPriority: 4 },
  { id: 'SHR-02', slotId: 'SHR-02', area: 'SRM Hotel Road Parking (Cars and Bike)', areaName: 'SRM Hotel Road Parking (Cars and Bike)', vehicleType: 'Bike', status: 'occupied', distanceFromGate: 215, areaPriority: 4 },
  { id: 'FLP-01', slotId: 'FLP-01', area: 'Fab Labs Parking (Bike and Scooty)', areaName: 'Fab Labs Parking (Bike and Scooty)', vehicleType: 'Bike', status: 'free', distanceFromGate: 260, areaPriority: 3 },
  { id: 'FLP-02', slotId: 'FLP-02', area: 'Fab Labs Parking (Bike and Scooty)', areaName: 'Fab Labs Parking (Bike and Scooty)', vehicleType: 'Scooty', status: 'free', distanceFromGate: 270, areaPriority: 3 },
  { id: 'MBH-01', slotId: 'MBH-01', area: 'M Block Hostel Road Parking (Bike and Scooty)', areaName: 'M Block Hostel Road Parking (Bike and Scooty)', vehicleType: 'Bike', status: 'occupied', distanceFromGate: 340, areaPriority: 2 },
  { id: 'MBH-02', slotId: 'MBH-02', area: 'M Block Hostel Road Parking (Bike and Scooty)', areaName: 'M Block Hostel Road Parking (Bike and Scooty)', vehicleType: 'Scooty', status: 'free', distanceFromGate: 335, areaPriority: 2 },
  { id: 'DBP-01', slotId: 'DBP-01', area: 'Dental Block Parking (Bike and Scooty)', areaName: 'Dental Block Parking (Bike and Scooty)', vehicleType: 'Bike', status: 'free', distanceFromGate: 280, areaPriority: 3 },
  { id: 'DBP-02', slotId: 'DBP-02', area: 'Dental Block Parking (Bike and Scooty)', areaName: 'Dental Block Parking (Bike and Scooty)', vehicleType: 'Scooty', status: 'occupied', distanceFromGate: 285, areaPriority: 3 },
  { id: 'MCP-01', slotId: 'MCP-01', area: 'Medical College Parking (Car and Bike)', areaName: 'Medical College Parking (Car and Bike)', vehicleType: 'Car', status: 'free', distanceFromGate: 320, areaPriority: 2 },
  { id: 'MCP-02', slotId: 'MCP-02', area: 'Medical College Parking (Car and Bike)', areaName: 'Medical College Parking (Car and Bike)', vehicleType: 'Bike', status: 'free', distanceFromGate: 315, areaPriority: 2 },
];
