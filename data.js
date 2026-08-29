/* ==========================================================================
   ResQPath — Emergency Data & Content Store
   ========================================================================== */

/**
 * Mock Disaster Alerts
 * Each alert object has separate 'category' (Weather/Safety/Traffic)
 * and 'severity' (Critical/Warning/Info) properties.
 */
const DISASTER_ALERTS = [
  {
    id: "ALT-1001",
    title: "Severe Urban Flash Flood Warning",
    description: "Water logging reported across low-lying areas. Water levels rising near Central River basin.",
    category: "Weather",
    severity: "Critical",
    location: "Downtown Sector 4 & Central Basin",
    coordinates: { lat: 12.9716, lng: 77.5946 },
    timestamp: "10 mins ago",
    affectedRadiusKm: 5.5,
    actionRequired: "Evacuate low floors immediately. Head to elevated shelters."
  },
  {
    id: "ALT-1002",
    title: "Major Highway Bridge Collapse & Traffic Blockade",
    description: "Overpass collapsed due to heavy rainfall. All lanes blocked on East-West Bypass Road.",
    category: "Traffic",
    severity: "Critical",
    location: "East-West Highway KM 14",
    coordinates: { lat: 12.9820, lng: 77.6080 },
    timestamp: "25 mins ago",
    affectedRadiusKm: 3.0,
    actionRequired: "Reroute through Ring Road. Keep emergency corridors clear for rescue vehicles."
  },
  {
    id: "ALT-1003",
    title: "High-Voltage Power Line Hazard",
    description: "Storm damaged electrical transformer, snapped live wires hanging over main street.",
    category: "Safety",
    severity: "Warning",
    location: "Oakwood Avenue, North District",
    coordinates: { lat: 12.9650, lng: 77.5810 },
    timestamp: "45 mins ago",
    affectedRadiusKm: 1.2,
    actionRequired: "Maintain a 100m distance from fallen cables. Power grid team dispatched."
  },
  {
    id: "ALT-1004",
    title: "Heavy Rainfall & Gale Force Wind Advisory",
    description: "Continuous precipitation expected for the next 12 hours with gusts up to 70 km/h.",
    category: "Weather",
    severity: "Warning",
    location: "Greater Metro Area",
    coordinates: { lat: 12.9750, lng: 77.5900 },
    timestamp: "1 hour ago",
    affectedRadiusKm: 25.0,
    actionRequired: "Secure loose outdoors equipment and stay indoors away from windows."
  },
  {
    id: "ALT-1005",
    title: "Chemical Spill Cleanup Operation",
    description: "Minor industrial solvent spill from overturned transport tanker. Containment underway.",
    category: "Safety",
    severity: "Info",
    location: "Industrial Zone 2, Warehouse Corridor",
    coordinates: { lat: 12.9510, lng: 77.6200 },
    timestamp: "2 hours ago",
    affectedRadiusKm: 0.8,
    actionRequired: "Hazmat team on site. Area restricted to authorized personnel only."
  },
  {
    id: "ALT-1006",
    title: "Emergency Relief Water Distribution Station Open",
    description: "Clean drinking water and emergency rations available at Community Center 5.",
    category: "Safety",
    severity: "Info",
    location: "Westside Community Grounds",
    coordinates: { lat: 12.9600, lng: 77.5700 },
    timestamp: "3 hours ago",
    affectedRadiusKm: 4.0,
    actionRequired: "Bring clean containers. Rations distributed free of charge."
  }
];

/**
 * Mock Safe Zones & Nearby Services
 */
const SAFE_ZONES = [
  {
    id: "SZ-201",
    name: "City Central Emergency Hospital",
    type: "hospital",
    address: "45 Emergency Plaza, Medical District",
    phone: "+1-800-555-0199",
    status: "Available",
    coordinates: { lat: 12.9725, lng: 77.5930 },
    distanceKm: 0.8,
    capacity: "45 beds open",
    facilities: ["ICU", "Trauma Unit", "24/7 ER", "Ambulance Hub"]
  },
  {
    id: "SZ-202",
    name: "Metro Central Police Headquarters",
    type: "police",
    address: "100 Law Enforcement Boulevard",
    phone: "+1-800-555-0100",
    status: "Available",
    coordinates: { lat: 12.9680, lng: 77.5890 },
    distanceKm: 1.2,
    capacity: "Active Command Center",
    facilities: ["Dispatch Center", "Armed Response", "Search & Rescue Unit"]
  },
  {
    id: "SZ-203",
    name: "District 4 Central Fire Station",
    type: "fire",
    address: "12 Firehouse Lane, Civic Center",
    phone: "+1-800-555-0101",
    status: "Available",
    coordinates: { lat: 12.9760, lng: 77.6010 },
    distanceKm: 1.5,
    capacity: "3 Engines Ready",
    facilities: ["Heavy Rescue Apparatus", "Water Pumper", "Boat Rescue Unit"]
  },
  {
    id: "SZ-204",
    name: "St. Jude Elevated Community Shelter",
    type: "shelter",
    address: "88 Highland Road, High Ground Zone",
    phone: "+1-800-555-0177",
    status: "Available",
    coordinates: { lat: 12.9850, lng: 77.5980 },
    distanceKm: 2.1,
    capacity: "120/300 occupied",
    facilities: ["Food Rations", "Clean Water", "Medical First Aid", "Backup Power Generator"]
  },
  {
    id: "SZ-205",
    name: "Northside Emergency General Clinic",
    type: "hospital",
    address: "302 North Cross Road",
    phone: "+1-800-555-0144",
    status: "Occupied",
    coordinates: { lat: 12.9910, lng: 77.6120 },
    distanceKm: 3.4,
    capacity: "Near capacity (5 beds left)",
    facilities: ["Outpatient Emergency", "Basic Surgery", "Pharmacy"]
  },
  {
    id: "SZ-206",
    name: "Grand Sports Arena Disaster Shelter",
    type: "shelter",
    address: "500 Stadium Boulevard",
    phone: "+1-800-555-0188",
    status: "Full",
    coordinates: { lat: 12.9450, lng: 77.5750 },
    distanceKm: 4.8,
    capacity: "500/500 full",
    facilities: ["Mass Accommodation", "Food Camp", "Helipad Access"]
  }
];

