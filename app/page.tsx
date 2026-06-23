import { Header } from "@/components/header"

export default function Home() {
  return (
    <div className="min-h-screen bg-black">
      <Header />
      <main className="container mx-auto px-4 py-16">
        <div className="text-center space-y-8">
          <h1 className="text-5xl font-bold text-white">
            Welcome to <span className="text-red-600">HobbyVids</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Share your passion. Discover amazing content. Join groups and connect with others.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <a
              href="/videos"
              className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold"
            >
              Browse Videos
            </a>
            <a
              href="/groups"
              className="px-8 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors font-semibold"
            >
              Explore Groups
            </a>
            <a
              href="/upload"
              className="px-8 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors font-semibold"
            >
              Upload Content
            </a>
          </div>
        </div>
      </main>
    </div>
  )
}
