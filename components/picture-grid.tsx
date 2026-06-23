import { PictureCard } from "@/components/picture-card"

const pictures = [
  {
    id: "1",
    title: "Urban Architecture at Sunset",
    creator: "James Chen",
    likes: "12.4K",
    uploadedAt: "1 day ago",
    thumbnail: "/modern-architecture-sunset-cityscape.jpg",
  },
  {
    id: "2",
    title: "Portrait in Natural Light",
    creator: "Emma Wilson",
    likes: "8.2K",
    uploadedAt: "3 days ago",
    thumbnail: "/natural-light-portrait.png",
  },
  {
    id: "3",
    title: "Minimalist Interior Design",
    creator: "Design Studio Co",
    likes: "15.1K",
    uploadedAt: "5 days ago",
    thumbnail: "/minimalist-white-interior.png",
  },
  {
    id: "4",
    title: "Wildlife in Nature",
    creator: "Nature Lens",
    likes: "22.3K",
    uploadedAt: "2 days ago",
    thumbnail: "/wildlife-animal-nature-photography.jpg",
  },
  {
    id: "5",
    title: "Abstract Color Study",
    creator: "Digital Art Lab",
    likes: "9.7K",
    uploadedAt: "1 week ago",
    thumbnail: "/abstract-colorful-gradient-art.jpg",
  },
  {
    id: "6",
    title: "Street Photography NYC",
    creator: "Urban Stories",
    likes: "18.5K",
    uploadedAt: "4 days ago",
    thumbnail: "/street-photography-new-york-city.jpg",
  },
]

export function PictureGrid() {
  return (
    <div className="container mx-auto px-4 py-6 md:py-12">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {pictures.map((picture) => (
          <PictureCard key={picture.id} picture={picture} />
        ))}
      </div>
    </div>
  )
}
