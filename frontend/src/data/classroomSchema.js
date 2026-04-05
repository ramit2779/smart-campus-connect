/**
 * Classroom database schema and totals.
 * Use for validation, forms, and reporting.
 */
export const CLASSROOM_SCHEMA = {
  fields: [
    { key: "campus", label: "Campus", type: "string", required: true },
    { key: "blockName", label: "Block Name", type: "string", required: true },
    { key: "floor", label: "Floor", type: "number", required: true },
    { key: "roomNumber", label: "Room Number", type: "string", required: true },
    { key: "roomSizeSqFt", label: "Room Size (Sq.Ft)", type: "number", required: true },
    { key: "seatingCapacity", label: "Seating Capacity", type: "number", required: true },
    { key: "projector", label: "Projector", type: "boolean", required: true },
    { key: "wifi", label: "WiFi", type: "boolean", required: true },
    { key: "deskType", label: "Desk Type", type: "string", required: true },
  ],
  deskTypeOptions: ["Fixed", "Movable", "Theater", "Combination", "Seminar"],
};

export const CLASSROOM_TOTALS = {
  mainCampus: 106,
  universityBuilding: 74,
  annexureI: 163,
  total: 343,
};

export default CLASSROOM_SCHEMA;
