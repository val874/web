// Fictional demonstration data for November 9, 2026.
export default {
  "id": "permanent",
  "title": "Pole P-1108 · Support hardware",
  "officialId": "OUT-1005",
  "detectedAt": "10:15",
  "originalMembers": 118,
  "substation": "Rural North",
  "feeder": "F-11",
  "location": "Rural Wake Forest service area",
  "coordinates": [
    36.025,
    -78.55
  ],
  "crew": {
    "id": "CREW-5",
    "name": "Crew 5",
    "members": [
      "Crew 5"
    ],
    "activity": "Emergency restoration completed"
  },
  "assignedAt": "10:35",
  "dispatcher": "Dispatcher",
  "additionalPeople": [
    {
      "name": "Field supervisor",
      "role": "Follow-up coordination"
    },
    {
      "name": "Service department",
      "role": "Permanent repair follow-up"
    }
  ],
  "communication": {
    "id": "COMM-1005",
    "readyAt": "12:25",
    "sentAt": "12:28",
    "audience": 118,
    "group": "118 restored services",
    "channel": "SMS",
    "text": "Power has been restored following repairs to damaged equipment in your area. Thank you for your patience.",
    "relatedEventId": "permanent-1222"
  },
  "workLocations": [
  {
    "at": "10:52",
    "assetId": "P-1108",
    "eventId": "permanent-1052",
    "location": "Near pole P-1108"
  }
],
  "topology": [
    {
      "id": "F-11",
      "name": "Feeder F-11",
      "type": "Feeder",
      "upstream": [],
      "offset": [
        -0.003,
        -0.005
      ],
      "downstream": [
        "S-11"
      ]
    },
    {
      "id": "S-11",
      "name": "S-11",
      "type": "Switch",
      "upstream": [
        "F-11"
      ],
      "offset": [
        -0.001,
        -0.002
      ],
      "downstream": [
        "P-1108"
      ]
    },
    {
      "id": "P-1108",
      "name": "P-1108",
      "type": "Pole",
      "upstream": [
        "S-11"
      ],
      "offset": [
        0,
        0
      ],
      "phase": "A",
      "damage": "Damaged overhead conductor support hardware",
      "confirmedAt": "10:52",
      "downstream": [
        "T-1108"
      ]
    },
    {
      "id": "T-1108",
      "name": "T-1108",
      "type": "Transformer",
      "upstream": [
        "P-1108"
      ],
      "offset": [
        0.002,
        0.003
      ],
      "downstream": []
    },
    {
      "id": "ACCESS-1005",
      "name": "Access · rural right-of-way",
      "type": "Access location",
      "upstream": [],
      "offset": [
        -0.002,
        0.001
      ],
      "downstream": []
    }
  ],
  "snapshots": [
    {
      "at": "10:15",
      "stage": "reported",
      "etr": "2 hr from report",
      "etrType": "historical",
      "etrSource": "historical",
      "etrCondition": "current"
    },
    {
      "at": "10:35",
      "stage": "investigating"
    },
    {
      "at": "10:52",
      "failedEquipment": "P-1108"
    },
    {
      "at": "11:10",
      "stage": "repairing"
    },
    {
      "at": "11:15",
      "etr": "12:30",
      "etrType": "confirmed",
      "etrSource": "crew-reported",
      "etrCondition": "current"
    },
    {
      "at": "12:22",
      "stage": "restored",
      "restoredCount": 118,
      "restoredAt": "12:22"
    },
    {
      "at": "12:40",
      "followUp": "WORK-1005 · Permanent equipment replacement · Open",
      "followUpAsset": "P-1108",
      "headline": "Service restored; permanent equipment work outstanding",
      "summary": "Service was restored to all 118 affected members at 12:22 PM following temporary repairs to damaged overhead equipment. The crew reported that permanent equipment replacement is still required. A follow-up work item remains open, but members are no longer recorded as affected by the original outage.",
      "activity": "Emergency restoration completed"
    }
  ],
  "events": [
    {
      "id": "permanent-1015",
      "time": "10:15",
      "title": "Outage detected",
      "description": "An interruption is recorded affecting 118 members on Feeder F-11.",
      "category": "system",
      "sourceSystem": "OMS",
      "equipmentIds": [
        "F-11"
      ],
      "changes": [],
      "evidence": [
        "OUT-1005 · synthetic system record"
      ],
      "actor": {
        "kind": "system",
        "name": "OMS",
        "role": ""
      },
      "message": "An interruption is recorded affecting 118 members on Feeder F-11."
    },
    {
      "id": "permanent-1035",
      "time": "10:35",
      "title": "Crew begins investigation",
      "description": "The crew reaches the service area and starts locating damaged equipment.",
      "category": "field",
      "sourceSystem": "Crew 5",
      "equipmentIds": [],
      "changes": [],
      "evidence": [
        "OUT-1005 · synthetic field activity record"
      ],
      "actor": {
        "kind": "person",
        "name": "Crew 5",
        "role": "Field crew"
      },
      "message": "The crew reaches the service area and starts locating damaged equipment."
    },
    {
      "id": "permanent-1052",
      "time": "10:52",
      "title": "Equipment damage confirmed",
      "description": "Found damaged support hardware near P-1108.",
      "category": "field",
      "sourceSystem": "Crew 5",
      "equipmentIds": [
        "P-1108"
      ],
      "changes": [],
      "evidence": [
        "OUT-1005 · synthetic field report record"
      ],
      "actor": {
        "kind": "person",
        "name": "Crew 5",
        "role": "Field crew"
      },
      "message": "Found damaged support hardware near P-1108.",
      "original": "Found damaged support hardware near P-1108."
    },
    {
      "id": "permanent-1110",
      "time": "11:10",
      "title": "Temporary restoration approach confirmed",
      "description": "We can make a temporary repair to get them back on, but this needs permanent work later.",
      "category": "field",
      "sourceSystem": "Crew 5",
      "equipmentIds": [
        "P-1108"
      ],
      "changes": [],
      "evidence": [
        "OUT-1005 · synthetic field report record"
      ],
      "actor": {
        "kind": "person",
        "name": "Crew 5",
        "role": "Field crew"
      },
      "message": "We can make a temporary repair to get them back on, but this needs permanent work later.",
      "original": "We can make a temporary repair to get them back on, but this needs permanent work later."
    },
    {
      "id": "permanent-1115",
      "time": "11:15",
      "title": "ETR updated",
      "description": "Crew reports a restoration estimate of 12:30 PM.",
      "category": "operational",
      "sourceSystem": "Crew 5",
      "equipmentIds": [],
      "changes": [],
      "evidence": [
        "OUT-1005 · synthetic etr record"
      ],
      "actor": {
        "kind": "person",
        "name": "Crew 5",
        "role": "Field crew"
      },
      "message": "Crew reports a restoration estimate of 12:30 PM."
    },
    {
      "id": "permanent-1222",
      "time": "12:22",
      "title": "Service restored",
      "description": "All 118 affected members are recorded as restored.",
      "category": "operational",
      "sourceSystem": "OMS",
      "equipmentIds": [
        "P-1108"
      ],
      "changes": [],
      "evidence": [
        "OUT-1005 · synthetic restoration record"
      ],
      "actor": {
        "kind": "system",
        "name": "OMS",
        "role": ""
      },
      "message": "118 members restored."
    },
    {
      "id": "permanent-1225",
      "time": "12:25",
      "title": "Restoration communication prepared",
      "description": "Power has been restored following repairs to damaged equipment in your area. Thank you for your patience.",
      "category": "communication",
      "sourceSystem": "Simulated communication source",
      "equipmentIds": [],
      "changes": [],
      "evidence": [
        "OUT-1005 · synthetic communication record"
      ],
      "communicationId": "COMM-1005",
      "communicationStatus": "Ready",
      "relatedEventId": "permanent-1222"
    },
    {
      "id": "permanent-1228",
      "time": "12:28",
      "title": "Restoration message confirmed sent",
      "description": "A simulated publication record confirms the message was sent.",
      "category": "communication",
      "sourceSystem": "Simulated communication source",
      "equipmentIds": [],
      "changes": [],
      "evidence": [
        "OUT-1005 · synthetic communication record"
      ],
      "communicationId": "COMM-1005",
      "communicationStatus": "Sent",
      "relatedEventId": "permanent-1222"
    },
    {
      "id": "permanent-1240",
      "time": "12:40",
      "title": "Permanent repair follow-up created",
      "description": "Permanent equipment replacement remains outstanding.",
      "category": "operational",
      "sourceSystem": "Service department",
      "equipmentIds": [
        "P-1108"
      ],
      "changes": [],
      "evidence": [
        "OUT-1005 · synthetic follow-up record"
      ],
      "actor": {
        "kind": "person",
        "name": "Service department",
        "role": "Permanent repair follow-up"
      },
      "message": "Permanent equipment replacement remains outstanding.",
      "original": "Permanent equipment replacement remains outstanding."
    }
  ],
  "nameHistory": [
    {
      "at": "10:15",
      "name": "Feeder F-11 · Rural Wake Forest"
    },
    {
      "at": "10:52",
      "name": "Pole P-1108 · Support hardware"
    }
  ]
};
