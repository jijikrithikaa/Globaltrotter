import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-[#fafafa] relative overflow-hidden">
      {/* Background Image with Deep Blur Overlay */}
      <div
        className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1600&q=80')] bg-cover bg-center transition-transform duration-[10s] hover:scale-110"
        style={{ filter: 'brightness(0.7)' }}
      ></div>
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#fafafa] z-0"></div>

      <div className="z-10 text-center space-y-12 max-w-5xl animate-fade-in-up">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-orange-500/10 border border-orange-500/20 rounded-full mb-4">
            <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
            <p className="text-orange-500 text-[9px] font-black uppercase tracking-[0.3em]">Official National Initiative</p>
          </div>
          <h1 className="text-7xl md:text-9xl font-black text-white tracking-tighter leading-none drop-shadow-2xl">
            GLOBAL <br /> TROTTER
          </h1>
        </div>

        <p className="text-xl md:text-2xl text-white/80 font-bold max-w-2xl mx-auto leading-relaxed">
          The National Digital Gateway for Global Exploration. Bespoke journeys, mapped for the pride of the nation.
        </p>


        <div className="flex flex-col md:flex-row gap-8 justify-center items-center pt-8">
          <Link
            href="/login"
            className="group relative px-12 py-5 bg-white text-gray-900 text-xs font-black uppercase tracking-[0.3em] rounded-3xl transition-all hover:scale-105 shadow-[0_20px_50px_rgba(255,255,255,0.2)]"
          >
            Start Expedition
            <div className="absolute inset-0 rounded-3xl bg-white animate-ping opacity-20 group-hover:block hidden"></div>
          </Link>
          <Link
            href="/explore"
            className="px-12 py-5 bg-white/10 hover:bg-white/20 border border-white/30 text-white text-xs font-black uppercase tracking-[0.3em] rounded-3xl transition-all backdrop-blur-2xl"
          >
            Explore Map
          </Link>
        </div>
      </div>

      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center space-y-4 z-10">
        <div className="w-px h-12 bg-gradient-to-b from-white to-transparent"></div>
        <p className="text-white/30 text-[9px] font-black uppercase tracking-[0.5em]">Scroll to Discover</p>
      </div>
    </div>
  )
}
