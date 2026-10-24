// Fictional demonstration data for November 9, 2026.
export default {
  "id": "tree",
  "title": "Pole 1840-31-0008 · Insulator",
  "officialId": "OUT-1001",
  "detectedAt": "08:30",
  "originalMembers": 850,
  "substation": "Heritage",
  "feeder": "F-05",
  "location": "Rogers Road, Wake Forest",
  "coordinates": [
    35.981,
    -78.512
  ],
  "crew": {
    "id": "CREW-3",
    "name": "Crew 3",
    "members": [
      "Chase Kearney",
      "Nate Reichel",
      "Luke Retzloff"
    ],
    "activity": "Repair and restoration completed"
  },
  "assignedAt": "08:35",
  "dispatcher": "Dispatcher",
  "additionalPeople": [
    {
      "name": "Jacob",
      "role": "Crew Lead"
    }
  ],
  "communication": {
    "id": "COMM-1001",
    "readyAt": "09:32",
    "sentAt": "09:34",
    "audience": 850,
    "group": "All affected services",
    "channel": "SMS",
    "text": "Our crew has identified additional equipment damage following a tree-related outage. A replacement part is being obtained, and the current estimated restoration time is 10:40 AM.",
    "relatedEventId": "tree-0930"
  },
  "workLocations": [
  {
    "at": "09:30",
    "assetId": "1840-31-0008",
    "eventId": "tree-0930",
    "location": "Pole 1840-31-0008"
  }
],
  "topology": [
    {
      "id": "F-05",
      "name": "Feeder 5",
      "type": "Feeder",
      "upstream": [],
      "offset": [
        -0.004,
        -0.007
      ],
      "downstream": [
        "R-05"
      ]
    },
    {
      "id": "R-05",
      "observation": "SCADA lockout recorded",
      "observedAt": "08:30",
      "name": "R-05",
      "type": "Recloser",
      "upstream": [
        "F-05"
      ],
      "offset": [
        -0.002,
        -0.004
      ],
      "downstream": [
        "L-05-18"
      ]
    },
    {
      "id": "L-05-18",
      "name": "L-05-18",
      "type": "Line section",
      "upstream": [
        "R-05"
      ],
      "offset": [
        -0.001,
        -0.002
      ],
      "downstream": [
        "1840-31-0008"
      ]
    },
    {
      "id": "1840-31-0008",
      "name": "Pole 1840-31-0008",
      "type": "Pole",
      "upstream": [
        "L-05-18"
      ],
      "offset": [
        0,
        0
      ],
      "phase": "B",
      "downstream": [
        "INS-1001",
        "L-05-19"
      ]
    },
    {
      "id": "INS-1001",
      "name": "Insulator · pole 1840-31-0008",
      "type": "Insulator",
      "upstream": [
        "1840-31-0008"
      ],
      "offset": [
        0.0003,
        0.0004
      ],
      "phase": "B",
      "damage": "Broken insulator",
      "confirmedAt": "09:30",
      "downstream": []
    },
    {
      "id": "L-05-19",
      "name": "L-05-19",
      "type": "Line section",
      "upstream": [
        "1840-31-0008"
      ],
      "offset": [
        0.002,
        0.003
      ],
      "downstream": []
    },
    {
      "id": "ACCESS-1001",
      "name": "Access · Rogers Road",
      "type": "Access location",
      "upstream": [],
      "offset": [
        -0.001,
        0.002
      ],
      "downstream": []
    }
  ],
  "snapshots": [
    {
      "at": "08:30",
      "stage": "reported",
      "etr": "2 hr from report",
      "etrType": "historical",
      "etrSource": "historical",
      "etrCondition": "current"
    },
    {
      "at": "08:35",
      "stage": "awaiting",
      "awaitingReason": "crew",
      "awaitingDetail": "Crew assignment / availability"
    },
    {
      "at": "08:50",
      "stage": "investigating"
    },
    {
      "at": "09:05",
      "etr": "09:55",
      "etrType": "confirmed",
      "etrSource": "crew-reported",
      "etrCondition": "current"
    },
    {
      "at": "09:30",
      "stage": "awaiting",
      "etr": "10:40",
      "etrType": "confirmed",
      "previousEtr": "09:55",
      "failedEquipment": "INS-1001",
      "etrSource": "crew-reported",
      "etrCondition": "revised",
      "awaitingReason": "materials",
      "awaitingDetail": "Replacement insulator from Truck 357"
    },
    {
      "at": "10:37",
      "stage": "restored",
      "restoredCount": 850,
      "restoredAt": "10:37"
    },
    {
      "at": "10:55",
      "stage": "restored",
      "headline": "Power restored following tree and insulator repairs",
      "summary": "A recloser lockout on Feeder 5 at Heritage Substation interrupted service to 850 members. The crew found a tree leaning on the line and subsequently discovered a broken insulator at pole 1840-31-0008 near Rogers Road. After obtaining the replacement from Truck 357, crews completed the repair and restored service at 10:37 AM.",
      "activity": "Repair and restoration completed"
    }
  ],
  "events": [
    {
      "id": "tree-0830",
      "time": "08:30",
      "title": "Feeder interruption detected",
      "description": "SCADA reports a recloser lockout at Heritage Substation on Feeder 5. Meter notifications support an interruption affecting approximately 850 members. Source: SCADA / AMI",
      "category": "system",
      "sourceSystem": "SCADA · AMI",
      "equipmentIds": [
        "F-05",
        "R-05"
      ],
      "changes": [],
      "evidence": [
        "OUT-1001 · synthetic system record"
      ],
      "actor": {
        "kind": "system",
        "name": "SCADA · AMI",
        "role": ""
      },
      "message": "SCADA reports a recloser lockout at Heritage Substation on Feeder 5. Meter notifications support an interruption affecting approximately 850 members."
    },
    {
      "id": "tree-0835",
      "time": "08:35",
      "title": "Crew assigned",
      "description": "Chase, Nate, and Luke are assigned to Feeder 5. Head toward Heritage when available.",
      "category": "field",
      "sourceSystem": "Jacob",
      "equipmentIds": [],
      "changes": [
        [
          "Crew status",
          "",
          "Assigned · Queued"
        ]
      ],
      "evidence": [
        "OUT-1001 · synthetic assignment record"
      ],
      "actor": {
        "kind": "person",
        "name": "Jacob",
        "role": "Crew Lead"
      },
      "message": "Chase, Nate, and Luke are assigned to Feeder 5. Head toward Heritage when available.",
      "original": "Chase, Nate, and Luke are assigned to Feeder 5. Head toward Heritage when available."
    },
    {
      "id": "tree-0850",
      "time": "08:50",
      "title": "Crew arrives",
      "description": "We're at the feeder. Going to ride the line and see what we can find.",
      "category": "field",
      "sourceSystem": "Crew 3",
      "equipmentIds": [],
      "changes": [],
      "evidence": [
        "OUT-1001 · synthetic field activity record"
      ],
      "actor": {
        "kind": "person",
        "name": "Crew 3",
        "role": "Field crew"
      },
      "message": "We're at the feeder. Going to ride the line and see what we can find.",
      "original": "We're at the feeder. Going to ride the line and see what we can find."
    },
    {
      "id": "tree-0905",
      "time": "09:05",
      "title": "Tree found on line",
      "description": "Found a tree leaning on the line near Rogers Road. Checking for anything else damaged.",
      "category": "field",
      "sourceSystem": "Crew 3",
      "equipmentIds": [
        "L-05-18"
      ],
      "changes": [],
      "evidence": [
        "OUT-1001 · synthetic field report record"
      ],
      "original": "Found a tree leaning on the line near Rogers Road. Checking for anything else damaged.",
      "actor": {
        "kind": "person",
        "name": "Crew 3",
        "role": "Field crew"
      },
      "message": "Found a tree leaning on the line near Rogers Road. Checking for anything else damaged."
    },
    {
      "id": "tree-0930",
      "time": "09:30",
      "title": "Broken insulator discovered",
      "description": "Insulator's broken on pole 1840-31-0008. Need the replacement off Truck 357.",
      "category": "field",
      "sourceSystem": "Crew 3",
      "equipmentIds": [
        "1840-31-0008",
        "INS-1001"
      ],
      "changes": [
        [
          "ETR",
          "9:55 AM",
          "10:40 AM"
        ]
      ],
      "evidence": [
        "OUT-1001 · synthetic field report / etr revision record"
      ],
      "original": "Insulator's broken on pole 1840-31-0008. Need the replacement off Truck 357.",
      "actor": {
        "kind": "person",
        "name": "Crew 3",
        "role": "Field crew"
      },
      "message": "Insulator's broken on pole 1840-31-0008. Need the replacement off Truck 357."
    },
    {
      "id": "tree-0932",
      "time": "09:32",
      "title": "Member communication prepared",
      "description": "Our crew has identified additional equipment damage following a tree-related outage. A replacement part is being obtained, and the current estimated restoration time is 10:40 AM.",
      "category": "communication",
      "sourceSystem": "Simulated communication source",
      "equipmentIds": [],
      "changes": [],
      "evidence": [
        "OUT-1001 · synthetic communication record"
      ],
      "communicationId": "COMM-1001",
      "communicationStatus": "Ready",
      "relatedEventId": "tree-0930"
    },
    {
      "id": "tree-0934",
      "time": "09:34",
      "title": "Member update sent",
      "description": "The prepared restoration update was published through the simulated external communication process.",
      "category": "communication",
      "sourceSystem": "Simulated communication source",
      "equipmentIds": [],
      "changes": [],
      "evidence": [
        "OUT-1001 · synthetic communication record"
      ],
      "communicationId": "COMM-1001",
      "communicationStatus": "Sent",
      "relatedEventId": "tree-0930"
    },
    {
      "id": "tree-1020",
      "time": "10:20",
      "title": "Replacement obtained",
      "description": "Replacement equipment is available to the crew.",
      "category": "operational",
      "sourceSystem": "Crew 3",
      "equipmentIds": [
        "INS-1001"
      ],
      "changes": [],
      "evidence": [
        "OUT-1001 · synthetic resource update record"
      ],
      "actor": {
        "kind": "person",
        "name": "Crew 3",
        "role": "Field crew"
      },
      "message": "Replacement equipment is available to the crew."
    },
    {
      "id": "tree-1037",
      "time": "10:37",
      "title": "Power restored",
      "description": "Repair completed and service recorded as restored to all 850 affected members.",
      "category": "operational",
      "sourceSystem": "OMS",
      "equipmentIds": [
        "L-05-18"
      ],
      "changes": [],
      "evidence": [
        "OUT-1001 · synthetic restoration record"
      ],
      "actor": {
        "kind": "system",
        "name": "OMS",
        "role": ""
      },
      "message": "850 members restored."
    },
    {
      "id": "tree-1055",
      "time": "10:55",
      "title": "Restoration details finalized",
      "description": "Final cause and restoration details recorded.",
      "category": "operational",
      "sourceSystem": "OMS",
      "equipmentIds": [
        "INS-1001"
      ],
      "changes": [],
      "evidence": [
        "OUT-1001 · synthetic closeout record"
      ],
      "actor": {
        "kind": "system",
        "name": "OMS",
        "role": ""
      },
      "message": "Final cause and restoration details recorded."
    }
  ],
  "nameHistory": [
    {
      "at": "08:30",
      "name": "Feeder 5 · Rogers Road"
    },
    {
      "at": "09:30",
      "name": "Pole 1840-31-0008 · Insulator"
    }
  ]
};
