import {
  Canvas,
  type ThreeEvent,
  useFrame,
  useLoader,
} from '@react-three/fiber';
import {
  type PointerEvent,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader';
import { cn } from '@/lib/utils';
import { useMotionAllowed } from '@/utils/useMotionAllowed';
import { LLAMA_SHAPE, loadLlama, paintLlama } from '../herd/llama';
import type { PlanetData } from '../types';
import { countryAt, loadOutlines, type Outline } from './outlines';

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
/** Countries are painted on a clear ball that shows through the planet's. */
const PAINT_RADIUS = SURFACE_RADIUS * 0.955;
const PAINT_SIZE = [2048, 1024];
/** Dragging the width of the planet turns it about half way round. */
const DRAG_TURN = 0.0075;
/** A press that moves less than this, in pixels, is a click. */
const CLICK_SLACK = 5;
/** How quickly the planet slows down once let go. Higher is sooner. */
const FRICTION = 3;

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
  /** Goes up with every pick, so picking the same place again turns to it. */
  picks: number;
  onPick: (index: number) => void;
  /** The reader took hold of the planet. */
  onTurn: () => void;
};

/** How the reader is turning the planet. Kept out of state: it's every frame. */
type Hand = {
  /** Turned by hand, so it stays there until a place is picked. */
  free: boolean;
  holding: boolean;
  from: [number, number];
  /** What the next frame has to turn by, then what it goes on turning by. */
  turn: [number, number];
  speed: [number, number];
};

/**
 * The outline each place is in, and a texture with those countries painted on
 * it: faint if they can be picked, brighter under the pointer, solid for the
 * chosen one.
 */
const useCountries = (
  places: EarthProps['places'],
  active: number,
  hovered: number,
  colours: { lead: string; plain: string },
) => {
  const [outlines, setOutlines] = useState<(Outline | undefined)[]>([]);
  useEffect(() => {
    let cancelled = false;
    loadOutlines()
      .then((all) => {
        if (!cancelled) {
          setOutlines(
            places.map((p) =>
              countryAt(all, p.longitude ?? 0, p.latitude ?? 0),
            ),
          );
        }
      })
      // The badges still work without them.
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [places]);

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = PAINT_SIZE;
    const made = new THREE.CanvasTexture(canvas);
    made.colorSpace = THREE.SRGBColorSpace;
    made.anisotropy = 8;
    return made;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);

  useEffect(() => {
    const context = texture.image.getContext('2d');
    if (!context) {
      return;
    }
    const [width, height] = PAINT_SIZE;
    context.clearRect(0, 0, width, height);
    outlines.forEach((outline, i) => {
      if (!outline) {
        return;
      }
      context.beginPath();
      for (const ring of outline) {
        for (let at = 0; at < ring.length; at += 2) {
          const x = ((ring[at] + 180) / 360) * width;
          const y = ((90 - ring[at + 1]) / 180) * height;
          if (at) {
            context.lineTo(x, y);
          } else {
            context.moveTo(x, y);
          }
        }
        context.closePath();
      }
      context.fillStyle = i === active ? colours.lead : colours.plain;
      context.globalAlpha = i === active ? 0.75 : i === hovered ? 0.7 : 0.28;
      context.fill();
      context.globalAlpha = 1;
      context.strokeStyle = colours.plain;
      context.lineWidth = i === active || i === hovered ? 4 : 2;
      context.stroke();
    });
    texture.needsUpdate = true;
  }, [outlines, active, hovered, texture, colours]);

  return { outlines, texture };
};

