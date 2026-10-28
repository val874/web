// Prototype account directory derived from the named people already in workspace fixtures.
// Account roles describe existing profiles; adding a person does not grant permissions.
const normalize=value=>String(value||'').trim().replace(/\s+/g,' ').toLowerCase();
export function accountDirectory(groups){
 const accounts=new Map();
 const add=(name,role,crewName='')=>{
  const key=normalize(name);if(!key||accounts.has(key))return;
  const slug=key.replace(/[^a-z0-9]+/g,'.').replace(/^\.|\.$/g,'');
  accounts.set(key,{id:`demo-account-${slug}`,name:name.trim(),email:`${slug}@example.com`,role,crewName});
 };
 for(const group of Object.values(groups)){
  for(const crew of group.crews||[])for(const name of crew.members||[])add(name,'Field crew',crew.name);
  if(group.dispatch)add(group.dispatch.name,'Dispatch');
  if(group.support)add(group.support.name,'Customer support');
  for(const person of group.additionalPeople||[])add(person.name,person.role||'Operations');
 }
 return [...accounts.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
export function teamHasAccount(team,account){
 const names=[...(team.crews||[]).flatMap(crew=>crew.members||[]),team.dispatch?.name,team.support?.name,...(team.additionalPeople||[]).map(person=>person.name)];
 return names.some(name=>normalize(name)===normalize(account.name))||(team.additionalPeople||[]).some(person=>person.accountId===account.id);
}
export function matchingAccounts(accounts,query){
 const words=normalize(query).split(' ').filter(Boolean);
 return accounts.filter(account=>words.every(word=>normalize(`${account.name} ${account.email} ${account.role} ${account.crewName}`).includes(word)));
}
export function addAccountToTeam(team,accountId,accounts){
 const account=accounts.find(person=>person.id===accountId);
 if(!account||teamHasAccount(team,account))return false;
 (team.additionalPeople||=[]).push({accountId:account.id,name:account.name,email:account.email,role:account.role,detail:account.crewName||''});
 return true;
}
