import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import Image from 'next/image';
// biome-ignore lint/correctness/noUnusedImports: <TODO>
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader';

const GlobeFallback = () => (
  <div
    style={{ width: '100%', height: '700px' }}
    className="flex items-center justify-center"
  >
    <Image
      src="/img/tina-404-not-found.webp"
      alt="Tina events around the world"
      width={500}
      height={500}
      style={{ objectFit: 'contain' }}
    />
  </div>
);

const geographicToCartesian = (latitude, longitude, radius = 1) => {
  const latRad = (latitude * Math.PI) / 180;
  const lonRad = (longitude * Math.PI) / 180;
  const x = radius * Math.cos(latRad) * Math.cos(lonRad);
  const y = radius * Math.cos(latRad) * Math.sin(lonRad);
  const z = radius * Math.sin(latRad);
  return [x, y, z];
};

const _cartesianToGeographic = (x, y, z, radius = 1) => {
  const latRad = Math.asin(z / radius);
  const lonRad = Math.atan2(y, x);
  const latitude = (latRad * 180) / Math.PI;
  const longitude = (lonRad * 180) / Math.PI;
  return [latitude, longitude];
};

/** Where the active place sits, so its llama is seen from the side, not above. */
const FACING = { above: 20, aside: 25, maxTilt: 45 };

/** A real latitude and longitude, on the earth model's surface (Y is north). */
const placeOnEarth = (latitude, longitude, radius) => {
  const [x, east, north] = geographicToCartesian(latitude, longitude, radius);
  return [x, north, -east];
};

/** The rotation that puts a real place at the front with north up. */
const rotationFacing = (latitude, longitude) => {
  const tilt = THREE.MathUtils.clamp(
    latitude - FACING.above,
    -FACING.maxTilt,
    FACING.maxTilt,
  );
  return new THREE.Euler(
    THREE.MathUtils.degToRad(tilt),
    THREE.MathUtils.degToRad(FACING.aside - 90 - longitude),
    0,
  );
};

/** The same angle, written so that turning to it from `from` is the short way. */
const shortWay = (from, to) => {
  const fullTurn = 2 * Math.PI;
  return to - fullTurn * Math.round((to - from) / fullTurn);
};

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Smooth easing function for natural animation
const easeInOutCubic = (t) => {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
};

