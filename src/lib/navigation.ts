// React Router v6 is required by the competition brief. Restrict browser input
// before route matching to mitigate its trailing-slash ReDoS advisory.
export function guardBrowserPath() {
 const path=window.location.pathname;
 const known=/^\/(?:violations(?:\/[A-Za-z0-9-]{1,80})?|report|notices|fines|inspections|properties|assistant|features|settings)?$/;
 if(path.length>512||!known.test(path))window.history.replaceState(null,'','/');
}
