import { MechanismStage, type MechanismStageProps } from "@/components/machine/MechanismStage"
import { LlmPipelineStudio } from "@/components/machine/llm/LlmPipelineStudio"

export function LlmPage(props: MechanismStageProps) {
  return (
    <MechanismStage
      {...props}
      renderExtraManualSection={(ctx) => <LlmPipelineStudio {...ctx} />}
    />
  )
}
