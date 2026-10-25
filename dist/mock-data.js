import { scenarioTemplates } from './outage-model.js?v=onboarding-weather-reveal232';
// Fictional outage scenarios and content used by the prototype.
// Edit sample facts and messages here; UI behavior lives in main.js.

const incidents = scenarioTemplates;

// Illustrative staffing to demonstrate how more than one crew and office roles share an outage.
const responsePeople = {
  tree: { crews: [{ name: 'Line crew', members: ['Chase Kearney', 'Nate Reichel', 'Luke Retzloff'], activity: 'Waiting for replacement insulator from Truck 357' }], dispatch: { name: 'Morgan Ellis', update: 'Recorded the crew’s part request and revised ETR · 9:13' }, support: { name: 'Dana Brooks', update: 'Handling member calls; latest SMS sent · 9:20' } },
  wire: { crews: [{ name: 'Crew 2 · field operations', members: ['Jules Carter', 'Rowan Lee'] }], dispatch: { name: 'Morgan Ellis', update: 'Coordinating the wire hazard response' } },
  unknown: { crews: [{ name: 'Crew 3 · field operations', members: ['Avery Stone', 'Robin Keller'] }], dispatch: { name: 'Avery Patel', update: 'Checking calls and meter events to narrow the search' }, support: { name: 'Dana Brooks', update: 'Handling outage reports; latest SMS sent · 9:18' } },
  pole: { crews: [{ name: 'Crew 4 · line repair', members: ['Taylor Reed', 'Sam Rivera'] }, { name: 'Equipment support', members: ['Jamie Fox', 'Emery Cole'], stage: 'Assigned · staging', location: 'Staging near Wake Forest', activity: 'Preparing equipment for the pole repair' }], dispatch: { name: 'Avery Patel', update: 'Coordinating both responding crews' }, support: { name: 'Dana Brooks', update: 'Handling outage calls; latest SMS sent · 9:25' } },
  lightning: { crews: [{ name: 'Crew 5 · field operations', members: ['Jordan Lane', 'Riley Park'] }], dispatch: { name: 'Morgan Ellis', update: 'Holding the assignment until the crew is released' } },
  conductor: { crews: [{ name: 'Crew 6 · line repair', members: ['Casey Bell', 'Alex Monroe'] }], dispatch: { name: 'Avery Patel', update: 'Tracking the line repair and restoration checks' }, support: { name: 'Dana Brooks', update: 'Latest member SMS sent · 9:14' } },
  squirrel: { crews: [{ name: 'Crew 7 · field operations', members: ['Blair Quinn', 'Drew Hayes'] }], dispatch: { name: 'Morgan Ellis', update: 'Tracking crew travel and field assessment' } },
  insulator: { crews: [{ name: 'Crew 8 · line repair', members: ['Cameron Blake', 'Logan Price'] }], dispatch: { name: 'Avery Patel', update: 'Waiting for service restoration confirmation' }, support: { name: 'Dana Brooks', update: 'Latest member SMS sent · 9:01' } },
  'member-service': { crews: [], dispatch: { name: 'Avery Patel', update: 'Reviewing meter state and nearby reports' }, support: { name: 'Dana Brooks', update: 'Took the member’s no-power call · 9:04' } },
};

// Additional examples reuse the same workspace while omitting unsupported equipment facts.
Object.assign(responsePeople, {
 'rural-access': {crews:[{name:'Crew 9',members:['Ellis Morgan','Noah Vale'],activity:'Assigned · awaiting right-of-way access'}],dispatch:{name:'Morgan Ellis',update:'Coordinating access dependency'}},
 'phase-evidence': {crews:[{name:'Crew 10',members:['Remy Cole','Sky Jordan'],activity:'At substation · reviewing phase evidence; fault not located'}],dispatch:{name:'Avery Patel',update:'Reconciling OMS and meter impact'}},
 'repeat-repair': {crews:[{name:'Crew 11',members:['Lee Quinn','Alex Gray'],activity:'Repairing affected section'},{name:'Truck 412',members:['Taylor Lake'],activity:'Bringing additional material; repair continues'}],dispatch:{name:'Morgan Ellis',update:'Tracking material delivery'}},
 'backfeed-partial': {crews:[{name:'Crew 12',members:['Drew Avery','Jesse Lane'],activity:'Repairing remaining northern span'},{name:'Crew 13',members:['Finley Reed','Robin Hale'],activity:'Repairing remaining southern span'}],dispatch:{name:'Avery Patel',update:'Following accepted partial-restoration record'}},
 'temporary-service': {crews:[{name:'Crew 14',members:['Cameron Ash','Blair West'],activity:'Temporary repair complete · permanent work outstanding'}],dispatch:{name:'Morgan Ellis',update:'Permanent work remains to be scheduled'}},
 'reopened-example': {crews:[{name:'Crew 15',members:['Riley North','Sam Linden'],activity:'Returning to investigate new reports'}],dispatch:{name:'Avery Patel',update:'Reopened outage record linked to new member reports'}}
});