/**
 * Mock Community Volunteers List
 */
const VOLUNTEERS = [
  {
    id: "VOL-301",
    name: "Dr. Sarah Jenkins",
    role: "Paramedic & First Aid Specialist",
    skills: ["Trauma Care", "CPR Certified", "Emergency Triage"],
    status: "Available",
    coordinates: { lat: 12.9730, lng: 77.5980 },
    distanceKm: 0.6,
    phone: "+1-555-012-3456",
    rating: 4.9,
    completedRescues: 18
  },
  {
    id: "VOL-302",
    name: "Marcus Vance",
    role: "Search & Water Rescue Volunteer",
    skills: ["Inflatable Boat Handler", "Certified Swimmer", "Rope Rescue"],
    status: "Available",
    coordinates: { lat: 12.9690, lng: 77.6010 },
    distanceKm: 1.1,
    phone: "+1-555-014-7890",
    rating: 4.8,
    completedRescues: 24
  },
  {
    id: "VOL-303",
    name: "Elena Rostova",
    role: "Logistics & Supply Coordinator",
    skills: ["Food Distribution", "Inventory Control", "Ham Radio Operator"],
    status: "Busy",
    coordinates: { lat: 12.9600, lng: 77.5850 },
    distanceKm: 1.9,
    phone: "+1-555-018-2345",
    rating: 5.0,
    completedRescues: 31
  },
  {
    id: "VOL-304",
    name: "David Chen",
    role: "Electrical & HAM Radio Specialist",
    skills: ["Emergency Power", "Radio Comms", "Generator Repair"],
    status: "Available",
    coordinates: { lat: 12.9800, lng: 77.6100 },
    distanceKm: 2.3,
    phone: "+1-555-019-6789",
    rating: 4.7,
    completedRescues: 12
  },
  {
    id: "VOL-305",
    name: "Aisha Patel",
    role: "Elderly & Child Support Helper",
    skills: ["Pediatric Care", "Mobility Assistance", "Psychological First Aid"],
    status: "Offline",
    coordinates: { lat: 12.9500, lng: 77.5700 },
    distanceKm: 3.5,
    phone: "+1-555-011-4321",
    rating: 4.9,
    completedRescues: 15
  }
];

/**
 * Emergency Helpline Directory
 */
const HELPLINE_DIRECTORY = [
  {
    id: "HL-1",
    service: "Police Emergency Control Room",
    number: "100",
    description: "Law enforcement, urgent safety threat, security response.",
    category: "Police",
    available24x7: true
  },
  {
    id: "HL-2",
    service: "National Ambulance & Medical Services",
    number: "102",
    description: "Medical emergency dispatch, patient transportation, critical care.",
    category: "Medical",
    available24x7: true
  },
  {
    id: "HL-3",
    service: "Fire & Rescue Department",
    number: "101",
    description: "Fire hazards, structural collapse, building entrapment.",
    category: "Fire",
    available24x7: true
  },
  {
    id: "HL-4",
    service: "National Disaster Response Helpline",
    number: "1078",
    description: "NDRF control room, severe flood/cyclone/landslide emergency coordination.",
    category: "Disaster",
    available24x7: true
  },
  {
    id: "HL-5",
    service: "Women & Child Emergency Helpline",
    number: "1091",
    description: "Specialized assistance for women, children, and vulnerable individuals.",
    category: "Safety",
    available24x7: true
  },
  {
    id: "HL-6",
    service: "Senior Citizen Assistance Line",
    number: "14567",
    description: "Dedicated helpline for elderly citizens requiring urgent aid or evacuation.",
    category: "Support",
    available24x7: true
  }
];

/**
 * Help Request Categories
 */
const HELP_CATEGORIES = [
  {
    id: "CAT-MED",
    label: "Medical Assistance",
    icon: "🏥",
    description: "Injuries, urgent medication needs, ambulance dispatch request"
  },
  {
    id: "CAT-ELD",
    label: "Elderly Assistance",
    icon: "🧑‍🦯",
    description: "Mobility aid, prescription delivery, specialized care for seniors"
  },
  {
    id: "CAT-CHD",
    label: "Child Support",
    icon: "👶",
    description: "Infant formula, diapers, child safety and emergency shelter"
  },
  {
    id: "CAT-FOD",
    label: "Food & Water",
    icon: "🥫",
    description: "Clean drinking water, non-perishable food emergency rations"
  },
  {
    id: "CAT-SHL",
    label: "Shelter",
    icon: "🏕️",
    description: "Evacuation assistance, dry temporary shelter accommodations"
  },
  {
    id: "CAT-OTH",
    label: "Other Help",
    icon: "🆘",
    description: "Power outage, trapped pets, general emergency assistance"
  }
];
