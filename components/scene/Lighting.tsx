'use client';

export default function Lighting() {
  return (
    <>
      {/* Ambient light for base illumination */}
      <ambientLight intensity={0.4} />
      
      {/* Main directional light simulating sunlight through windows */}
      <directionalLight
        position={[10, 20, 10]}
        intensity={0.8}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
      
      {/* Secondary fill light */}
      <directionalLight position={[-10, 10, -10]} intensity={0.3} />
      
      {/* Hemisphere light for subtle sky/ground color variation */}
      <hemisphereLight
        args={['#ffffff', '#8888ff', 0.3]}
        position={[0, 50, 0]}
      />
    </>
  );
}
