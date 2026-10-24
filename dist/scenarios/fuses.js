// Fictional demonstration data for November 9, 2026.
export default {
  "id": "fuses",
  "title": "Feeder F-03 · Multiple branches",
  "officialId": "OUT-1003",
  "detectedAt": "13:15",
  "originalMembers": 300,
  "substation": "Wake Forest North",
  "feeder": "F-03",
  "location": "Northern Wake Forest distribution area",
  "coordinates": [
    36.015,
    -78.515
  ],
  "crew": {
    "id": "CREW-1",
    "name": "Crew 1",
    "members": [
      "Crew 1"
    ],
    "activity": "Actively investigating separate fuse locations"
  },
  "assignedAt": "13:20",
  "dispatcher": "Dispatcher",
  "additionalPeople": [
    {
      "name": "Operations supervisor",
      "role": "Supervisor"
    }
  ],
  "communication": {
    "id": "COMM-1003",
    "readyAt": "14:05",
    "sentAt": "14:11",
    "audience": 11,
    "group": "11 confirmed affected services",
    "channel": "SMS",
    "text": "Crews are investigating localized power interruptions affecting several sections of the distribution network. The affected area is smaller than initially estimated. Restoration timing remains under assessment.",
    "relatedEventId": "fuses-1348"
  },
  "topology": [
    {
      "id": "F-03",
      "name": "Feeder F-03",
      "type": "Feeder",
      "upstream": [],
      "offset": [
        -0.003,
        -0.006
      ],
      "downstream": [
        "F-03-A",
        "F-03-B",
        "F-03-C"
      ]
    },
    {
      "id": "F-03-A",
      "name": "Fuse F-03-A",
      "type": "Fuse",
      "upstream": [
        "F-03"
      ],
      "offset": [
        0.004,
        0.004
      ],
      "phase": "A",
      "suspected": true,
      "suspectedAt": "13:48",
      "downstream": []
    },
    {
      "id": "F-03-B",
      "name": "Fuse F-03-B",
      "type": "Fuse",
      "upstream": [
        "F-03"
      ],
      "offset": [
        0,
        0.004
      ],
      "phase": "B",
      "suspected": true,
      "suspectedAt": "13:48",
      "downstream": []
    },
    {
      "id": "F-03-C",
      "name": "Fuse F-03-C",
      "type": "Fuse",
      "upstream": [
        "F-03"
      ],
      "offset": [
        -0.004,
        0.004
      ],
      "phase": "C",
      "suspected": true,
      "suspectedAt": "13:48",
      "downstream": []
    }
  ],
  "snapshots": [
    {
      "at": "13:15",
      "stage": "reported",
      "etr": "Unknown",
      "etrType": "unavailable",
      "etrSource": null,
      "etrCondition": "pending"
    },
    {
      "at": "13:20",
      "stage": "investigating"
    },
    {
      "at": "13:35",
      "confirmedScope": 11,
      "scopeRemoved": 289
    },
    {
      "at": "13:48",
      "stage": "investigating",
      "etr": "Unknown",
      "etrType": "unavailable",
      "headline": "Crew investigating isolated fuse failures",
      "summary": "OMS initially predicted approximately 300 affected members following fault reports on multiple phases of Feeder F-03. Meter checks and member calls narrowed the confirmed interruption to 11 services across separate line sections. The crew is investigating possible fuse operations at those locations. The failed equipment and restoration time are not yet confirmed.",
      "activity": "Actively investigating separate fuse locations",
      "etrSource": null,
      "etrCondition": "pending"
    }
  ],
  "events": [
    {
      "id": "fuses-1315",
      "time": "13:15",
      "title": "Feeder interruption predicted",
      "description": "OMS predicts approximately 300 affected members following reports across multiple electrical phases.",
      "category": "system",
      "sourceSystem": "OMS",
      "equipmentIds": [
        "F-03"
      ],
      "changes": [],
      "evidence": [
        "OUT-1003 · synthetic system record"
      ],
      "actor": {
        "kind": "system",
        "name": "OMS",
        "role": ""
      },
      "message": "OMS predicts approximately 300 affected members following reports across multiple electrical phases."
    },
    {
      "id": "fuses-1320",
      "time": "13:20",
      "title": "Crew begins investigation",
      "description": "Crew 1 starts checking the affected distribution area.",
      "category": "field",
      "sourceSystem": "Crew 1",
      "equipmentIds": [],
      "changes": [],
      "evidence": [
        "OUT-1003 · synthetic field activity record"
      ],
      "actor": {
        "kind": "person",
        "name": "Crew 1",
        "role": "Field crew"
      },
      "message": "Crew 1 starts checking the affected distribution area."
    },
    {
      "id": "fuses-1328",
      "time": "13:28",
      "title": "Meter and member-call evidence reviewed",
      "description": "Calls are coming from a few different spots. I'm checking the meters to see what's actually out.",
      "category": "field",
      "sourceSystem": "Dispatch",
      "equipmentIds": [],
      "changes": [],
      "evidence": [
        "OUT-1003 · synthetic investigation support record"
      ],
      "actor": {
        "kind": "person",
        "name": "Dispatch",
        "role": "Dispatcher"
      },
      "message": "Calls are coming from a few different spots. I'm checking the meters to see what's actually out.",
      "original": "Calls are coming from a few different spots. I'm checking the meters to see what's actually out."
    },
    {
      "id": "fuses-1335",
      "time": "13:35",
      "title": "Affected scope narrowed",
      "description": "Evidence indicates that only 11 services are currently confirmed without power. Impact revised: 300 predicted → 11 confirmed The other 289 services must not be counted as restored.",
      "category": "analysis",
      "sourceSystem": "Accio",
      "equipmentIds": [
        "F-03"
      ],
      "changes": [
        [
          "Affected scope",
          "300 predicted",
          "11 confirmed"
        ],
        [
          "Removed from prediction",
          "0",
          "289 · not restored"
        ]
      ],
      "evidence": [
        "OUT-1003 · synthetic intelligence finding record"
      ],
      "actor": {
        "kind": "accio",
        "name": "Accio",
        "role": "Analysis"
      },
      "message": "Meter evidence confirms 11 services without power. The other 289 services were removed from the predicted scope, not restored."
    },
    {
      "id": "fuses-1348",
      "time": "13:48",
      "title": "Multiple fuse operations suspected",
      "description": "Looks like we've got separate fuses out on different phases. We're checking those sections now.",
      "category": "field",
      "sourceSystem": "Crew 1",
      "equipmentIds": [
        "F-03-A",
        "F-03-B",
        "F-03-C"
      ],
      "changes": [],
      "evidence": [
        "OUT-1003 · synthetic investigation record"
      ],
      "actor": {
        "kind": "person",
        "name": "Crew 1",
        "role": "Field crew"
      },
      "message": "Looks like we've got separate fuses out on different phases. We're checking those sections now.",
      "original": "Looks like we've got separate fuses out on different phases. We're checking those sections now."
    },
    {
      "id": "fuses-1405",
      "time": "14:05",
      "title": "Member message prepared",
      "description": "Crews are investigating localized power interruptions affecting several sections of the distribution network. The affected area is smaller than initially estimated. Restoration timing remains under assessment.",
      "category": "communication",
      "sourceSystem": "Simulated communication source",
      "equipmentIds": [],
      "changes": [],
      "evidence": [
        "OUT-1003 · synthetic communication record"
      ],
      "communicationId": "COMM-1003",
      "communicationStatus": "Ready",
      "relatedEventId": "fuses-1348"
    },
    {
      "id": "fuses-1411",
      "time": "14:11",
      "title": "Member message confirmed sent",
      "description": "A targeted update was recorded as sent to the 11 confirmed affected members through the simulated communication source.",
      "category": "communication",
      "sourceSystem": "Simulated communication source",
      "equipmentIds": [],
      "changes": [],
      "evidence": [
        "OUT-1003 · synthetic communication record"
      ],
      "communicationId": "COMM-1003",
      "communicationStatus": "Sent",
      "relatedEventId": "fuses-1348"
    }
  ],
  "nameHistory": [
    {
      "at": "13:15",
      "name": "Feeder F-03 · Multiple branches"
    }
  ]
};
