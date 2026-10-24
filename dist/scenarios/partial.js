// Fictional demonstration data for November 9, 2026.
export default {
  "id": "partial",
  "title": "Feeder F-09 · Southern lateral",
  "officialId": "OUT-1004",
  "detectedAt": "12:40",
  "originalMembers": 420,
  "substation": "Eastern Wake",
  "feeder": "F-09",
  "location": "Eastern distribution area, Wake Forest",
  "coordinates": [
    35.98,
    -78.46
  ],
  "crew": {
    "id": "CREW-2",
    "name": "Crew 2",
    "members": [
      "Crew 2"
    ],
    "activity": "Active conductor repair · southern lateral"
  },
  "assignedAt": "12:55",
  "dispatcher": "Dispatcher",
  "additionalPeople": [
    {
      "name": "Operations supervisor",
      "role": "Network coordination"
    }
  ],
  "communication": {
    "id": "COMM-1004",
    "readyAt": "13:50",
    "sentAt": "13:53",
    "audience": 100,
    "group": "100 remaining southern services",
    "channel": "SMS",
    "text": "Power has been restored to most members affected by this outage. Crews continue repairs on the remaining affected section. Approximately 100 members remain without service, with restoration currently estimated for 4:15 PM.",
    "relatedEventId": "partial-1348"
  },
  "workLocations": [
  {
    "at": "13:18",
    "assetId": "L-09-S",
    "eventId": "partial-1318",
    "location": "Southern lateral"
  },
  {
    "at": "14:12",
    "assetId": "L-09-S",
    "eventId": "partial-1412",
    "location": "Southern lateral"
  }
],
  "topology": [
    {
      "id": "F-09",
      "name": "Feeder F-09",
      "type": "Feeder",
      "upstream": [],
      "offset": [
        -0.003,
        -0.006
      ],
      "downstream": [
        "R-09"
      ]
    },
    {
      "id": "R-09",
      "name": "R-09",
      "type": "Recloser",
      "upstream": [
        "F-09"
      ],
      "offset": [
        0,
        0
      ],
      "downstream": [
        "L-09-N",
        "L-09-S"
      ]
    },
    {
      "id": "L-09-N",
      "name": "L-09-N · northern lateral",
      "investigation": {"at":"12:55","eventId":"partial-1255"},
      "type": "Lateral",
      "upstream": [
        "R-09"
      ],
      "offset": [
        0.004,
        0.004
      ],
      "restoredAt": "13:48",
      "downstream": []
    },
    {
      "id": "L-09-S",
      "name": "L-09-S · southern lateral",
      "investigation": {"at":"12:55","eventId":"partial-1255"},
      "type": "Lateral",
      "upstream": [
        "R-09"
      ],
      "offset": [
        -0.003,
        0.004
      ],
      "phase": "B",
      "damage": "Overhead conductor damage",
      "confirmedAt": "13:18",
      "downstream": [
        "T-09-S2"
      ]
    },
    {
      "id": "T-09-S2",
      "name": "T-09-S2",
      "type": "Transformer",
      "upstream": [
        "L-09-S"
      ],
      "offset": [
        -0.005,
        0.006
      ],
      "downstream": []
    },
    {
      "id": "ACCESS-1004",
      "name": "Access · southern service road",
      "type": "Access location",
      "upstream": [],
      "offset": [
        -0.004,
        0.002
      ],
      "downstream": []
    }
  ],
  "snapshots": [
    {
      "at": "12:40",
      "stage": "reported",
      "etr": "1–4 hr from report",
      "etrType": "historical",
      "etrSource": "historical",
      "etrCondition": "current"
    },
    {
      "at": "12:55",
      "stage": "investigating"
    },
    {
      "at": "13:18",
      "failedEquipment": "L-09-S"
    },
    {
      "at": "13:48",
      "restoredCount": 320
    },
    {
      "at": "13:50",
      "etr": "16:15",
      "etrType": "confirmed",
      "previousEtr": "1–4 hr from report",
      "etrSource": "crew-reported",
      "etrCondition": "current"
    },
    {
      "at": "14:12",
      "stage": "repairing"
    },
    {
      "at": "14:35",
      "etr": "16:15",
      "etrType": "confirmed",
      "headline": "320 members restored; remaining lateral under repair",
      "summary": "An interruption on Feeder F-09 initially affected 420 members across two laterals. Following field investigation and an authorized network reconfiguration, service was restored to 320 members. The crew confirmed damage on the southern lateral and is completing repairs for the remaining 100 members. Restoration is currently estimated for 4:15 PM.",
      "activity": "Active conductor repair · southern lateral",
      "etrSource": "crew-reported",
      "etrCondition": "current"
    }
  ],
  "events": [
    {
      "id": "partial-1240",
      "time": "12:40",
      "title": "Feeder interruption detected",
      "description": "SCADA and meter evidence indicate an interruption affecting approximately 420 members.",
      "category": "system",
      "sourceSystem": "SCADA · AMI",
      "equipmentIds": [
        "F-09"
      ],
      "changes": [],
      "evidence": [
        "OUT-1004 · synthetic system record"
      ],
      "actor": {
        "kind": "system",
        "name": "SCADA · AMI",
        "role": ""
      },
      "message": "SCADA and meter evidence indicate an interruption affecting approximately 420 members."
    },
    {
      "id": "partial-1255",
      "time": "12:55",
      "title": "Investigation begins",
      "description": "Crews inspect the northern and southern laterals.",
      "category": "field",
      "sourceSystem": "Crew 2",
      "equipmentIds": ["L-09-N","L-09-S"],
      "changes": [],
      "evidence": [
        "OUT-1004 · synthetic field activity record"
      ],
      "actor": {
        "kind": "person",
        "name": "Crew 2",
        "role": "Field crew"
      },
      "message": "Crews inspect the northern and southern laterals."
    },
    {
      "id": "partial-1318",
      "time": "13:18",
      "title": "Southern lateral identified as fault area",
      "description": "Found conductor damage on the south lateral.",
      "category": "field",
      "sourceSystem": "Crew 2",
      "equipmentIds": [
        "L-09-S"
      ],
      "changes": [],
      "evidence": [
        "OUT-1004 · synthetic field finding record"
      ],
      "actor": {
        "kind": "person",
        "name": "Crew 2",
        "role": "Field crew"
      },
      "message": "Found conductor damage on the south lateral.",
      "original": "Found conductor damage on the south lateral."
    },
    {
      "id": "partial-1345",
      "time": "13:45",
      "title": "Network reconfiguration completed",
      "description": "An authorized field operation allows part of the affected network to be restored.",
      "category": "operational",
      "sourceSystem": "Crew 2",
      "equipmentIds": [
        "R-09"
      ],
      "changes": [],
      "evidence": [
        "OUT-1004 · synthetic operational event record"
      ],
      "actor": {
        "kind": "person",
        "name": "Crew 2",
        "role": "Field crew"
      },
      "message": "An authorized field operation allows part of the affected network to be restored."
    },
    {
      "id": "partial-1348",
      "time": "13:48",
      "title": "Partial restoration recorded",
      "description": "320 members restored. 100 remain without power.",
      "category": "operational",
      "sourceSystem": "OMS",
      "equipmentIds": [
        "L-09-N",
        "L-09-S"
      ],
      "changes": [
        [
          "Members restored",
          "0",
          "320"
        ],
        [
          "Members still out",
          "420",
          "100"
        ]
      ],
      "evidence": [
        "OUT-1004 · synthetic restoration record"
      ],
      "actor": {
        "kind": "system",
        "name": "OMS",
        "role": ""
      },
      "message": "320 members restored · 100 remain out."
    },
    {
      "id": "partial-1350",
      "time": "13:50",
      "title": "Member update prepared",
      "description": "Power has been restored to most members affected by this outage. Crews continue repairs on the remaining affected section. Approximately 100 members remain without service, with restoration currently estimated for 4:15 PM.",
      "category": "communication",
      "sourceSystem": "Simulated communication source",
      "equipmentIds": [],
      "changes": [],
      "evidence": [
        "OUT-1004 · synthetic communication record"
      ],
      "communicationId": "COMM-1004",
      "communicationStatus": "Ready",
      "relatedEventId": "partial-1348"
    },
    {
      "id": "partial-1353",
      "time": "13:53",
      "title": "Member update confirmed sent",
      "description": "The updated restoration information was recorded as sent to the relevant affected audience.",
      "category": "communication",
      "sourceSystem": "Simulated communication source",
      "equipmentIds": [],
      "changes": [],
      "evidence": [
        "OUT-1004 · synthetic communication record"
      ],
      "communicationId": "COMM-1004",
      "communicationStatus": "Sent",
      "relatedEventId": "partial-1348"
    },
    {
      "id": "partial-1412",
      "time": "14:12",
      "title": "Repair work underway",
      "description": "We're working on the damaged conductor now.",
      "category": "field",
      "sourceSystem": "Crew 2",
      "equipmentIds": [
        "L-09-S"
      ],
      "changes": [],
      "evidence": [
        "OUT-1004 · synthetic field report record"
      ],
      "actor": {
        "kind": "person",
        "name": "Crew 2",
        "role": "Field crew"
      },
      "message": "We're working on the damaged conductor now.",
      "original": "We're working on the damaged conductor now."
    },
    {
      "id": "partial-1435",
      "time": "14:35",
      "title": "Repair estimate confirmed",
      "description": "Crew 2 maintains the 4:15 PM restoration estimate for the remaining section.",
      "category": "operational",
      "sourceSystem": "Crew 2",
      "equipmentIds": [
        "L-09-S"
      ],
      "changes": [],
      "evidence": [
        "OUT-1004 · synthetic etr update record"
      ],
      "actor": {
        "kind": "person",
        "name": "Crew 2",
        "role": "Field crew"
      },
      "message": "Crew 2 maintains the 4:15 PM restoration estimate for the remaining section."
    }
  ],
  "additionalCrews": [
    {
      "id": "CREW-4",
      "name": "Crew 4",
      "members": [
        "Crew 4"
      ],
      "activity": "Supported investigation · network coordination"
    }
  ],
  "nameHistory": [
    {
      "at": "12:40",
      "name": "Feeder F-09 · Two laterals"
    },
    {
      "at": "13:18",
      "name": "Feeder F-09 · Southern lateral"
    }
  ]
};
