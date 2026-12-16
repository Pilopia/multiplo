# Proposal

## Why

Remote Request #154 (G02) completes the adult-area path left prepared by dependency #153: the visible import action must perform the existing `importEvents` operation instead of stopping at a preparation state. Without this connection, an adult who has selected a profile and granted consent cannot import local progress, while an unsafe implementation could submit twice or falsely mark local data as synchronized after an API failure.

## What Changes

- Connect the adult-area Import button to the existing `importEvents` controller operation.
- Require both explicit adult consent and an explicitly selected authorized profile before sending any import request.
- Expose observable idle, in-progress, success, and error states; disable the action while the request is in flight so repeated activation produces one request.
- Preserve local progress and pending/rejected import data when the API fails; do not mark data synchronized on failure.
- Reuse the existing endpoint, credentials, consent payload, limits, and adult access gate; do not add an endpoint, credential flow, backend, or retry loop.
- Add negative and positive unit/contract coverage and a browser E2E path from the normal adult-area entry using local synthetic transport, with staging URL support where applicable.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `optional-progress-synchronization`: make the adult-facing import action execute the existing consented import operation with single-flight state handling and failure-safe local preservation.

## Impact

- Adult-area UI/controller wiring in the existing frontend, the existing progress synchronization transport, and localized status text if required by the established UI contract.
- Existing `POST /api/v1/progress/{profileId}/{productId}/import` contract via `importEvents`; no API or credential changes.
- Unit/contract tests for consent, profile selection, single-flight behavior, real result rendering, and failure preservation; browser E2E coverage from the normal UI entry with network blocked except for the local synthetic mock.
- Dependency: Request #153 supplies the adult-area import preparation and remains the only implementation dependency. No Pages, DNS, proxy, workflow, deployment, or public API changes are in scope.