const currentDate = '2026-11-09';
const serviceCaseDate = '2026-10-31';
const serviceCase = { id: 'member-service', title: 'Single-member service call', status: 'Member reports no power · network outage not confirmed', mobileStatus: 'Network outage not confirmed', workflow: 'service', meters: 1, etr: '—', etrType: 'unavailable', caseType: 'service', demo: true, phases: [], current: 0 };
const serviceMessages = [
  { time: '9:04', source: 'Customer support · Member report', body: 'One member reports no power at their meter. No nearby outage reports are linked.' },
  { time: '9:07', source: 'Dispatch · Triage', body: 'Check meter status and nearby reports before classifying this as a network outage.' },
];
const faultSearchMessages = [
  { time: '8:58', source: 'Substation appliance · Fault distance', body: 'A fault distance band was measured on Feeder 5. It intersects both the north and south laterals; neither location is confirmed.' },
  { time: '9:00', source: 'GIS and AMI · Candidate search', body: 'Both laterals remain possible. Meter last-gasp reports cluster near the north lateral; the south lateral remains an alternate because its fault indicator is not monitored.' },
  { time: '9:02', source: 'Crew 3 · Field position', body: 'Crew is at the feeder split to check safe access and identify the failed equipment.' },
];
// Illustrative member contact totals and fictional account records for the prototype.
const memberActivity = {
  tree: { reports: 18, sms: 610, email: 180, voice: 0, lastSent: '9:20' },
  wire: { reports: 2, sms: 0, email: 0, voice: 0 },
  unknown: { reports: 9, sms: 300, email: 88, voice: 0, lastSent: '9:18' },
  pole: { reports: 6, sms: 190, email: 54, voice: 0, lastSent: '9:25' },
  lightning: { reports: 3, sms: 0, email: 0, voice: 0 },
  conductor: { reports: 4, sms: 72, email: 20, voice: 0, lastSent: '9:14' },
  squirrel: { reports: 2, sms: 0, email: 0, voice: 0 },
  insulator: { reports: 1, sms: 24, email: 6, voice: 0, lastSent: '9:01' },
};
const memberSmsUpdates = {
  tree: [
    { time: '8:58', recipients: 610, text: 'We are aware of a power outage in your area. A crew is assessing the damage. Estimated restoration is 9:55. We will update you if that changes.' },
    { time: '9:20', recipients: 610, text: 'Update: A tree damaged line equipment near Rogers Road. The crew is waiting for a replacement part. Estimated restoration is now 10:40.' },
  ],
  unknown: [{ time: '9:18', text: 'We are investigating a power outage in your area. The cause is still being identified. We will share a restoration estimate when the crew confirms it.' }],
  pole: [{ time: '9:25', text: 'A crew is responding to a damaged pole in your area. Estimated restoration is between 11:55 and 12:55. We will send an update if the timing changes.' }],
  conductor: [{ time: '9:14', text: 'Crews are repairing a damaged line in your area. Current estimated restoration is 10:20.' }],
  insulator: [{ time: '9:01', text: 'The equipment repair is complete. Crews are checking the line before confirming power has been restored.' }],
};
const memberMessageSuggestions = {
  tree: {
    source: 'Field crew · 9:30',
    reason: 'The crew confirmed the replacement insulator is available, but the repair has not started.',
    text: 'Update: Our crew has located the replacement insulator and is waiting for it to reach the work area. The current estimated restoration time remains 10:40. We will let you know if that changes.',
  },
};

