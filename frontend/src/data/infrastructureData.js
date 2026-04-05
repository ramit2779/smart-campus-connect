/**
 * Campus infrastructure: Overhead Tanks, Rain Water Harvesting,
 * RO Plants, Water Coolers, Bore Wells. Grouped by campus.
 */
export const infrastructureByCampus = {
  "Main Campus": {
    overheadTanks: [
      { id: "MC-OT-1", location: "Main Block (North)", capacityLiters: 100000 },
      { id: "MC-OT-2", location: "Tech Park", capacityLiters: 75000 },
      { id: "MC-OT-3", location: "CRC Block", capacityLiters: 80000 },
      { id: "MC-OT-4", location: "Hi-Tech Block", capacityLiters: 60000 },
      { id: "MC-OT-5", location: "University Building", capacityLiters: 90000 },
    ],
    rainWaterHarvesting: { pits: 3, locations: ["Main Block", "Tech Park", "CRC Block"] },
    roPlants: { count: 4, units: ["Main Block - Ground", "Tech Park - 1st Floor", "CRC - Ground", "University Building - 2nd Floor"] },
    waterCoolers: { count: 55, locations: ["Blocks A–E", "Labs", "Admin"] },
    boreWells: [
      { id: "MC-BW-1", location: "Near Main Gate" },
      { id: "MC-BW-2", location: "Tech Park rear" },
      { id: "MC-BW-3", location: "CRC Block east" },
      { id: "MC-BW-4", location: "University Building north" },
    ],
  },
  "Annexure I": {
    overheadTanks: [
      { id: "A1-OT-1", location: "B.Arch Annex", capacityLiters: 65000 },
      { id: "A1-OT-2", location: "Faculty of Management", capacityLiters: 70000 },
      { id: "A1-OT-3", location: "Engineering Block", capacityLiters: 55000 },
    ],
    rainWaterHarvesting: { pits: 2, locations: ["B.Arch Annex", "Faculty of Management"] },
    roPlants: { count: 3, units: ["B.Arch - Ground", "Faculty of Management - 1st Floor", "Engineering Block - Ground"] },
    waterCoolers: { count: 35, locations: ["All blocks and common areas"] },
    boreWells: [
      { id: "A1-BW-1", location: "B.Arch Annex west" },
      { id: "A1-BW-2", location: "Faculty of Management south" },
    ],
  },
  "Annexure II": {
    overheadTanks: [
      { id: "A2-OT-1", location: "Central block", capacityLiters: 85000 },
      { id: "A2-OT-2", location: "Hostel zone", capacityLiters: 50000 },
    ],
    rainWaterHarvesting: { pits: 2, locations: ["Central block", "Hostel zone"] },
    roPlants: { count: 2, units: ["Central block - Ground", "Hostel block - 1st Floor"] },
    waterCoolers: { count: 20, locations: ["Academic and hostel blocks"] },
    boreWells: [
      { id: "A2-BW-1", location: "Central block north" },
      { id: "A2-BW-2", location: "Hostel zone east" },
    ],
  },
  "Green Pearl Apartments": {
    overheadTanks: [
      { id: "GP-OT-1", location: "Tower A", capacityLiters: 45000 },
      { id: "GP-OT-2", location: "Tower B", capacityLiters: 45000 },
    ],
    rainWaterHarvesting: { pits: 1, locations: ["Common area"] },
    roPlants: { count: 1, units: ["Common lobby - Ground"] },
    waterCoolers: { count: 10, locations: ["Lobbies and common floors"] },
    boreWells: [
      { id: "GP-BW-1", location: "Between Tower A and B" },
      { id: "GP-BW-2", location: "Parking area east" },
    ],
  },
};

/** Totals across all campuses */
export const infrastructureTotals = {
  overheadTanks: 12,
  rainWaterHarvestingPits: 8,
  roPlants: 10,
  waterCoolers: 120,
  boreWells: 10,
};

export default infrastructureByCampus;
