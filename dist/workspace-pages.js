import {createAccountPages} from './account-view.js?v=prototype-member-message252';
import {createProjectPages} from './project-view.js?v=prototype-member-message252';
import {createConnectorPage} from './connector-view.js?v=prototype-member-message252';

// View composition only. State and navigation stay owned by main.
export function createWorkspacePages(dependencies){
const {composer}=dependencies;
function placeholder(page) { const names = { settings: 'Settings' }; return `<main class="main-content placeholder-main"><h1>${names[page]}</h1><p>This destination is a placeholder in the prototype.</p>${composer()}</main>`; }


return {...createAccountPages(dependencies),...createProjectPages(dependencies),...createConnectorPage(dependencies),placeholder};
}
