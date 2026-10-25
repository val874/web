// Existing browser-local migrations; never rewrite accepted outage fixtures.
export function prepareWorkspaceChats(savedChats,{currentDate,persist}) {
// Remove two duplicate prototype field reports while preserving every other crew message.
const crewReports = savedChats.outageChats?.tree;
if (Array.isArray(crewReports)) {
  const removed = crewReports.filter((message) =>
    message?.role !== 'assistant' &&
    typeof message.body === 'string' &&
    message.body.startsWith('Crew reached the pole near Rogers Road. The replacement insulator is on site, and repair is') &&
    /^(?:20:53|8:53\s*PM|21:14|9:14\s*PM)$/i.test(String(message.time || '').trim())
  );
  if (removed.length) {
    savedChats.outageChats.tree = crewReports.filter((message) => !removed.includes(message));
    const summary = savedChats.summaryUpdates?.tree;
    if (summary && removed.some((message) => message.body === summary.body && message.time === summary.time)) {
      const latestUpdate = [...savedChats.outageChats.tree].reverse().find((message) => message.contextUpdate);
      if (latestUpdate) savedChats.summaryUpdates.tree = { body: latestUpdate.body, time: latestUpdate.time };
      else delete savedChats.summaryUpdates.tree;
    }
    try { persist(savedChats); }
    catch { /* The current view still reflects the cleanup. */ }
  }
}
const savedWorkspaceChats = savedChats.workspaceChats && typeof savedChats.workspaceChats === 'object' ? savedChats.workspaceChats : {};
if (Array.isArray(savedChats.chatDrafts) && savedChats.chatDrafts.length && !savedWorkspaceChats.legacy) {
  savedWorkspaceChats.legacy = { title: savedChats.meta?.general?.name || 'Earlier workspace chat', date: currentDate, createdAt: 0, messages: savedChats.chatDrafts };
}
// A stable sample ID prevents duplicate chats on refresh.
if (!savedWorkspaceChats['november-9-reliability']) savedWorkspaceChats['november-9-reliability'] = {
  title: 'November 9 · SAIFI and SAIDI review', date: currentDate, contextDate: currentDate, createdAt: 1794268800000,
  messages: [
    { role: 'user', time: '10:00', body: 'Review all November 9 outages and create a SAIFI and SAIDI report. Highlight restoration delays and decisions needed.' },
    { role: 'assistant', time: '15:00', body: 'Five synthetic outages are available for November 9. Review their current summaries and supporting records below.' },
    { role: 'assistant', time: '10:01', body: '', report: 'reliability' }
  ]
};
Object.values(savedWorkspaceChats).forEach((chat) => {
  if (!Array.isArray(chat.messages)) return;
  if (chat.messages.some((message) => message.report === 'city-safety')) chat.title = 'Storm impact on SAIDI and SAIFI';
  chat.messages.forEach((message) => { if (message.report === 'city-safety') message.report = 'reliability'; });
});

return savedWorkspaceChats;
}
