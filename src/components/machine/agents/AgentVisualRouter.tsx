import type { AgentVisualSlot } from "@/data/agents/types"
import {
  AgentContextWindow3D,
  AgentHarness3D,
  AgentLoop3D,
  AgentMemoryTiers3D,
} from "./iso3d/Agent3DScenesPart1"
import {
  AgentMcpHub3D,
  AgentSandbox3D,
  AgentToolLifecycle3D,
} from "./iso3d/Agent3DScenesPart2"
import {
  AgentEvalGuard3D,
  AgentOrchestrator3D,
  AgentPlanExecute3D,
} from "./iso3d/Agent3DScenesPart3"
import {
  AgentSwarmBoard3D,
  AgentWorkspaceIsolation3D,
} from "./iso3d/Agent3DScenesOrchExtra"
import { AgentDagSchedulerVisual } from "./AgentSwarmBoardVisual"

export function renderAgentVisualSlot(
  slot: AgentVisualSlot,
  time: number,
  attackMode: boolean
) {
  switch (slot) {
    case "agent-loop-3d":
      return <AgentLoop3D time={time} attackMode={attackMode} />
    case "agent-harness-3d":
      return <AgentHarness3D time={time} attackMode={attackMode} />
    case "agent-context-window-3d":
      return <AgentContextWindow3D time={time} attackMode={attackMode} />
    case "agent-memory-tiers-3d":
      return <AgentMemoryTiers3D time={time} attackMode={attackMode} />
    case "agent-mcp-hub-3d":
      return <AgentMcpHub3D time={time} attackMode={attackMode} />
    case "agent-tool-lifecycle-3d":
      return <AgentToolLifecycle3D time={time} attackMode={attackMode} />
    case "agent-sandbox-3d":
      return <AgentSandbox3D time={time} attackMode={attackMode} />
    case "agent-orchestrator-3d":
      return <AgentOrchestrator3D time={time} attackMode={attackMode} />
    case "agent-plan-execute-3d":
      return <AgentPlanExecute3D time={time} attackMode={attackMode} />
    case "agent-eval-guard-3d":
      return <AgentEvalGuard3D time={time} attackMode={attackMode} />
    case "agent-swarm-board-3d":
      return <AgentSwarmBoard3D time={time} attackMode={attackMode} />
    case "agent-workspace-iso-3d":
      return <AgentWorkspaceIsolation3D time={time} attackMode={attackMode} />
    case "agent-dag-scheduler-2d":
      return <AgentDagSchedulerVisual time={time} attackMode={attackMode} />
  }
}
