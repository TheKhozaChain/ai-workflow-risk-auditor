import { RiskAuditorPage } from "@/components/RiskAuditorPage";
import { defaultAssessment, defaultWorkflowInput } from "@/lib/defaults";

export default function Home() {
  return (
    <RiskAuditorPage
      initialInput={defaultWorkflowInput}
      initialAssessment={defaultAssessment}
    />
  );
}