const Model = ({
  places,
  active,
  onPick,
  colours,
  hand,
  onHover,
}: Omit<EarthProps, 'picks' | 'onTurn'> & {
  colours: { lead: string; plain: string };
  hand: RefObject<Hand>;
  onHover: (isOverCountry: boolean) => void;
}) => {
  const group = useRef<THREE.Group>(null);
  const earth = useLoader(FBXLoader, '/lowpoly-earth.fbx');
  const chosenBadge = useBadge(colours.lead, colours.plain);
  const restingBadge = useBadge(colours.plain, colours.lead);
  const moving = useMotionAllowed();
  const [hovered, setHovered] = useState(-1);
  const { outlines, texture } = useCountries(places, active, hovered, colours);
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
    const held = hand.current;
    if (held?.free) {
      const [across, down] = held.turn;
      rotation.y += across;
      rotation.x = THREE.MathUtils.clamp(
        rotation.x + down,
        -MAX_TILT * 1.5,
        MAX_TILT * 1.5,
      );
      held.turn = [0, 0];
      if (!held.holding && moving) {
        // Let go with a flick and it carries on, slower and slower.
        const slower = Math.exp(-FRICTION * delta);
        held.speed = [held.speed[0] * slower, held.speed[1] * slower];
        rotation.y += held.speed[0] * delta;
      }
      return;
    }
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

  /** `uv` is where on the painted ball the pointer is, from 0 to 1. */
  const placeUnder = (event: object) => {
    const { uv } = event as { uv?: THREE.Vector2 };
    if (!uv) {
      return -1;
    }
    const longitude = uv.x * 360 - 180;
    const latitude = uv.y * 180 - 90;
    const under = countryAt(
      outlines.filter((outline) => outline !== undefined),
      longitude,
      latitude,
      0,
    );
    return under ? outlines.indexOf(under) : -1;
  };
  const hover = (index: number) => {
    setHovered(index);
    onHover(index >= 0);
  };
  const choose = (index: number, event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    // `delta` is how far the pointer moved while it was down.
    if (index >= 0 && event.delta < CLICK_SLACK) {
      onPick(index);
    }
  };

  return (
    <group ref={group} scale={MODEL_SCALE}>
      <primitive object={earth} />
      <mesh
        onClick={(event) => choose(placeUnder(event), event)}
        onPointerMove={(event) => hover(placeUnder(event))}
        onPointerOut={() => hover(-1)}
      >
        <sphereGeometry args={[PAINT_RADIUS, 96, 64]} />
        <meshBasicMaterial
          args={[{ map: texture, transparent: true, depthTest: false }]}
        />
      </mesh>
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
              onClick={(event) => choose(i, event)}
              onPointerMove={(event) => {
                event.stopPropagation();
                hover(i);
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

/**
 * The site's low-poly earth, turned to the chosen place. Its countries can be
 * clicked, and dragging turns it. The list beside it does the same for people
 * who use a keyboard or a screen reader.
 */
const Earth = ({ picks, onTurn, ...props }: EarthProps) => {
  const [isOverCountry, setIsOverCountry] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const hand = useRef<Hand>({
    free: false,
    holding: false,
    from: [0, 0],
    turn: [0, 0],
    speed: [0, 0],
  });
  const last = useRef(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new place, or the same one picked again, takes the planet back.
  useEffect(() => {
    hand.current.free = false;
  }, [props.active, picks]);

  const grab = (event: PointerEvent) => {
    hand.current.holding = true;
    hand.current.from = [event.clientX, event.clientY];
    hand.current.speed = [0, 0];
    last.current = event.timeStamp;
  };
  const turn = (event: PointerEvent) => {
    const held = hand.current;
    if (!held.holding) {
      return;
    }
    const across = event.clientX - held.from[0];
    const down = event.clientY - held.from[1];
    if (!held.free || !isHolding) {
      if (Math.hypot(across, down) < CLICK_SLACK) {
        return;
      }
      event.currentTarget.setPointerCapture(event.pointerId);
      held.free = true;
      held.turn = [0, 0];
      setIsHolding(true);
      onTurn();
    }
    held.from = [event.clientX, event.clientY];
    held.turn[0] += across * DRAG_TURN;
    held.turn[1] += down * DRAG_TURN;
    const seconds = Math.max(0.008, (event.timeStamp - last.current) / 1000);
    last.current = event.timeStamp;
    held.speed = [(across * DRAG_TURN) / seconds, 0];
  };
  const letGo = (event: PointerEvent) => {
    // Held still before letting go: it stays where it is.
    if (event.timeStamp - last.current > 80) {
      hand.current.speed = [0, 0];
    }
    hand.current.holding = false;
    setIsHolding(false);
  };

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
    <div
      ref={wrapper}
      className={cn(
        // Sideways turns the planet, up and down still scrolls a phone.
        'size-full touch-pan-y',
        isHolding
          ? 'cursor-grabbing'
          : isOverCountry
            ? 'cursor-pointer'
            : 'cursor-grab',
      )}
      onPointerDown={grab}
      onPointerMove={turn}
      onPointerUp={letGo}
      onPointerCancel={letGo}
    >
      {colours && (
        <Canvas
          camera={{ position: [0, 0, 3.5], fov: 50 }}
          style={{ touchAction: 'pan-y' }}
        >
          <ambientLight intensity={2.2} />
          <directionalLight position={[5, 5, 5]} intensity={1.6} />
          <directionalLight position={[-5, 2, 4]} intensity={0.7} />
          <Model
            {...props}
            colours={colours}
            hand={hand}
            onHover={setIsOverCountry}
          />
        </Canvas>
      )}
    </div>
  );
};

export default Earth;
