import { useCaseFile } from '../../context/CaseFileContext'
import SubmissionPage from '../casefile/Submissions'

export default function WitnessStatements() {
  const { myCases } = useCaseFile()
  return (
    <SubmissionPage
      kind="Witness statement"
      title="Witness Statements"
      sub="Prepare and submit witness statements for your assigned cases. Submitted statements are never overwritten; corrections become a new version."
      cases={myCases()}
    />
  )
}
