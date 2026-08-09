const buildPublicationEpoch = Date.now();

if (!Number.isFinite(buildPublicationEpoch)) {
  throw new Error('Unable to capture a valid build publication instant.');
}

export function getBuildPublicationInstant(): Date {
  return new Date(buildPublicationEpoch);
}
