import { HomeScreen } from '@/components/HomeScreen'
import { hourIn } from '@/domain/dates'

export default function Page() {
  return <HomeScreen greeting={hourIn() < 18 ? 'Bonjour' : 'Bonsoir'} />
}
