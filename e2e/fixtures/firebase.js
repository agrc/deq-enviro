export function mockFirebase(route, url) {
  if (url.hostname === 'firebase.googleapis.com') {
    return route.fulfill({
      json: { appId: '1:123456789:web:e2e', measurementId: 'G-E2ETEST' },
    });
  }

  if (url.hostname === 'firebaseinstallations.googleapis.com') {
    return route.fulfill({
      json: {
        fid: 'c123456789012345678901',
        refreshToken: 'e2e-refresh-token',
        authToken: { token: 'e2e-token', expiresIn: '604800s' },
      },
    });
  }

  return null;
}
