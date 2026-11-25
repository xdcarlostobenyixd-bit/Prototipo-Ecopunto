import test from 'node:test';
import assert from 'node:assert/strict';
import { applyDeliveryReview, pointsFor, redeemReward, validateDeliveryInput } from '../core.mjs';

test('calcula los puntos por material y peso', () => {
  assert.equal(pointsFor('plastico', 2.5), 25);
  assert.equal(pointsFor('vidrio', 3), 24);
  assert.equal(pointsFor('papel', 0.5), 3);
  assert.equal(pointsFor('metal', 1.4), 19.6);
});

test('rechaza pesos fuera del rango permitido', () => {
  assert.equal(pointsFor('plastico', 0), 0);
  assert.equal(pointsFor('plastico', 101), 0);
  assert.equal(validateDeliveryInput(['center-renca'], {
    centerId: 'center-renca',
    material: 'plastico',
    weight: 101,
  }), 'El peso debe estar entre 0.1 y 100 kg.');
});

test('la revisión aprobada acredita una sola vez', () => {
  const delivery = { id: 'EP-TEST', material: 'plastico', status: 'pending', points: 0 };
  const citizen = { points: 120 };
  const result = applyDeliveryReview(delivery, citizen, 'approved', 2.5, 'Correcto', new Date('2026-11-24T12:00:00Z'));
  assert.equal(result.ok, true);
  assert.equal(delivery.status, 'approved');
  assert.equal(delivery.points, 25);
  assert.equal(citizen.points, 145);
  assert.equal(applyDeliveryReview(delivery, citizen, 'approved', 2.5, '').ok, false);
});

test('la revisión rechazada no acredita puntos', () => {
  const delivery = { id: 'EP-TEST', material: 'metal', status: 'pending', points: 0 };
  const citizen = { points: 120 };
  const result = applyDeliveryReview(delivery, citizen, 'rejected', 1.4, 'Material contaminado');
  assert.equal(result.ok, true);
  assert.equal(delivery.status, 'rejected');
  assert.equal(delivery.points, 0);
  assert.equal(citizen.points, 120);
});

test('el canje falla si no alcanza el saldo', () => {
  const user = { points: 50 };
  assert.deepEqual(redeemReward(user, { cost: 60 }), { ok: false, error: 'El saldo disponible no alcanza.' });
  assert.equal(user.points, 50);
});

test('el canje válido descuenta el costo una vez', () => {
  const user = { points: 120 };
  const result = redeemReward(user, { cost: 60 });
  assert.equal(result.ok, true);
  assert.equal(user.points, 60);
});
