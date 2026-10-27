export function onboardingProfile(account={}){
 return {fullName:typeof account.name==='string'&&account.name.trim()?account.name:'Alex Morgan',profileEmail:typeof account.email==='string'&&account.email.trim()?account.email:'alex.morgan@example.com',role:['dispatch','field','support','leadership'].includes(account.role)?account.role:'dispatch'};
}

// Isolated practice values and state transitions; no DOM, storage or workspace writes.
export const ONBOARDING_EXAMPLE='We found a broken insulator near Rogers Road. The replacement is on Truck 357.';
export const ONBOARDING_OFFICE_EXAMPLE='Truck 357 is bringing the replacement to Rogers Road.';
export const onboardingExample=role=>role==='field'?ONBOARDING_EXAMPLE:ONBOARDING_OFFICE_EXAMPLE;
export function onboardingEffect(role,message=onboardingExample(role)){
 return {key:'replacement',before:'Waiting for a replacement',after:'Replacement is on the way',supported:message.trim()===onboardingExample(role)};
}
export const ONBOARDING_HEADINGS=['Set up your access.','See what’s going on with outages.','Say or type outage updates','Share what you know with everyone.'];
// Deliberately separate from accepted outage records and the workspace clock.
export const exampleOutage={id:'onboarding-example',title:'Tree on the line',workflow:'repairing',meters:850,metersStillOut:850,status:'Repair underway near Rogers Road',etr:'10:40',etrType:'confirmed',etrUpdatedAt:'09:45',asOf:'10:05',outageStartedAt:'08:50'};
// Practice completion changes navigation/profile state only, never workspace data.
export function completeOnboarding(state){
 state.onboardingIndex=0;state.onboardingDraft=onboardingExample(state.role);state.onboardingDraftKind='example';
state.page='home';state.sidebar=false;state.workspaceEntrance=true;
}

