import { useCaseFile } from '../../context/CaseFileContext'
import SubmissionPage from '../casefile/Submissions'

export default function InvestigationReports() {
  const { myCases } = useCaseFile()
  return (
    <SubmissionPage
      kind="Investigation report"
      title="Investigation Reports"
      sub="Upload and submit investigation reports against the LawSphere Case ID. Earlier versions stay in the history."
      cases={myCases()}
    />
  )
}
