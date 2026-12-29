import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader';
import { useMotionAllowed } from '@/utils/useMotionAllowed';
import { LLAMA_SHAPE, loadLlama, paintLlama } from '../herd/llama';
import type { PlanetData } from '../types';

/** The earth model's own radius, and how far above it the badges float. */
const SURFACE_RADIUS = 110;
const MODEL_SCALE = 0.012;
const BADGE_HEIGHT = 1.06;
const BADGE = 11;
const ACTIVE_BADGE = 26;
/** How quickly the planet turns to the chosen place. Higher is faster. */
const TURN_SPEED = 2.4;
const FULL_TURN = Math.PI * 2;
const MAX_TILT = 0.7;

/** A latitude and longitude on the model's surface, where Y is north. */
const placeOnEarth = (latitude = 0, longitude = 0) => {
  const lat = THREE.MathUtils.degToRad(latitude);
  const lon = THREE.MathUtils.degToRad(longitude);
  return new THREE.Vector3(
    Math.cos(lat) * Math.cos(lon),
    Math.sin(lat),
    -Math.cos(lat) * Math.sin(lon),
  ).multiplyScalar(SURFACE_RADIUS * BADGE_HEIGHT);
};

/** Draws the logo llama on a disc, as a texture that always faces out. */
const useBadge = (disc: string, mark: string) => {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const SIZE = 128;
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const context = canvas.getContext('2d');
    let made: THREE.CanvasTexture | null = null;
    let cancelled = false;
    loadLlama()
      .then((llama) => {
        if (!context || cancelled) {
          return;
        }
        context.fillStyle = disc;
        context.beginPath();
        context.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 2, 0, FULL_TURN);
        context.fill();
        const height = SIZE * 0.62;
        context.translate(
          (SIZE - height * LLAMA_SHAPE) / 2,
          (SIZE - height) / 2,
        );
        paintLlama(context, llama, height, mark);
        made = new THREE.CanvasTexture(canvas);
        made.colorSpace = THREE.SRGBColorSpace;
        setTexture(made);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      made?.dispose();
    };
  }, [disc, mark]);

  return texture;
};

type EarthProps = {
  places: NonNullable<PlanetData['places']>;
  active: number;
  onPick: (index: number) => void;
};

const Model = ({
  places,
  active,
  onPick,
  colours,
}: EarthProps & { colours: { lead: string; plain: string } }) => {
  const group = useRef<THREE.Group>(null);
  const earth = useLoader(FBXLoader, '/lowpoly-earth.fbx');
  const chosenBadge = useBadge(colours.lead, colours.plain);
  const restingBadge = useBadge(colours.plain, colours.lead);
  const moving = useMotionAllowed();
  const positions = useMemo(
    () => places.map((p) => placeOnEarth(p.latitude, p.longitude)),
    [places],
  );

  useFrame((_, delta) => {
    const place = places[active];
    if (!group.current || !place) {
      return;
    }
    const { rotation } = group.current;
    const tilt = THREE.MathUtils.clamp(
      THREE.MathUtils.degToRad((place.latitude ?? 0) - 12),
      -MAX_TILT,
      MAX_TILT,
    );
    const facing = THREE.MathUtils.degToRad(-90 - (place.longitude ?? 0));
    // The same angle, written so that turning to it is the short way round.
    const turn =
      facing - FULL_TURN * Math.round((facing - rotation.y) / FULL_TURN);
    if (!moving) {
      rotation.x = tilt;
      rotation.y = turn;
      return;
    }
    rotation.x = THREE.MathUtils.damp(rotation.x, tilt, TURN_SPEED, delta);
    rotation.y = THREE.MathUtils.damp(rotation.y, turn, TURN_SPEED, delta);
  });

  return (
    <group ref={group} scale={MODEL_SCALE}>
      <primitive object={earth} />
      {positions.map((position, i) => {
        const isActive = i === active;
        const map = isActive ? chosenBadge : restingBadge;
        const badgeSize = isActive ? ACTIVE_BADGE : BADGE;
        return (
          map && (
            <sprite
              key={`${places[i].country}-${map.uuid}`}
              position={position}
              scale={[badgeSize, badgeSize, 1]}
              renderOrder={isActive ? 2 : 1}
              onClick={(event) => {
                event.stopPropagation();
                onPick(i);
              }}
            >
              {/* A sprite is a square. Without these its see-through corners
                  hide whatever is behind them, like the next badge. */}
              <spriteMaterial
                args={[
                  {
                    map,
                    transparent: true,
                    depthWrite: false,
                    alphaTest: 0.01,
                  },
                ]}
              />
            </sprite>
          )
        );
      })}
    </group>
  );
};

/** The site's low-poly earth, turned to the chosen place. */
const Earth = (props: EarthProps) => {
  const wrapper = useRef<HTMLDivElement>(null);
  const [colours, setColours] = useState<{ lead: string; plain: string }>();

  useEffect(() => {
    if (wrapper.current) {
      const style = getComputedStyle(wrapper.current);
      setColours({
        lead: style.getPropertyValue('--data-lead').trim(),
        plain: style.getPropertyValue('--text-on-dark').trim(),
      });
    }
  }, []);

  return (
    <div ref={wrapper} className="size-full">
      {colours && (
        <Canvas camera={{ position: [0, 0, 3.5], fov: 50 }}>
          <ambientLight intensity={2.2} />
          <directionalLight position={[5, 5, 5]} intensity={1.6} />
          <directionalLight position={[-5, 2, 4]} intensity={0.7} />
          <Model {...props} colours={colours} />
        </Canvas>
      )}
    </div>
  );
};

export default Earth;