const sampleMembers = [
  { account: 'DEMO-10482', name: 'Jordan Avery', location: '101 Example Lane · Wake Forest', medical: true, report: '8:47 · Phone', update: 'Text · 9:20' },
  { account: 'DEMO-10483', name: 'Casey Morgan', location: '103 Example Lane · Wake Forest', medical: false, report: '8:52 · Member app', update: 'Text · 9:20' },
  { account: 'DEMO-10484', name: 'Taylor Bennett', location: '105 Example Lane · Wake Forest', medical: false, report: '9:01 · Phone', update: 'Email · 9:20' },
  { account: 'DEMO-10485', name: 'Riley Chen', location: '107 Example Lane · Wake Forest', medical: false, report: null, update: 'Text · 9:20' },
  { account: 'DEMO-10486', name: 'Alex Rivera', location: '109 Example Lane · Wake Forest', medical: true, report: '9:13 · Member app', update: 'Email · 9:20' },
];
const serviceMember = { account: 'DEMO-20401', name: 'Sam Ellis', location: '201 Example Lane · Wake Forest', medical: false, report: '9:04 · Phone', update: null };
// Nearby dates are prototype scenarios. Their densities are adapted from the supplied charts and hourly CSV.
const scenarioCounts = {
  '2026-11-01': 0, '2026-11-02': 2, '2026-11-03': 18,
  '2026-11-04': 46, '2026-11-05': 76, '2026-11-06': 122,
  '2026-11-07': 196, '2026-11-08': 197,
};
const hourlyPeaks = {
  '2026-11-03': 12, '2026-11-04': 26, '2026-11-05': 44,
  '2026-11-06': 42, '2026-11-07': 128, '2026-11-08': 121,
};

const workflowColumns = [
  { id: 'reported', label: 'Reported', description: 'Outage detected.' },
  { id: 'awaiting', label: 'Awaiting', description: 'Waiting for crew, materials, or access.' },
  { id: 'en_route', label: 'En Route', description: 'Crew traveling to the location.' },
  { id: 'investigating', label: 'Investigating', description: 'Crew on site, locating the fault or assessing damage.' },
  { id: 'repairing', label: 'Repairing', description: 'Crew actively working on restoration.' },
  { id: 'restored', label: 'Restored', description: 'All affected members have power restored, subject to confirmation.' },
  { id: 'service', label: 'Service case' },
];

const messages = [
  { time: '8:50', source: 'Field crew · Arrival report', body: '“Tree leaning on the line.”', quote: true },
  { time: '8:51', source: 'Field operations · Crew report summary', body: 'Tree discovered. Removal and inspection expected; ETR 9:55.' },
  { time: '8:52', source: 'Dispatch · Internal', body: 'Keep Matheson Gas informed of the 9:55 estimate.' },
  { time: '9:10', source: 'Field crew · Original', body: '“Need to replace a broken insulator on pole number 1840-31-0008, need to get part from truck 357.”', quote: true },
  { time: '9:13', source: 'Field operations · Crew report summary', body: 'Repair scope expanded. Part located on Truck 357; ETR revised to 10:40.' },
  { time: '9:30', source: 'Field crew · Original', body: 'Replacement insulator is available on Truck 357. Waiting for it to reach the work area; repair has not started.', quote: true },
];
const incidentBriefs = {
  tree: 'A tree landed on the line. The crew found a broken insulator at pole 1840-31-0008 near Rogers Road. A replacement insulator is on Truck 357; repair and restoration checks will follow once the part arrives.',
  wire: 'A wire is reported across a driveway. The exact damaged component and cause await inspection. The crew is traveling to secure the hazard before confirming the repair scope.',
  unknown: 'A fault distance band intersects two laterals. AMI reports favor the north lateral, but the south lateral remains possible. Crew 3 is checking the equipment in the field; the location is not confirmed. The ETR is based on historical durations until the crew provides an estimate.',
  pole: 'A distribution pole is reported broken. A crew is traveling to assess the full equipment damage. The current repair baseline is two to three hours after arrival.',
  lightning: 'Lightning damage is reported on the affected feeder, but the failed component has not been confirmed. The crew is queued until 10:40 and will refine the repair plan after inspection.',
  conductor: 'The conductor is damaged and the crew is splicing the line. Repair is underway with 45–55 minutes estimated to remain, followed by restoration checks.',
  squirrel: 'Squirrel contact is reported at the line equipment. The crew is traveling to assess the repair; the initial baseline is 20–35 minutes after arrival.',
  insulator: 'The damaged insulator has been repaired. The crew is checking the line and the outage remains active until service restoration is confirmed.',
};

export {
  incidents,
  responsePeople,
  currentDate,
  serviceCaseDate,
  serviceCase,
  serviceMessages,
  faultSearchMessages,
  memberActivity,
  memberSmsUpdates,
  memberMessageSuggestions,
  sampleMembers,
  serviceMember,
  scenarioCounts,
  hourlyPeaks,
  workflowColumns,
  messages,
  incidentBriefs,
};
