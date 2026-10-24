// Fictional demonstration data for November 9, 2026.
export default {
  "id": "queued",
  "title": "Feeder F-07 · Rolesville Road",
  "officialId": "OUT-1002",
  "detectedAt": "14:12",
  "originalMembers": 64,
  "substation": "Rolesville",
  "feeder": "F-07",
  "location": "Rolesville Road, Wake Forest",
  "coordinates": [
    35.947,
    -78.465
  ],
  "crew": {
    "id": "CREW-3",
    "name": "Crew 3",
    "members": [
      "Crew 3"
    ],
    "activity": "Assigned · queued; completing another outage"
  },
  "assignedAt": "14:18",
  "dispatcher": "Dispatcher",
  "additionalPeople": [
    {
      "name": "On-call coordinator",
      "role": "Coordinator"
    },
    {
      "name": "Jacob",
      "role": "Crew Lead"
    }
  ],
  "communication": {
    "id": "COMM-1002",
    "readyAt": "14:23",
    "sentAt": null,
    "audience": 64,
    "group": "All affected services",
    "channel": "SMS",
    "text": "We are aware of a power outage affecting your area. A crew has been assigned and will respond when available. A more specific restoration estimate will be provided when additional information is available.",
    "relatedEventId": "queued-1421"
  },
  "topology": [
    {
      "id": "F-07",
      "name": "Feeder F-07",
      "type": "Feeder",
      "upstream": [],
      "offset": [
        -0.003,
        -0.005
      ],
      "downstream": [
        "R-07"
      ]
    },
    {
      "id": "R-07",
      "name": "R-07",
      "type": "Recloser",
      "upstream": [
        "F-07"
      ],
      "offset": [
        -0.001,
        -0.002
      ],
      "downstream": [
        "L-07-04"
      ]
    },
    {
      "id": "L-07-04",
      "name": "L-07-04 · suspected area",
      "type": "Line section",
      "upstream": [
        "R-07"
      ],
      "offset": [
        0,
        0
      ],
      "suspected": true,
      "downstream": []
    }
  ],
  "snapshots": [
    {
      "at": "14:12",
      "stage": "reported",
      "etr": "1–4 hr from report",
      "etrType": "historical",
      "etrSource": "historical",
      "etrCondition": "current"
    },
    {
      "at": "14:18",
      "stage": "awaiting",
      "awaitingReason": "crew",
      "awaitingDetail": "Assigned crew completing another outage"
    },
    {
      "at": "14:21",
      "etr": "1–4 hr from report",
      "etrType": "historical",
      "headline": "Assigned crew completing another outage",
      "summary": "An interruption affecting approximately 64 members has been reported near Rolesville Road on Feeder F-07. Crew 3 is assigned but remains occupied with another outage. No field investigation has started, and the fault location is unknown. Restoration timing will be reassessed when the crew becomes available.",
      "activity": "Assigned · queued; completing another outage",
      "etrSource": "historical",
      "etrCondition": "current"
    }
  ],
  "events": [
    {
      "id": "queued-1412",
      "time": "14:12",
      "title": "Outage reported",
      "description": "OMS records a possible interruption affecting 64 members on Feeder F-07.",
      "category": "system",
      "sourceSystem": "OMS",
      "equipmentIds": [
        "F-07",
        "L-07-04"
      ],
      "changes": [],
      "evidence": [
        "OUT-1002 · synthetic system record"
      ],
      "actor": {
        "kind": "system",
        "name": "OMS",
        "role": ""
      },
      "message": "OMS records a possible interruption affecting 64 members on Feeder F-07."
    },
    {
      "id": "queued-1415",
      "time": "14:15",
      "title": "Meter reports received",
      "description": "Available AMI reports support the interruption within the reported area.",
      "category": "system",
      "sourceSystem": "AMI / Sensus",
      "equipmentIds": [
        "L-07-04"
      ],
      "changes": [],
      "evidence": [
        "OUT-1002 · synthetic system evidence record"
      ],
      "actor": {
        "kind": "system",
        "name": "AMI / Sensus",
        "role": ""
      },
      "message": "Available AMI reports support the interruption within the reported area."
    },
    {
      "id": "queued-1418",
      "time": "14:18",
      "title": "Crew 3 assigned",
      "description": "Crew 3 can take this one after they finish the job they're on.",
      "category": "field",
      "sourceSystem": "Jacob",
      "equipmentIds": [],
      "changes": [
        [
          "Crew status",
          "",
          "Assigned · Awaiting availability"
        ]
      ],
      "evidence": [
        "OUT-1002 · synthetic assignment record"
      ],
      "actor": {
        "kind": "person",
        "name": "Jacob",
        "role": "Crew Lead"
      },
      "message": "Crew 3 can take this one after they finish the job they're on.",
      "original": "Crew 3 can take this one after they finish the job they're on."
    },
    {
      "id": "queued-1421",
      "time": "14:21",
      "title": "Restoration estimate remains preliminary",
      "description": "No field diagnosis is available. The historical 1–4 hour range remains a preliminary planning reference.",
      "category": "analysis",
      "sourceSystem": "Accio",
      "equipmentIds": [],
      "changes": [],
      "evidence": [
        "OUT-1002 · synthetic etr assessment record"
      ],
      "actor": {
        "kind": "accio",
        "name": "Accio",
        "role": "Analysis"
      },
      "message": "No field diagnosis is available. The historical 1–4 hour range remains a preliminary planning reference."
    },
    {
      "id": "queued-1423",
      "time": "14:23",
      "title": "Member update prepared",
      "description": "We are aware of a power outage affecting your area. A crew has been assigned and will respond when available. A more specific restoration estimate will be provided when additional information is available.",
      "category": "communication",
      "sourceSystem": "Simulated communication source",
      "equipmentIds": [],
      "changes": [],
      "evidence": [
        "OUT-1002 · synthetic communication record"
      ],
      "communicationId": "COMM-1002",
      "communicationStatus": "Ready",
      "relatedEventId": "queued-1421"
    }
  ],
  "nameHistory": [
    {
      "at": "14:12",
      "name": "Feeder F-07 · Rolesville Road"
    }
  ]
};
