export function buildChangedPayload(previousPayload, nextPayload) {
  const patch = {};
  const fields = new Set([
    ...Object.keys(previousPayload ?? {}),
    ...Object.keys(nextPayload ?? {}),
  ]);

  for (const field of fields) {
    const hadPrevious = Object.prototype.hasOwnProperty.call(previousPayload ?? {}, field);
    const hasNext = Object.prototype.hasOwnProperty.call(nextPayload ?? {}, field);

    if (
      hadPrevious === hasNext &&
      JSON.stringify(previousPayload?.[field]) === JSON.stringify(nextPayload?.[field])
    ) {
      continue;
    }

    // A missing optional value means the user cleared it; PATCH needs an
    // explicit null so the server can clear the saved value.
    patch[field] = hasNext ? nextPayload[field] : null;
  }

  return patch;
}
