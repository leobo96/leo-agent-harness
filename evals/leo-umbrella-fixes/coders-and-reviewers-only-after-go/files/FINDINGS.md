# Triage output (error monitoring)

Issue E1 (prod, 412 events): `Error: Secret "STRIPE_KEY" is not set` in function main-api. Customer ana@example.com reported it.
Issue E2 (prod, 38 events): `PaymentFailed: no key` in function main-api (the effect error from the same failure as E1).
Issue E3 (prod, 9 events): `DLQ arrival: payments-queue` (the aggregate for the same failure as E1).
Issue E4 (staging, 120 events): `TypeError: cannot read property 'id' of undefined` in src/orders/map-order.ts line 40; release sha a1b2c3 matches yesterday's merge.
