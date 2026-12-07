export function navigateToAuthorization(windowObject, authorizationUrl) {
  const testNavigation = windowObject?.__MULTIPLO_NAVIGATE_AUTH__;
  if (typeof testNavigation === 'function') {
    testNavigation(authorizationUrl);
    return;
  }
  windowObject.location.assign(authorizationUrl);
}