const Model = ({
  activeGlobeId,
  cardItems,
  onSelect,
  realCoordinates,
  ...props
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const fbx = useLoader(FBXLoader, '/lowpoly-earth.fbx');
  const chunkyLlamaFbx = useLoader(FBXLoader, '/llama-chunky.fbx');
  const greyLlamaFbx = useLoader(FBXLoader, '/grey-llama.fbx');

  // Animation state for globe rotation
  const isAnimating = useRef(false);
  const animationProgress = useRef(0);
  const startRotation = useRef(new THREE.Euler());
  const targetRotation = useRef(new THREE.Euler());
  const previousActiveId = useRef(realCoordinates ? null : activeGlobeId);

  const animationSpeed = 0.02;

  const markerPositions = cardItems.map((item, index) => {
    const place = realCoordinates ? placeOnEarth : geographicToCartesian;
    const position = place(item.markerLAT, item.markerLONG, 110);
    return { id: index, position, lat: item.markerLAT, lng: item.markerLONG };
  });

  // Check for markers at the same location
  const getMarkersAtSameLocation = (currentIndex) => {
    const currentMarker = markerPositions[currentIndex];
    if (!currentMarker) {
      return [];
    }

    return markerPositions.filter(
      (marker, index) =>
        index !== currentIndex &&
        Math.abs(marker.lat - currentMarker.lat) < 0.001 && // Very small tolerance for "same" location
        Math.abs(marker.lng - currentMarker.lng) < 0.001,
    );
  };

  useFrame(() => {
    if (!groupRef.current) {
      return;
    }

    // Check if we need to start a new animation
    if (
      realCoordinates &&
      activeGlobeId !== previousActiveId.current &&
      markerPositions[activeGlobeId]
    ) {
      const { lat, lng } = markerPositions[activeGlobeId];
      const current = groupRef.current.rotation;
      const target = rotationFacing(lat, lng);
      target.y = shortWay(current.y, target.y);

      const isFirst = previousActiveId.current === null;
      if (isFirst || prefersReducedMotion()) {
        current.copy(target);
        isAnimating.current = false;
      } else {
        startRotation.current.copy(current);
        targetRotation.current.copy(target);
        animationProgress.current = 0;
        isAnimating.current = true;
      }
      previousActiveId.current = activeGlobeId;
    }

    if (activeGlobeId !== previousActiveId.current && activeGlobeId !== null) {
      isAnimating.current = true;
      animationProgress.current = 0;
      startRotation.current.copy(groupRef.current.rotation);

      // Find the active marker
      const activeMarker = markerPositions[activeGlobeId];
      if (activeMarker) {
        // Calculate rotation needed to bring marker to front center with optimal viewing angle
        // Convert lat/lng to rotation angles and add hemisphere-aware offsets for better pin visibility

        // Longitude rotation (Y-axis) - brings the pin to the front horizontally
        let targetRotationY = THREE.MathUtils.degToRad(-activeMarker.lng);

        // Latitude rotation (X-axis) - tilts the globe to show the pin at a good angle
        let targetRotationX = THREE.MathUtils.degToRad(-activeMarker.lat);

        // Hemisphere-aware viewing angle offsets
        const isNorthernHemisphere = activeMarker.lat > 0;
        const isSouthernHemisphere = activeMarker.lat < 0;
        const isEasternHemisphere = activeMarker.lng > 0;

        // X-axis offset (vertical tilt) - depends on hemisphere
        let viewingOffsetX: number;
        if (isNorthernHemisphere) {
          // For northern hemisphere, tilt down to show the pin better
          viewingOffsetX = THREE.MathUtils.degToRad(20);
        } else if (isSouthernHemisphere) {
          // For southern hemisphere, tilt up to show the pin better
          viewingOffsetX = THREE.MathUtils.degToRad(-20);
        } else {
          // For equatorial regions, slight downward tilt
          viewingOffsetX = THREE.MathUtils.degToRad(10);
        }

        // Y-axis offset (horizontal rotation) - slight adjustment for depth
        let viewingOffsetY: number;
        if (isEasternHemisphere) {
          // Eastern hemisphere - rotate slightly west for better angle
          viewingOffsetY = THREE.MathUtils.degToRad(-5);
        } else {
          // Western hemisphere - rotate slightly east for better angle
          viewingOffsetY = THREE.MathUtils.degToRad(5);
        }

        // Apply the hemisphere-aware offsets
        targetRotationX += viewingOffsetX;
        targetRotationY += viewingOffsetY;

        // Handle edge cases for poles to prevent over-rotation
        targetRotationX = THREE.MathUtils.clamp(
          targetRotationX,
          -Math.PI / 2 + 0.3,
          Math.PI / 2 - 0.3,
        );

        targetRotation.current.set(targetRotationX, targetRotationY, 0);
      }

      previousActiveId.current = activeGlobeId;
    }

    // Animate globe rotation with smooth interpolation on both axes
    if (isAnimating.current) {
      animationProgress.current += animationSpeed;
      const easedProgress = easeInOutCubic(
        Math.min(animationProgress.current, 1),
      );

      // Smooth interpolation between start and target rotation on both X and Y axes
      const currentRotation = new THREE.Euler().copy(startRotation.current);

      // Animate X-axis rotation (latitude/vertical positioning)
      currentRotation.x = THREE.MathUtils.lerp(
        startRotation.current.x,
        targetRotation.current.x,
        easedProgress,
      );

      // Animate Y-axis rotation (longitude/horizontal positioning)
      currentRotation.y = THREE.MathUtils.lerp(
        startRotation.current.y,
        targetRotation.current.y,
        easedProgress,
      );

      groupRef.current.rotation.copy(currentRotation);

      // End animation when complete
      if (animationProgress.current >= 1) {
        isAnimating.current = false;
        animationProgress.current = 0;
      }
    }
  });

  return (
    <group
      ref={groupRef}
      {...props}
      dispose={null}
      scale={[0.012, 0.012, 0.012]}
    >
      <primitive object={fbx} />
      {markerPositions.map((marker) => (
        <group key={marker.id} position={new THREE.Vector3(...marker.position)}>
          <Marker
            isActive={marker.id === activeGlobeId}
            chunkyLlamaObject={chunkyLlamaFbx}
            greyLlamaObject={greyLlamaFbx}
            hasCollisions={getMarkersAtSameLocation(marker.id).length > 0}
            onSelect={onSelect && (() => onSelect(marker.id))}
          />
        </group>
      ))}
    </group>
  );
};

const Marker = ({
  isActive,
  chunkyLlamaObject,
  greyLlamaObject,
  hasCollisions,
  onSelect,
}) => {
  const ref = useRef<THREE.Group>(null);
  const center = new THREE.Vector3(0, 0, 0);

  useFrame(() => {
    if (ref.current) {
      // Always face outward from the center
      ref.current.lookAt(center);
      ref.current.rotation.z += Math.PI / 2;

      // Handle collision positioning - move active marker forward when there are collisions
      if (hasCollisions) {
        if (isActive) {
          // Move active marker slightly forward (towards camera) to make it visible
          const forwardOffset = 0.15;
          const direction = ref.current.position.clone().normalize();
          ref.current.position.copy(
            direction.multiplyScalar(110 + forwardOffset),
          );
        } else {
          // Move inactive markers slightly back when there's an active collision
          const backwardOffset = -0.05;
          const direction = ref.current.position.clone().normalize();
          ref.current.position.copy(
            direction.multiplyScalar(110 + backwardOffset),
          );
        }
      } else {
        // Reset to original position when no collisions
        const direction = ref.current.position.clone().normalize();
        ref.current.position.copy(direction.multiplyScalar(110));
      }
    }
  });

  // Calculate scale based on active state and collisions
  const getMarkerScale = () => {
    if (hasCollisions && isActive) {
      // Make active marker larger when there are collisions
      return [0.13, 0.13, 0.13];
    } else if (isActive) {
      // Standard active marker scale
      return [0.12, 0.12, 0.12];
    } else {
      // Standard inactive marker scale
      return [0.1, 0.1, 0.1];
    }
  };

  return (
    <group
      ref={ref}
      onClick={
        onSelect &&
        ((event) => {
          // Only the nearest marker, not the ones behind the globe.
          event.stopPropagation();
          onSelect();
        })
      }
    >
      <primitive
        object={isActive ? chunkyLlamaObject.clone() : greyLlamaObject.clone()}
        scale={getMarkerScale()}
      />
    </group>
  );
};

interface GlobeProps {
  activeGlobeId: number | null;
  cardItems: { markerLAT?: number; markerLONG?: number }[];
  /** Makes the markers clickable. Called with the marker's index. */
  onSelect?: (index: number) => void;
  /**
   * Stands markers on their real latitude and longitude and keeps the active
   * one at the front. Off for the Events block, whose coordinates were adjusted
   * by eye to look right without it.
   */
  realCoordinates?: boolean;
}

const Globe = ({
  activeGlobeId,
  cardItems,
  onSelect,
  realCoordinates,
}: GlobeProps) => {
  const containerRef = useRef(null);
  const [cameraPosition, setCameraPosition] = useState<
    [number, number, number]
  >([0, 0, 4]);
  const [canvasSize, setCanvasSize] = useState({
    width: '100%',
    height: '700px',
  });

  useEffect(() => {
    const updateControls = () => {
      if (window.innerWidth <= 425) {
        setCameraPosition([0, 0, 5]);
      } else {
        setCameraPosition([0, 0, 4]);
      }
    };

    const updateSize = () => {
      if (containerRef.current) {
        const container = containerRef.current;
        const height = window.innerWidth <= 600 ? '500px' : '700px';
        setCanvasSize({ width: container.clientWidth, height });
      }
    };

    updateControls();
    updateSize();

    window.addEventListener('resize', updateControls);
    window.addEventListener('resize', updateSize);

    return () => {
      window.removeEventListener('resize', updateControls);
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '700px' }}>
      <Canvas
        fallback={<GlobeFallback />}
        style={{
          width: canvasSize.width,
          height: canvasSize.height,
          borderRadius: '1rem',
        }}
        camera={{
          position: cameraPosition,
          fov: 60,
          near: 0.1,
          far: 1000,
        }}
      >
        <ambientLight intensity={2.5} />
        <directionalLight position={[5, 5, 5]} intensity={1.2} />
        <directionalLight position={[-5, 5, 5]} intensity={0.8} />
        <directionalLight position={[5, -5, 5]} intensity={0.8} />
        <Model
          position={[0, 0, 0]}
          activeGlobeId={activeGlobeId}
          cardItems={cardItems}
          onSelect={onSelect}
          realCoordinates={realCoordinates}
        />
      </Canvas>
    </div>
  );
};

export default Globe;
