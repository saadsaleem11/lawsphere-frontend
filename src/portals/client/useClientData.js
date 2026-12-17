import { useAuth } from '../../context/AuthContext'
import { useHire } from '../../context/HireContext'
import { useLawyerData } from '../../context/LawyerDataContext'

export function useClientData() {
  const { user } = useAuth()
  const { requests } = useHire()
  const { clients, cases } = useLawyerData()
  const email = user.email.toLowerCase()

  const myClients = clients.filter((c) => (c.email || '').toLowerCase() === email)
  const ids = myClients.map((c) => c.id)
  const myCases = cases.filter((c) => ids.includes(c.clientId))
  const myRequests = requests.filter((r) => r.client.email.toLowerCase() === email)
  const lawyerFor = (c) =>
    myRequests.find((r) => r.status === 'Accepted' && r.title === c.title)?.lawyer.name || 'Your lawyer'

  return { user, myClients, myCases, myRequests, lawyerFor }
}