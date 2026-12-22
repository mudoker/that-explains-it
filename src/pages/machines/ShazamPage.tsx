import { MechanismStage, type MechanismStageProps } from "@/components/machine/MechanismStage"
import { ShazamPipelineLab } from "@/components/machine/shazam/ShazamPipelineLab"

export function ShazamPage(props: MechanismStageProps) {
  return (
    <MechanismStage
      {...props}
      renderExtraManualSection={(ctx) => <ShazamPipelineLab {...ctx} />}
    />
  )
}
