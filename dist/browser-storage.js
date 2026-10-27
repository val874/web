// Keep persisted keys/formats stable across app refactors and refreshes.
export const STORAGE_KEYS={'enrichment': 'outage-enrichment-v3', 'teams': 'outage-intelligence-teams-november9-v3', 'memberMessages': 'outage-intelligence-member-messages-november9-v3', 'account': 'outage-intelligence-demo-account', 'feedback': 'outage-intelligence-feedback', 'chats': 'outage-intelligence-chats', 'navigation': 'outage-intelligence-navigation', 'projects': 'outage-intelligence-projects', 'ratings': 'outage-update-ratings-v1'};
export function createBrowserStorage(environment){
 const target=name=>name==='navigation'?environment.sessionStorage:environment.localStorage;
 const read=(name,fallback={})=>{
  try{const value=JSON.parse(target(name).getItem(STORAGE_KEYS[name])||'null');
   return Array.isArray(fallback)?(Array.isArray(value)?value:fallback):(value&&typeof value==='object'&&!Array.isArray(value)?value:fallback);
  }catch{return fallback;}
 };
 const write=(name,value)=>{try{target(name).setItem(STORAGE_KEYS[name],JSON.stringify(value));return true;}catch{return false;}};
 return {read,write};
}
