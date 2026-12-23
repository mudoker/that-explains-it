import { MechanismStage, type MechanismStageProps } from "@/components/machine/MechanismStage"
import { InternetPipelineStudio } from "@/components/machine/internet/InternetPipelineStudio"

export function InternetPage(props: MechanismStageProps) {
  return (
    <MechanismStage
      {...props}
      renderExtraManualSection={(ctx) => <InternetPipelineStudio {...ctx} />}
    />
  )
}
