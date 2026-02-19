'use client';

import Ballpit from '@/components/ui/Ballpit';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-black">
      <div className="w-full h-screen relative">
        <Ballpit count={200} gravity={0.7} friction={0.8} wallBounce={0.95} followCursor={true} />
        <div className="absolute top-8 left-8 text-white pointer-events-none">
          <h1 className="text-4xl font-bold">Interactive Ball Pit</h1>
          <p className="text-lg mt-2">Move your cursor to interact with the balls</p>
        </div>
      </div>
    </main>
  );
}
