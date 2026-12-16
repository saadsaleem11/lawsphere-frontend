import { getRegistered } from './accounts'

const SAMPLES = [
  { id: 'l1', name: 'Ayesha Khan', email: 'lawyer@lawsphere.pk', areas: ['Criminal', 'Civil'], city: 'Rawalpindi', years: 8, langs: ['EN', 'UR'], fee: 'Rs. 3,000', bio: 'Handles bail, trial and tenancy matters in the Rawalpindi and Islamabad courts.' },
  { id: 'l2', name: 'Bilal Ahmed', email: 'sample.bilal@lawsphere.pk', areas: ['Criminal'], city: 'Lahore', years: 12, langs: ['EN', 'UR'], fee: 'Rs. 5,000', bio: 'Criminal defence, including appeals before the High Court.', sample: true },
  { id: 'l3', name: 'Sana Malik', email: 'sample.sana@lawsphere.pk', areas: ['Family', 'Civil'], city: 'Islamabad', years: 6, langs: ['EN', 'UR'], fee: 'Rs. 4,000', bio: 'Family law, custody and inheritance disputes.', sample: true },
  { id: 'l4', name: 'Usman Tariq', email: 'sample.usman@lawsphere.pk', areas: ['Property', 'Civil'], city: 'Rawalpindi', years: 10, langs: ['UR'], fee: 'Rs. 3,500', bio: 'Property, tenancy and land-record disputes.', sample: true },
  { id: 'l5', name: 'Hina Raza', email: 'sample.hina@lawsphere.pk', areas: ['Civil', 'Corporate'], city: 'Karachi', years: 9, langs: ['EN'], fee: 'Rs. 6,000', bio: 'Contracts, recovery suits and business disputes.', sample: true },
  { id: 'l6', name: 'Zain Abbas', email: 'sample.zain@lawsphere.pk', areas: ['Criminal'], city: 'Islamabad', years: 5, langs: ['EN', 'UR'], fee: 'Rs. 2,500', bio: 'Bail applications and trial representation.', sample: true },
]

export function getDirectory() {
  const registered = getRegistered()
    .filter((u) => u.role === 'lawyer')
    .map((u) => ({
      id: `r${u.id}`,
      name: u.name,
      email: u.email,
      areas: ['Criminal', 'Civil'],
      city: 'Not set',
      years: null,
      langs: ['EN', 'UR'],
      fee: 'On request',
      bio: 'New to LawSphere.',
    }))
  return [...SAMPLES, ...registered]
}