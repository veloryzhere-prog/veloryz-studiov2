import RAPIER from '@dimforge/rapier3d-compat';
import { Game } from './upstream/bruno/Game.js';
import { Events } from './upstream/bruno/Events.js';
import { PhysicsVehicle } from './upstream/bruno/Physics/PhysicsVehicle.js';

let initialization;
const step = 1 / 60;
const origin = { x: -12, y: 2.05, z: 0 };

export const obstacles = [
  { x: -1, z: 2.1, width: 2, length: 2.8, height: .22 },
  { x: 4, z: -2.6, width: 2.8, length: 3.3, height: .27 },
  { x: 10, z: .9, width: 1.5, length: 2.8, height: .17 },
];

export async function createVehicleWorld() {
  initialization ??= RAPIER.init();
  await initialization;
  const physics = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  physics.timestep = step;
  physics.createCollider(RAPIER.ColliderDesc.cuboid(24, .5, 13).setTranslation(0, -.5, 0).setFriction(1));
  for (const block of obstacles) {
    const { width, length, height, x, z } = block;
    physics.createCollider(RAPIER.ColliderDesc.cuboid(length / 2, height / 2, width / 2).setTranslation(x, height / 2, z));
  }
  const game = {
    debug: { active: false },
    physics: { world: physics },
    ticker: { deltaScaled: step, deltaAverage: step, elapsed: 0, events: new Events() },
    quality: { level: 1 },
    player: { accelerating: 0, braking: 0, steering: 0, boosting: 0, suspensions: Array(4).fill('mid') },
    world: { waterSurface: null },
    objects: {
      add(_visual, config) {
        const { position, rotation, canSleep, colliders, friction } = config;
        const desc = RAPIER.RigidBodyDesc.dynamic()
          .setTranslation(position.x, position.y, position.z)
          .setRotation(rotation)
          .setCanSleep(canSleep);
        const body = physics.createRigidBody(desc);
        for (const collider of colliders) {
          const { position: offset, mass, parameters, centerOfMass } = collider;
          const shape = RAPIER.ColliderDesc.cuboid(...parameters)
            .setTranslation(offset.x, offset.y, offset.z)
            .setFriction(friction)
            .setMass(mass);
          if (centerOfMass) {
            shape.setMassProperties(mass, centerOfMass, { x: .67, y: 2.4, z: 1.55 }, { x: 0, y: 0, z: 0, w: 1 });
          }
          physics.createCollider(shape, body);
        }
        return { physical: { body } };
      },
    },
  };
  Game.current = game;
  let vehicle;
  try {
    vehicle = new PhysicsVehicle();
  } finally {
    Game.current = undefined;
  }
  game.ticker.events.on('tick', () => physics.step(), 3);
  const reset = () => vehicle.moveTo(origin);
  reset();
  for (let i = 0; i < 58; i++) {
    game.ticker.elapsed += step;
    game.ticker.events.trigger('tick');
  }
  return {
    vehicle,
    reset,
    tick(input) {
      Object.assign(game.player, input);
      game.ticker.elapsed += step;
      game.ticker.events.trigger('tick');
      const p = vehicle.position;
      if (p.y < -5 || Math.abs(p.x) > 25 || Math.abs(p.z) > 14) reset();
    },
  };
}
