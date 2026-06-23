import { Header } from "@/components/header"
import { ProfileContent } from "@/components/profile-content"

export default function ProfilePage({ params }: { params: { username: string } }) {
  return (
    <>
      <Header />
      <ProfileContent username={params.username} />
    </>
  )
}
