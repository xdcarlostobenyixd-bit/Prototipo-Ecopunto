export const MATERIAL_RATES = {
  plastico: 10,
  vidrio: 8,
  papel: 6,
  metal: 14,
};

export function isValidWeight(weight) {
  return Number.isFinite(Number(weight)) && Number(weight) >= 0.1 && Number(weight) <= 100;
}

export function pointsFor(material, weight) {
  const rate = MATERIAL_RATES[material];
  if (!rate || !isValidWeight(weight)) return 0;
  return Math.round(rate * Number(weight) * 10) / 10;
}

export function validateDeliveryInput(centerIds, { centerId, material, weight }) {
  if (!centerIds.includes(centerId)) return 'Selecciona un centro válido.';
  if (!Object.hasOwn(MATERIAL_RATES, material)) return 'Selecciona un material válido.';
  if (!isValidWeight(weight)) return 'El peso debe estar entre 0.1 y 100 kg.';
  return null;
}

export function applyDeliveryReview(delivery, citizen, decision, weight, observation, now = new Date()) {
  if (!delivery || delivery.status !== 'pending') return { ok: false, error: 'La entrega ya fue cerrada.' };
  if (!['approved', 'rejected'].includes(decision)) return { ok: false, error: 'La decisión no es válida.' };
  if (!isValidWeight(weight)) return { ok: false, error: 'El peso validado debe estar entre 0.1 y 100 kg.' };

  const timestamp = now instanceof Date ? now.toISOString() : new Date(now).toISOString();
  delivery.validatedWeight = Number(weight);
  delivery.validatedAt = timestamp;
  delivery.observation = observation.trim() || (decision === 'approved'
    ? 'Entrega aprobada por operador.'
    : 'Entrega rechazada por operador.');

  if (decision === 'approved') {
    delivery.points = pointsFor(delivery.material, weight);
    citizen.points += delivery.points;
  } else {
    delivery.points = 0;
  }
  delivery.status = decision === 'approved' ? 'approved' : 'rejected';
  return { ok: true, points: delivery.points };
}

export function redeemReward(user, reward) {
  if (!user || !reward) return { ok: false, error: 'El usuario o la recompensa no existe.' };
  if (!Number.isFinite(Number(reward.cost)) || reward.cost <= 0) return { ok: false, error: 'El costo de la recompensa no es válido.' };
  if (Number(user.points) < Number(reward.cost)) return { ok: false, error: 'El saldo disponible no alcanza.' };
  user.points -= Number(reward.cost);
  return { ok: true, remainingPoints: user.points };
}
