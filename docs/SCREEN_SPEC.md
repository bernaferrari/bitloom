# Screen specification

Canonical surface list: **82** screens × **11** acceptance cases = **902** contracts.

Automation tags: `e2e` (Playwright smoke), `unit` (package/unit evidence), `deferred` (contract registered; implementation vertical only).

## S-HOME — `/` · e2e

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M0                    |
| Purpose    | Landing               |
| Automation | e2e                   |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-HOME.normal_state_renders`
- [x] `S-HOME.empty_state_defined`
- [x] `S-HOME.loading_state_defined`
- [x] `S-HOME.error_state_defined`
- [x] `S-HOME.primary_action_available`
- [x] `S-HOME.keyboard_reachable`
- [x] `S-HOME.aria_label_present`
- [ ] `S-HOME.permission_respected`
- [ ] `S-HOME.offline_resilient`
- [ ] `S-HOME.visual_no_overlap`
- [ ] `S-HOME.reconnect_safe`

## S-ANALYTICS — `/analytics` · e2e

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1                    |
| Purpose    | Analytics             |
| Automation | e2e                   |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-ANALYTICS.normal_state_renders`
- [x] `S-ANALYTICS.empty_state_defined`
- [x] `S-ANALYTICS.loading_state_defined`
- [x] `S-ANALYTICS.error_state_defined`
- [x] `S-ANALYTICS.primary_action_available`
- [x] `S-ANALYTICS.keyboard_reachable`
- [x] `S-ANALYTICS.aria_label_present`
- [ ] `S-ANALYTICS.permission_respected`
- [ ] `S-ANALYTICS.offline_resilient`
- [ ] `S-ANALYTICS.visual_no_overlap`
- [ ] `S-ANALYTICS.reconnect_safe`

## S-SETTINGS — `/settings` · e2e

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M9                    |
| Purpose    | Settings              |
| Automation | e2e                   |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-SETTINGS.normal_state_renders`
- [x] `S-SETTINGS.empty_state_defined`
- [x] `S-SETTINGS.loading_state_defined`
- [x] `S-SETTINGS.error_state_defined`
- [x] `S-SETTINGS.primary_action_available`
- [x] `S-SETTINGS.keyboard_reachable`
- [x] `S-SETTINGS.aria_label_present`
- [ ] `S-SETTINGS.permission_respected`
- [ ] `S-SETTINGS.offline_resilient`
- [ ] `S-SETTINGS.visual_no_overlap`
- [ ] `S-SETTINGS.reconnect_safe`

## S-PROJECT_SHELL — `/project/:id` · e2e

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1                    |
| Purpose    | Studio shell          |
| Automation | e2e                   |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-PROJECT_SHELL.normal_state_renders`
- [x] `S-PROJECT_SHELL.empty_state_defined`
- [x] `S-PROJECT_SHELL.loading_state_defined`
- [x] `S-PROJECT_SHELL.error_state_defined`
- [x] `S-PROJECT_SHELL.primary_action_available`
- [x] `S-PROJECT_SHELL.keyboard_reachable`
- [x] `S-PROJECT_SHELL.aria_label_present`
- [ ] `S-PROJECT_SHELL.permission_respected`
- [ ] `S-PROJECT_SHELL.offline_resilient`
- [ ] `S-PROJECT_SHELL.visual_no_overlap`
- [ ] `S-PROJECT_SHELL.reconnect_safe`

## S-EDITOR_CANVAS — `canvas` · e2e

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1                    |
| Purpose    | Canvas                |
| Automation | e2e                   |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-EDITOR_CANVAS.normal_state_renders`
- [x] `S-EDITOR_CANVAS.empty_state_defined`
- [x] `S-EDITOR_CANVAS.loading_state_defined`
- [x] `S-EDITOR_CANVAS.error_state_defined`
- [x] `S-EDITOR_CANVAS.primary_action_available`
- [x] `S-EDITOR_CANVAS.keyboard_reachable`
- [x] `S-EDITOR_CANVAS.aria_label_present`
- [ ] `S-EDITOR_CANVAS.permission_respected`
- [ ] `S-EDITOR_CANVAS.offline_resilient`
- [ ] `S-EDITOR_CANVAS.visual_no_overlap`
- [ ] `S-EDITOR_CANVAS.reconnect_safe`

## S-PALETTE — `palette` · e2e

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1                    |
| Purpose    | Palette               |
| Automation | e2e                   |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-PALETTE.normal_state_renders`
- [x] `S-PALETTE.empty_state_defined`
- [x] `S-PALETTE.loading_state_defined`
- [x] `S-PALETTE.error_state_defined`
- [x] `S-PALETTE.primary_action_available`
- [x] `S-PALETTE.keyboard_reachable`
- [x] `S-PALETTE.aria_label_present`
- [ ] `S-PALETTE.permission_respected`
- [ ] `S-PALETTE.offline_resilient`
- [ ] `S-PALETTE.visual_no_overlap`
- [ ] `S-PALETTE.reconnect_safe`

## S-INSPECTOR — `inspector` · e2e

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1                    |
| Purpose    | Inspector             |
| Automation | e2e                   |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-INSPECTOR.normal_state_renders`
- [x] `S-INSPECTOR.empty_state_defined`
- [x] `S-INSPECTOR.loading_state_defined`
- [x] `S-INSPECTOR.error_state_defined`
- [x] `S-INSPECTOR.primary_action_available`
- [x] `S-INSPECTOR.keyboard_reachable`
- [x] `S-INSPECTOR.aria_label_present`
- [ ] `S-INSPECTOR.permission_respected`
- [ ] `S-INSPECTOR.offline_resilient`
- [ ] `S-INSPECTOR.visual_no_overlap`
- [ ] `S-INSPECTOR.reconnect_safe`

## S-DEBUG_CHRONOGRAM — `debug` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M2                    |
| Purpose    | Chronogram            |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-DEBUG_CHRONOGRAM.normal_state_renders`
- [x] `S-DEBUG_CHRONOGRAM.empty_state_defined`
- [x] `S-DEBUG_CHRONOGRAM.loading_state_defined`
- [x] `S-DEBUG_CHRONOGRAM.error_state_defined`
- [x] `S-DEBUG_CHRONOGRAM.primary_action_available`
- [x] `S-DEBUG_CHRONOGRAM.keyboard_reachable`
- [x] `S-DEBUG_CHRONOGRAM.aria_label_present`
- [ ] `S-DEBUG_CHRONOGRAM.permission_respected`
- [ ] `S-DEBUG_CHRONOGRAM.offline_resilient`
- [ ] `S-DEBUG_CHRONOGRAM.visual_no_overlap`
- [ ] `S-DEBUG_CHRONOGRAM.reconnect_safe`

## S-SIM_CONTROLS — `sim` · e2e

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M2                    |
| Purpose    | Simulation controls   |
| Automation | e2e                   |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-SIM_CONTROLS.normal_state_renders`
- [x] `S-SIM_CONTROLS.empty_state_defined`
- [x] `S-SIM_CONTROLS.loading_state_defined`
- [x] `S-SIM_CONTROLS.error_state_defined`
- [x] `S-SIM_CONTROLS.primary_action_available`
- [x] `S-SIM_CONTROLS.keyboard_reachable`
- [x] `S-SIM_CONTROLS.aria_label_present`
- [ ] `S-SIM_CONTROLS.permission_respected`
- [ ] `S-SIM_CONTROLS.offline_resilient`
- [ ] `S-SIM_CONTROLS.visual_no_overlap`
- [ ] `S-SIM_CONTROLS.reconnect_safe`

## S-COLLAB_AWARENESS — `presence` · e2e

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M3                    |
| Purpose    | Awareness             |
| Automation | e2e                   |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-COLLAB_AWARENESS.normal_state_renders`
- [x] `S-COLLAB_AWARENESS.empty_state_defined`
- [x] `S-COLLAB_AWARENESS.loading_state_defined`
- [x] `S-COLLAB_AWARENESS.error_state_defined`
- [x] `S-COLLAB_AWARENESS.primary_action_available`
- [x] `S-COLLAB_AWARENESS.keyboard_reachable`
- [x] `S-COLLAB_AWARENESS.aria_label_present`
- [ ] `S-COLLAB_AWARENESS.permission_respected`
- [ ] `S-COLLAB_AWARENESS.offline_resilient`
- [ ] `S-COLLAB_AWARENESS.visual_no_overlap`
- [ ] `S-COLLAB_AWARENESS.reconnect_safe`

## S-OFFLINE_BANNER — `offline` · e2e

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M3                    |
| Purpose    | Offline banner        |
| Automation | e2e                   |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-OFFLINE_BANNER.normal_state_renders`
- [x] `S-OFFLINE_BANNER.empty_state_defined`
- [x] `S-OFFLINE_BANNER.loading_state_defined`
- [x] `S-OFFLINE_BANNER.error_state_defined`
- [x] `S-OFFLINE_BANNER.primary_action_available`
- [x] `S-OFFLINE_BANNER.keyboard_reachable`
- [x] `S-OFFLINE_BANNER.aria_label_present`
- [ ] `S-OFFLINE_BANNER.permission_respected`
- [ ] `S-OFFLINE_BANNER.offline_resilient`
- [ ] `S-OFFLINE_BANNER.visual_no_overlap`
- [ ] `S-OFFLINE_BANNER.reconnect_safe`

## S-PERMISSION_BANNER — `permission` · e2e

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M3                    |
| Purpose    | Permission banner     |
| Automation | e2e                   |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-PERMISSION_BANNER.normal_state_renders`
- [x] `S-PERMISSION_BANNER.empty_state_defined`
- [x] `S-PERMISSION_BANNER.loading_state_defined`
- [x] `S-PERMISSION_BANNER.error_state_defined`
- [x] `S-PERMISSION_BANNER.primary_action_available`
- [x] `S-PERMISSION_BANNER.keyboard_reachable`
- [x] `S-PERMISSION_BANNER.aria_label_present`
- [ ] `S-PERMISSION_BANNER.permission_respected`
- [ ] `S-PERMISSION_BANNER.offline_resilient`
- [ ] `S-PERMISSION_BANNER.visual_no_overlap`
- [ ] `S-PERMISSION_BANNER.reconnect_safe`

## S-VERSIONS — `versions` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M4                    |
| Purpose    | Versions              |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-VERSIONS.normal_state_renders`
- [x] `S-VERSIONS.empty_state_defined`
- [x] `S-VERSIONS.loading_state_defined`
- [x] `S-VERSIONS.error_state_defined`
- [x] `S-VERSIONS.primary_action_available`
- [x] `S-VERSIONS.keyboard_reachable`
- [x] `S-VERSIONS.aria_label_present`
- [ ] `S-VERSIONS.permission_respected`
- [ ] `S-VERSIONS.offline_resilient`
- [ ] `S-VERSIONS.visual_no_overlap`
- [ ] `S-VERSIONS.reconnect_safe`

## S-AI_PROPOSAL — `ai` · e2e

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M7                    |
| Purpose    | AI proposal           |
| Automation | e2e                   |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-AI_PROPOSAL.normal_state_renders`
- [x] `S-AI_PROPOSAL.empty_state_defined`
- [x] `S-AI_PROPOSAL.loading_state_defined`
- [x] `S-AI_PROPOSAL.error_state_defined`
- [x] `S-AI_PROPOSAL.primary_action_available`
- [x] `S-AI_PROPOSAL.keyboard_reachable`
- [x] `S-AI_PROPOSAL.aria_label_present`
- [ ] `S-AI_PROPOSAL.permission_respected`
- [ ] `S-AI_PROPOSAL.offline_resilient`
- [ ] `S-AI_PROPOSAL.visual_no_overlap`
- [ ] `S-AI_PROPOSAL.reconnect_safe`

## S-LOGISIM_IMPORT — `import` · e2e

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M8                    |
| Purpose    | Logisim import        |
| Automation | e2e                   |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-LOGISIM_IMPORT.normal_state_renders`
- [x] `S-LOGISIM_IMPORT.empty_state_defined`
- [x] `S-LOGISIM_IMPORT.loading_state_defined`
- [x] `S-LOGISIM_IMPORT.error_state_defined`
- [x] `S-LOGISIM_IMPORT.primary_action_available`
- [x] `S-LOGISIM_IMPORT.keyboard_reachable`
- [x] `S-LOGISIM_IMPORT.aria_label_present`
- [ ] `S-LOGISIM_IMPORT.permission_respected`
- [ ] `S-LOGISIM_IMPORT.offline_resilient`
- [ ] `S-LOGISIM_IMPORT.visual_no_overlap`
- [ ] `S-LOGISIM_IMPORT.reconnect_safe`

## S-HDL_EXPORT — `hdl` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M6                    |
| Purpose    | HDL export            |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-HDL_EXPORT.normal_state_renders`
- [x] `S-HDL_EXPORT.empty_state_defined`
- [x] `S-HDL_EXPORT.loading_state_defined`
- [x] `S-HDL_EXPORT.error_state_defined`
- [x] `S-HDL_EXPORT.primary_action_available`
- [x] `S-HDL_EXPORT.keyboard_reachable`
- [x] `S-HDL_EXPORT.aria_label_present`
- [ ] `S-HDL_EXPORT.permission_respected`
- [ ] `S-HDL_EXPORT.offline_resilient`
- [ ] `S-HDL_EXPORT.visual_no_overlap`
- [ ] `S-HDL_EXPORT.reconnect_safe`

## S-COMMAND_PALETTE — `cmdk` · e2e

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1                    |
| Purpose    | Command palette       |
| Automation | e2e                   |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-COMMAND_PALETTE.normal_state_renders`
- [x] `S-COMMAND_PALETTE.empty_state_defined`
- [x] `S-COMMAND_PALETTE.loading_state_defined`
- [x] `S-COMMAND_PALETTE.error_state_defined`
- [x] `S-COMMAND_PALETTE.primary_action_available`
- [x] `S-COMMAND_PALETTE.keyboard_reachable`
- [x] `S-COMMAND_PALETTE.aria_label_present`
- [ ] `S-COMMAND_PALETTE.permission_respected`
- [ ] `S-COMMAND_PALETTE.offline_resilient`
- [ ] `S-COMMAND_PALETTE.visual_no_overlap`
- [ ] `S-COMMAND_PALETTE.reconnect_safe`

## S-SHARE_CARD — `share` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M4                    |
| Purpose    | Share card            |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-SHARE_CARD.normal_state_renders`
- [x] `S-SHARE_CARD.empty_state_defined`
- [x] `S-SHARE_CARD.loading_state_defined`
- [x] `S-SHARE_CARD.error_state_defined`
- [x] `S-SHARE_CARD.primary_action_available`
- [x] `S-SHARE_CARD.keyboard_reachable`
- [x] `S-SHARE_CARD.aria_label_present`
- [ ] `S-SHARE_CARD.permission_respected`
- [ ] `S-SHARE_CARD.offline_resilient`
- [ ] `S-SHARE_CARD.visual_no_overlap`
- [ ] `S-SHARE_CARD.reconnect_safe`

## S-MISSIONS — `missions` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1                    |
| Purpose    | Missions              |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-MISSIONS.normal_state_renders`
- [x] `S-MISSIONS.empty_state_defined`
- [x] `S-MISSIONS.loading_state_defined`
- [x] `S-MISSIONS.error_state_defined`
- [x] `S-MISSIONS.primary_action_available`
- [x] `S-MISSIONS.keyboard_reachable`
- [x] `S-MISSIONS.aria_label_present`
- [ ] `S-MISSIONS.permission_respected`
- [ ] `S-MISSIONS.offline_resilient`
- [ ] `S-MISSIONS.visual_no_overlap`
- [ ] `S-MISSIONS.reconnect_safe`

## S-DESKTOP_SHELL — `electron` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M9                    |
| Purpose    | Desktop shell         |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-DESKTOP_SHELL.normal_state_renders`
- [x] `S-DESKTOP_SHELL.empty_state_defined`
- [x] `S-DESKTOP_SHELL.loading_state_defined`
- [x] `S-DESKTOP_SHELL.error_state_defined`
- [x] `S-DESKTOP_SHELL.primary_action_available`
- [x] `S-DESKTOP_SHELL.keyboard_reachable`
- [x] `S-DESKTOP_SHELL.aria_label_present`
- [ ] `S-DESKTOP_SHELL.permission_respected`
- [ ] `S-DESKTOP_SHELL.offline_resilient`
- [ ] `S-DESKTOP_SHELL.visual_no_overlap`
- [ ] `S-DESKTOP_SHELL.reconnect_safe`

## S-TOOL_SELECT — `tool-select` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Tool Select           |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-TOOL_SELECT.normal_state_renders`
- [ ] `S-TOOL_SELECT.empty_state_defined`
- [ ] `S-TOOL_SELECT.loading_state_defined`
- [ ] `S-TOOL_SELECT.error_state_defined`
- [ ] `S-TOOL_SELECT.primary_action_available`
- [ ] `S-TOOL_SELECT.keyboard_reachable`
- [ ] `S-TOOL_SELECT.aria_label_present`
- [ ] `S-TOOL_SELECT.permission_respected`
- [ ] `S-TOOL_SELECT.offline_resilient`
- [ ] `S-TOOL_SELECT.visual_no_overlap`
- [ ] `S-TOOL_SELECT.reconnect_safe`

## S-TOOL_PLACE — `tool-place` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Tool Place            |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-TOOL_PLACE.normal_state_renders`
- [x] `S-TOOL_PLACE.empty_state_defined`
- [x] `S-TOOL_PLACE.loading_state_defined`
- [x] `S-TOOL_PLACE.error_state_defined`
- [x] `S-TOOL_PLACE.primary_action_available`
- [x] `S-TOOL_PLACE.keyboard_reachable`
- [x] `S-TOOL_PLACE.aria_label_present`
- [ ] `S-TOOL_PLACE.permission_respected`
- [ ] `S-TOOL_PLACE.offline_resilient`
- [ ] `S-TOOL_PLACE.visual_no_overlap`
- [ ] `S-TOOL_PLACE.reconnect_safe`

## S-TOOL_WIRE — `tool-wire` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Tool Wire             |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-TOOL_WIRE.normal_state_renders`
- [x] `S-TOOL_WIRE.empty_state_defined`
- [x] `S-TOOL_WIRE.loading_state_defined`
- [x] `S-TOOL_WIRE.error_state_defined`
- [x] `S-TOOL_WIRE.primary_action_available`
- [x] `S-TOOL_WIRE.keyboard_reachable`
- [x] `S-TOOL_WIRE.aria_label_present`
- [ ] `S-TOOL_WIRE.permission_respected`
- [ ] `S-TOOL_WIRE.offline_resilient`
- [ ] `S-TOOL_WIRE.visual_no_overlap`
- [ ] `S-TOOL_WIRE.reconnect_safe`

## S-TOOL_PAN — `tool-pan` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Tool Pan              |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-TOOL_PAN.normal_state_renders`
- [ ] `S-TOOL_PAN.empty_state_defined`
- [ ] `S-TOOL_PAN.loading_state_defined`
- [ ] `S-TOOL_PAN.error_state_defined`
- [ ] `S-TOOL_PAN.primary_action_available`
- [ ] `S-TOOL_PAN.keyboard_reachable`
- [ ] `S-TOOL_PAN.aria_label_present`
- [ ] `S-TOOL_PAN.permission_respected`
- [ ] `S-TOOL_PAN.offline_resilient`
- [ ] `S-TOOL_PAN.visual_no_overlap`
- [ ] `S-TOOL_PAN.reconnect_safe`

## S-TOOL_DELETE — `tool-delete` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Tool Delete           |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-TOOL_DELETE.normal_state_renders`
- [x] `S-TOOL_DELETE.empty_state_defined`
- [x] `S-TOOL_DELETE.loading_state_defined`
- [x] `S-TOOL_DELETE.error_state_defined`
- [x] `S-TOOL_DELETE.primary_action_available`
- [x] `S-TOOL_DELETE.keyboard_reachable`
- [x] `S-TOOL_DELETE.aria_label_present`
- [ ] `S-TOOL_DELETE.permission_respected`
- [ ] `S-TOOL_DELETE.offline_resilient`
- [ ] `S-TOOL_DELETE.visual_no_overlap`
- [ ] `S-TOOL_DELETE.reconnect_safe`

## S-SNAP_GRID — `snap-grid` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Snap Grid             |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-SNAP_GRID.normal_state_renders`
- [x] `S-SNAP_GRID.empty_state_defined`
- [x] `S-SNAP_GRID.loading_state_defined`
- [x] `S-SNAP_GRID.error_state_defined`
- [x] `S-SNAP_GRID.primary_action_available`
- [x] `S-SNAP_GRID.keyboard_reachable`
- [x] `S-SNAP_GRID.aria_label_present`
- [ ] `S-SNAP_GRID.permission_respected`
- [ ] `S-SNAP_GRID.offline_resilient`
- [ ] `S-SNAP_GRID.visual_no_overlap`
- [ ] `S-SNAP_GRID.reconnect_safe`

## S-ALIGN_PANEL — `align-panel` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Align Panel           |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-ALIGN_PANEL.normal_state_renders`
- [ ] `S-ALIGN_PANEL.empty_state_defined`
- [ ] `S-ALIGN_PANEL.loading_state_defined`
- [ ] `S-ALIGN_PANEL.error_state_defined`
- [ ] `S-ALIGN_PANEL.primary_action_available`
- [ ] `S-ALIGN_PANEL.keyboard_reachable`
- [ ] `S-ALIGN_PANEL.aria_label_present`
- [ ] `S-ALIGN_PANEL.permission_respected`
- [ ] `S-ALIGN_PANEL.offline_resilient`
- [ ] `S-ALIGN_PANEL.visual_no_overlap`
- [ ] `S-ALIGN_PANEL.reconnect_safe`

## S-DISTRIBUTE_PANEL — `distribute-panel` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Distribute Panel      |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-DISTRIBUTE_PANEL.normal_state_renders`
- [x] `S-DISTRIBUTE_PANEL.empty_state_defined`
- [x] `S-DISTRIBUTE_PANEL.loading_state_defined`
- [x] `S-DISTRIBUTE_PANEL.error_state_defined`
- [x] `S-DISTRIBUTE_PANEL.primary_action_available`
- [x] `S-DISTRIBUTE_PANEL.keyboard_reachable`
- [x] `S-DISTRIBUTE_PANEL.aria_label_present`
- [ ] `S-DISTRIBUTE_PANEL.permission_respected`
- [ ] `S-DISTRIBUTE_PANEL.offline_resilient`
- [ ] `S-DISTRIBUTE_PANEL.visual_no_overlap`
- [ ] `S-DISTRIBUTE_PANEL.reconnect_safe`

## S-FLIP_PANEL — `flip-panel` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Flip Panel            |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-FLIP_PANEL.normal_state_renders`
- [x] `S-FLIP_PANEL.empty_state_defined`
- [x] `S-FLIP_PANEL.loading_state_defined`
- [x] `S-FLIP_PANEL.error_state_defined`
- [x] `S-FLIP_PANEL.primary_action_available`
- [x] `S-FLIP_PANEL.keyboard_reachable`
- [x] `S-FLIP_PANEL.aria_label_present`
- [ ] `S-FLIP_PANEL.permission_respected`
- [ ] `S-FLIP_PANEL.offline_resilient`
- [ ] `S-FLIP_PANEL.visual_no_overlap`
- [ ] `S-FLIP_PANEL.reconnect_safe`

## S-ZORDER_PANEL — `zorder-panel` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Zorder Panel          |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-ZORDER_PANEL.normal_state_renders`
- [ ] `S-ZORDER_PANEL.empty_state_defined`
- [ ] `S-ZORDER_PANEL.loading_state_defined`
- [ ] `S-ZORDER_PANEL.error_state_defined`
- [ ] `S-ZORDER_PANEL.primary_action_available`
- [ ] `S-ZORDER_PANEL.keyboard_reachable`
- [ ] `S-ZORDER_PANEL.aria_label_present`
- [ ] `S-ZORDER_PANEL.permission_respected`
- [ ] `S-ZORDER_PANEL.offline_resilient`
- [ ] `S-ZORDER_PANEL.visual_no_overlap`
- [ ] `S-ZORDER_PANEL.reconnect_safe`

## S-LOCK_PANEL — `lock-panel` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Lock Panel            |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-LOCK_PANEL.normal_state_renders`
- [x] `S-LOCK_PANEL.empty_state_defined`
- [x] `S-LOCK_PANEL.loading_state_defined`
- [x] `S-LOCK_PANEL.error_state_defined`
- [x] `S-LOCK_PANEL.primary_action_available`
- [x] `S-LOCK_PANEL.keyboard_reachable`
- [x] `S-LOCK_PANEL.aria_label_present`
- [ ] `S-LOCK_PANEL.permission_respected`
- [ ] `S-LOCK_PANEL.offline_resilient`
- [ ] `S-LOCK_PANEL.visual_no_overlap`
- [ ] `S-LOCK_PANEL.reconnect_safe`

## S-LABEL_EDIT — `label-edit` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Label Edit            |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-LABEL_EDIT.normal_state_renders`
- [x] `S-LABEL_EDIT.empty_state_defined`
- [x] `S-LABEL_EDIT.loading_state_defined`
- [x] `S-LABEL_EDIT.error_state_defined`
- [x] `S-LABEL_EDIT.primary_action_available`
- [x] `S-LABEL_EDIT.keyboard_reachable`
- [x] `S-LABEL_EDIT.aria_label_present`
- [ ] `S-LABEL_EDIT.permission_respected`
- [ ] `S-LABEL_EDIT.offline_resilient`
- [ ] `S-LABEL_EDIT.visual_no_overlap`
- [ ] `S-LABEL_EDIT.reconnect_safe`

## S-VARIANT_PICKER — `variant-picker` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Variant Picker        |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-VARIANT_PICKER.normal_state_renders`
- [ ] `S-VARIANT_PICKER.empty_state_defined`
- [ ] `S-VARIANT_PICKER.loading_state_defined`
- [ ] `S-VARIANT_PICKER.error_state_defined`
- [ ] `S-VARIANT_PICKER.primary_action_available`
- [ ] `S-VARIANT_PICKER.keyboard_reachable`
- [ ] `S-VARIANT_PICKER.aria_label_present`
- [ ] `S-VARIANT_PICKER.permission_respected`
- [ ] `S-VARIANT_PICKER.offline_resilient`
- [ ] `S-VARIANT_PICKER.visual_no_overlap`
- [ ] `S-VARIANT_PICKER.reconnect_safe`

## S-MULTI_SELECT — `multi-select` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Multi Select          |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-MULTI_SELECT.normal_state_renders`
- [x] `S-MULTI_SELECT.empty_state_defined`
- [x] `S-MULTI_SELECT.loading_state_defined`
- [x] `S-MULTI_SELECT.error_state_defined`
- [x] `S-MULTI_SELECT.primary_action_available`
- [x] `S-MULTI_SELECT.keyboard_reachable`
- [x] `S-MULTI_SELECT.aria_label_present`
- [ ] `S-MULTI_SELECT.permission_respected`
- [ ] `S-MULTI_SELECT.offline_resilient`
- [ ] `S-MULTI_SELECT.visual_no_overlap`
- [ ] `S-MULTI_SELECT.reconnect_safe`

## S-MARQUEE — `marquee` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Marquee               |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-MARQUEE.normal_state_renders`
- [x] `S-MARQUEE.empty_state_defined`
- [x] `S-MARQUEE.loading_state_defined`
- [x] `S-MARQUEE.error_state_defined`
- [x] `S-MARQUEE.primary_action_available`
- [x] `S-MARQUEE.keyboard_reachable`
- [x] `S-MARQUEE.aria_label_present`
- [ ] `S-MARQUEE.permission_respected`
- [ ] `S-MARQUEE.offline_resilient`
- [ ] `S-MARQUEE.visual_no_overlap`
- [ ] `S-MARQUEE.reconnect_safe`

## S-UNDO_STACK — `undo-stack` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Undo Stack            |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-UNDO_STACK.normal_state_renders`
- [ ] `S-UNDO_STACK.empty_state_defined`
- [ ] `S-UNDO_STACK.loading_state_defined`
- [ ] `S-UNDO_STACK.error_state_defined`
- [ ] `S-UNDO_STACK.primary_action_available`
- [ ] `S-UNDO_STACK.keyboard_reachable`
- [ ] `S-UNDO_STACK.aria_label_present`
- [ ] `S-UNDO_STACK.permission_respected`
- [ ] `S-UNDO_STACK.offline_resilient`
- [ ] `S-UNDO_STACK.visual_no_overlap`
- [ ] `S-UNDO_STACK.reconnect_safe`

## S-REDO_STACK — `redo-stack` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Redo Stack            |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-REDO_STACK.normal_state_renders`
- [x] `S-REDO_STACK.empty_state_defined`
- [x] `S-REDO_STACK.loading_state_defined`
- [x] `S-REDO_STACK.error_state_defined`
- [x] `S-REDO_STACK.primary_action_available`
- [x] `S-REDO_STACK.keyboard_reachable`
- [x] `S-REDO_STACK.aria_label_present`
- [ ] `S-REDO_STACK.permission_respected`
- [ ] `S-REDO_STACK.offline_resilient`
- [ ] `S-REDO_STACK.visual_no_overlap`
- [ ] `S-REDO_STACK.reconnect_safe`

## S-CLIPBOARD — `clipboard` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Clipboard             |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-CLIPBOARD.normal_state_renders`
- [x] `S-CLIPBOARD.empty_state_defined`
- [x] `S-CLIPBOARD.loading_state_defined`
- [x] `S-CLIPBOARD.error_state_defined`
- [x] `S-CLIPBOARD.primary_action_available`
- [x] `S-CLIPBOARD.keyboard_reachable`
- [x] `S-CLIPBOARD.aria_label_present`
- [ ] `S-CLIPBOARD.permission_respected`
- [ ] `S-CLIPBOARD.offline_resilient`
- [ ] `S-CLIPBOARD.visual_no_overlap`
- [ ] `S-CLIPBOARD.reconnect_safe`

## S-DUPLICATE — `duplicate` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Duplicate             |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-DUPLICATE.normal_state_renders`
- [ ] `S-DUPLICATE.empty_state_defined`
- [ ] `S-DUPLICATE.loading_state_defined`
- [ ] `S-DUPLICATE.error_state_defined`
- [ ] `S-DUPLICATE.primary_action_available`
- [ ] `S-DUPLICATE.keyboard_reachable`
- [ ] `S-DUPLICATE.aria_label_present`
- [ ] `S-DUPLICATE.permission_respected`
- [ ] `S-DUPLICATE.offline_resilient`
- [ ] `S-DUPLICATE.visual_no_overlap`
- [ ] `S-DUPLICATE.reconnect_safe`

## S-MIRROR_DUP — `mirror-dup` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Mirror Dup            |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-MIRROR_DUP.normal_state_renders`
- [x] `S-MIRROR_DUP.empty_state_defined`
- [x] `S-MIRROR_DUP.loading_state_defined`
- [x] `S-MIRROR_DUP.error_state_defined`
- [x] `S-MIRROR_DUP.primary_action_available`
- [x] `S-MIRROR_DUP.keyboard_reachable`
- [x] `S-MIRROR_DUP.aria_label_present`
- [ ] `S-MIRROR_DUP.permission_respected`
- [ ] `S-MIRROR_DUP.offline_resilient`
- [ ] `S-MIRROR_DUP.visual_no_overlap`
- [ ] `S-MIRROR_DUP.reconnect_safe`

## S-PEER_CURSOR — `peer-cursor` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Peer Cursor           |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-PEER_CURSOR.normal_state_renders`
- [x] `S-PEER_CURSOR.empty_state_defined`
- [x] `S-PEER_CURSOR.loading_state_defined`
- [x] `S-PEER_CURSOR.error_state_defined`
- [x] `S-PEER_CURSOR.primary_action_available`
- [x] `S-PEER_CURSOR.keyboard_reachable`
- [x] `S-PEER_CURSOR.aria_label_present`
- [ ] `S-PEER_CURSOR.permission_respected`
- [ ] `S-PEER_CURSOR.offline_resilient`
- [ ] `S-PEER_CURSOR.visual_no_overlap`
- [ ] `S-PEER_CURSOR.reconnect_safe`

## S-PEER_SELECTION — `peer-selection` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Peer Selection        |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-PEER_SELECTION.normal_state_renders`
- [ ] `S-PEER_SELECTION.empty_state_defined`
- [ ] `S-PEER_SELECTION.loading_state_defined`
- [ ] `S-PEER_SELECTION.error_state_defined`
- [ ] `S-PEER_SELECTION.primary_action_available`
- [ ] `S-PEER_SELECTION.keyboard_reachable`
- [ ] `S-PEER_SELECTION.aria_label_present`
- [ ] `S-PEER_SELECTION.permission_respected`
- [ ] `S-PEER_SELECTION.offline_resilient`
- [ ] `S-PEER_SELECTION.visual_no_overlap`
- [ ] `S-PEER_SELECTION.reconnect_safe`

## S-SOFT_LOCK — `soft-lock` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Soft Lock             |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-SOFT_LOCK.normal_state_renders`
- [x] `S-SOFT_LOCK.empty_state_defined`
- [x] `S-SOFT_LOCK.loading_state_defined`
- [x] `S-SOFT_LOCK.error_state_defined`
- [x] `S-SOFT_LOCK.primary_action_available`
- [x] `S-SOFT_LOCK.keyboard_reachable`
- [x] `S-SOFT_LOCK.aria_label_present`
- [ ] `S-SOFT_LOCK.permission_respected`
- [ ] `S-SOFT_LOCK.offline_resilient`
- [ ] `S-SOFT_LOCK.visual_no_overlap`
- [ ] `S-SOFT_LOCK.reconnect_safe`

## S-FOLLOW_MODE — `follow-mode` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Follow Mode           |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-FOLLOW_MODE.normal_state_renders`
- [x] `S-FOLLOW_MODE.empty_state_defined`
- [x] `S-FOLLOW_MODE.loading_state_defined`
- [x] `S-FOLLOW_MODE.error_state_defined`
- [x] `S-FOLLOW_MODE.primary_action_available`
- [x] `S-FOLLOW_MODE.keyboard_reachable`
- [x] `S-FOLLOW_MODE.aria_label_present`
- [ ] `S-FOLLOW_MODE.permission_respected`
- [ ] `S-FOLLOW_MODE.offline_resilient`
- [ ] `S-FOLLOW_MODE.visual_no_overlap`
- [ ] `S-FOLLOW_MODE.reconnect_safe`

## S-COMMENT_THREAD — `comment-thread` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Comment Thread        |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-COMMENT_THREAD.normal_state_renders`
- [ ] `S-COMMENT_THREAD.empty_state_defined`
- [ ] `S-COMMENT_THREAD.loading_state_defined`
- [ ] `S-COMMENT_THREAD.error_state_defined`
- [ ] `S-COMMENT_THREAD.primary_action_available`
- [ ] `S-COMMENT_THREAD.keyboard_reachable`
- [ ] `S-COMMENT_THREAD.aria_label_present`
- [ ] `S-COMMENT_THREAD.permission_respected`
- [ ] `S-COMMENT_THREAD.offline_resilient`
- [ ] `S-COMMENT_THREAD.visual_no_overlap`
- [ ] `S-COMMENT_THREAD.reconnect_safe`

## S-AUTO_VERSION — `auto-version` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Auto Version          |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-AUTO_VERSION.normal_state_renders`
- [x] `S-AUTO_VERSION.empty_state_defined`
- [x] `S-AUTO_VERSION.loading_state_defined`
- [x] `S-AUTO_VERSION.error_state_defined`
- [x] `S-AUTO_VERSION.primary_action_available`
- [x] `S-AUTO_VERSION.keyboard_reachable`
- [x] `S-AUTO_VERSION.aria_label_present`
- [ ] `S-AUTO_VERSION.permission_respected`
- [ ] `S-AUTO_VERSION.offline_resilient`
- [ ] `S-AUTO_VERSION.visual_no_overlap`
- [ ] `S-AUTO_VERSION.reconnect_safe`

## S-NAMED_VERSION — `named-version` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Named Version         |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-NAMED_VERSION.normal_state_renders`
- [x] `S-NAMED_VERSION.empty_state_defined`
- [x] `S-NAMED_VERSION.loading_state_defined`
- [x] `S-NAMED_VERSION.error_state_defined`
- [x] `S-NAMED_VERSION.primary_action_available`
- [x] `S-NAMED_VERSION.keyboard_reachable`
- [x] `S-NAMED_VERSION.aria_label_present`
- [ ] `S-NAMED_VERSION.permission_respected`
- [ ] `S-NAMED_VERSION.offline_resilient`
- [ ] `S-NAMED_VERSION.visual_no_overlap`
- [ ] `S-NAMED_VERSION.reconnect_safe`

## S-VERSION_DIFF — `version-diff` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Version Diff          |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-VERSION_DIFF.normal_state_renders`
- [ ] `S-VERSION_DIFF.empty_state_defined`
- [ ] `S-VERSION_DIFF.loading_state_defined`
- [ ] `S-VERSION_DIFF.error_state_defined`
- [ ] `S-VERSION_DIFF.primary_action_available`
- [ ] `S-VERSION_DIFF.keyboard_reachable`
- [ ] `S-VERSION_DIFF.aria_label_present`
- [ ] `S-VERSION_DIFF.permission_respected`
- [ ] `S-VERSION_DIFF.offline_resilient`
- [ ] `S-VERSION_DIFF.visual_no_overlap`
- [ ] `S-VERSION_DIFF.reconnect_safe`

## S-GIT_EXPORT — `git-export` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Git Export            |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-GIT_EXPORT.normal_state_renders`
- [x] `S-GIT_EXPORT.empty_state_defined`
- [x] `S-GIT_EXPORT.loading_state_defined`
- [x] `S-GIT_EXPORT.error_state_defined`
- [x] `S-GIT_EXPORT.primary_action_available`
- [x] `S-GIT_EXPORT.keyboard_reachable`
- [x] `S-GIT_EXPORT.aria_label_present`
- [ ] `S-GIT_EXPORT.permission_respected`
- [ ] `S-GIT_EXPORT.offline_resilient`
- [ ] `S-GIT_EXPORT.visual_no_overlap`
- [ ] `S-GIT_EXPORT.reconnect_safe`

## S-PROJECT_JSON — `project-json` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Project Json          |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-PROJECT_JSON.normal_state_renders`
- [x] `S-PROJECT_JSON.empty_state_defined`
- [x] `S-PROJECT_JSON.loading_state_defined`
- [x] `S-PROJECT_JSON.error_state_defined`
- [x] `S-PROJECT_JSON.primary_action_available`
- [x] `S-PROJECT_JSON.keyboard_reachable`
- [x] `S-PROJECT_JSON.aria_label_present`
- [ ] `S-PROJECT_JSON.permission_respected`
- [ ] `S-PROJECT_JSON.offline_resilient`
- [ ] `S-PROJECT_JSON.visual_no_overlap`
- [ ] `S-PROJECT_JSON.reconnect_safe`

## S-WAVE_ZOOM — `wave-zoom` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Wave Zoom             |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-WAVE_ZOOM.normal_state_renders`
- [ ] `S-WAVE_ZOOM.empty_state_defined`
- [ ] `S-WAVE_ZOOM.loading_state_defined`
- [ ] `S-WAVE_ZOOM.error_state_defined`
- [ ] `S-WAVE_ZOOM.primary_action_available`
- [ ] `S-WAVE_ZOOM.keyboard_reachable`
- [ ] `S-WAVE_ZOOM.aria_label_present`
- [ ] `S-WAVE_ZOOM.permission_respected`
- [ ] `S-WAVE_ZOOM.offline_resilient`
- [ ] `S-WAVE_ZOOM.visual_no_overlap`
- [ ] `S-WAVE_ZOOM.reconnect_safe`

## S-PROBE_LIST — `probe-list` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Probe List            |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-PROBE_LIST.normal_state_renders`
- [x] `S-PROBE_LIST.empty_state_defined`
- [x] `S-PROBE_LIST.loading_state_defined`
- [x] `S-PROBE_LIST.error_state_defined`
- [x] `S-PROBE_LIST.primary_action_available`
- [x] `S-PROBE_LIST.keyboard_reachable`
- [x] `S-PROBE_LIST.aria_label_present`
- [ ] `S-PROBE_LIST.permission_respected`
- [ ] `S-PROBE_LIST.offline_resilient`
- [ ] `S-PROBE_LIST.visual_no_overlap`
- [ ] `S-PROBE_LIST.reconnect_safe`

## S-EXPLAIN_WHY — `explain-why` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Explain Why           |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-EXPLAIN_WHY.normal_state_renders`
- [x] `S-EXPLAIN_WHY.empty_state_defined`
- [x] `S-EXPLAIN_WHY.loading_state_defined`
- [x] `S-EXPLAIN_WHY.error_state_defined`
- [x] `S-EXPLAIN_WHY.primary_action_available`
- [x] `S-EXPLAIN_WHY.keyboard_reachable`
- [x] `S-EXPLAIN_WHY.aria_label_present`
- [ ] `S-EXPLAIN_WHY.permission_respected`
- [ ] `S-EXPLAIN_WHY.offline_resilient`
- [ ] `S-EXPLAIN_WHY.visual_no_overlap`
- [ ] `S-EXPLAIN_WHY.reconnect_safe`

## S-BREAKPOINT — `breakpoint` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Breakpoint            |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-BREAKPOINT.normal_state_renders`
- [ ] `S-BREAKPOINT.empty_state_defined`
- [ ] `S-BREAKPOINT.loading_state_defined`
- [ ] `S-BREAKPOINT.error_state_defined`
- [ ] `S-BREAKPOINT.primary_action_available`
- [ ] `S-BREAKPOINT.keyboard_reachable`
- [ ] `S-BREAKPOINT.aria_label_present`
- [ ] `S-BREAKPOINT.permission_respected`
- [ ] `S-BREAKPOINT.offline_resilient`
- [ ] `S-BREAKPOINT.visual_no_overlap`
- [ ] `S-BREAKPOINT.reconnect_safe`

## S-PERF_HUD — `perf-hud` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Perf Hud              |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-PERF_HUD.normal_state_renders`
- [x] `S-PERF_HUD.empty_state_defined`
- [x] `S-PERF_HUD.loading_state_defined`
- [x] `S-PERF_HUD.error_state_defined`
- [x] `S-PERF_HUD.primary_action_available`
- [x] `S-PERF_HUD.keyboard_reachable`
- [x] `S-PERF_HUD.aria_label_present`
- [ ] `S-PERF_HUD.permission_respected`
- [ ] `S-PERF_HUD.offline_resilient`
- [ ] `S-PERF_HUD.visual_no_overlap`
- [ ] `S-PERF_HUD.reconnect_safe`

## S-TRUTH_TABLE — `truth-table` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Truth Table           |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-TRUTH_TABLE.normal_state_renders`
- [x] `S-TRUTH_TABLE.empty_state_defined`
- [x] `S-TRUTH_TABLE.loading_state_defined`
- [x] `S-TRUTH_TABLE.error_state_defined`
- [x] `S-TRUTH_TABLE.primary_action_available`
- [x] `S-TRUTH_TABLE.keyboard_reachable`
- [x] `S-TRUTH_TABLE.aria_label_present`
- [ ] `S-TRUTH_TABLE.permission_respected`
- [ ] `S-TRUTH_TABLE.offline_resilient`
- [ ] `S-TRUTH_TABLE.visual_no_overlap`
- [ ] `S-TRUTH_TABLE.reconnect_safe`

## S-AGENT_BUILDER — `agent-builder` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Agent Builder         |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-AGENT_BUILDER.normal_state_renders`
- [x] `S-AGENT_BUILDER.empty_state_defined`
- [x] `S-AGENT_BUILDER.loading_state_defined`
- [x] `S-AGENT_BUILDER.error_state_defined`
- [x] `S-AGENT_BUILDER.primary_action_available`
- [x] `S-AGENT_BUILDER.keyboard_reachable`
- [x] `S-AGENT_BUILDER.aria_label_present`
- [ ] `S-AGENT_BUILDER.permission_respected`
- [ ] `S-AGENT_BUILDER.offline_resilient`
- [ ] `S-AGENT_BUILDER.visual_no_overlap`
- [ ] `S-AGENT_BUILDER.reconnect_safe`

## S-AGENT_DEBUGGER — `agent-debugger` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Agent Debugger        |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-AGENT_DEBUGGER.normal_state_renders`
- [x] `S-AGENT_DEBUGGER.empty_state_defined`
- [x] `S-AGENT_DEBUGGER.loading_state_defined`
- [x] `S-AGENT_DEBUGGER.error_state_defined`
- [x] `S-AGENT_DEBUGGER.primary_action_available`
- [x] `S-AGENT_DEBUGGER.keyboard_reachable`
- [x] `S-AGENT_DEBUGGER.aria_label_present`
- [ ] `S-AGENT_DEBUGGER.permission_respected`
- [ ] `S-AGENT_DEBUGGER.offline_resilient`
- [ ] `S-AGENT_DEBUGGER.visual_no_overlap`
- [ ] `S-AGENT_DEBUGGER.reconnect_safe`

## S-AGENT_TEACHER — `agent-teacher` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Agent Teacher         |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-AGENT_TEACHER.normal_state_renders`
- [x] `S-AGENT_TEACHER.empty_state_defined`
- [x] `S-AGENT_TEACHER.loading_state_defined`
- [x] `S-AGENT_TEACHER.error_state_defined`
- [x] `S-AGENT_TEACHER.primary_action_available`
- [x] `S-AGENT_TEACHER.keyboard_reachable`
- [x] `S-AGENT_TEACHER.aria_label_present`
- [ ] `S-AGENT_TEACHER.permission_respected`
- [ ] `S-AGENT_TEACHER.offline_resilient`
- [ ] `S-AGENT_TEACHER.visual_no_overlap`
- [ ] `S-AGENT_TEACHER.reconnect_safe`

## S-AGENT_VERIFIER — `agent-verifier` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Agent Verifier        |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-AGENT_VERIFIER.normal_state_renders`
- [x] `S-AGENT_VERIFIER.empty_state_defined`
- [x] `S-AGENT_VERIFIER.loading_state_defined`
- [x] `S-AGENT_VERIFIER.error_state_defined`
- [x] `S-AGENT_VERIFIER.primary_action_available`
- [x] `S-AGENT_VERIFIER.keyboard_reachable`
- [x] `S-AGENT_VERIFIER.aria_label_present`
- [ ] `S-AGENT_VERIFIER.permission_respected`
- [ ] `S-AGENT_VERIFIER.offline_resilient`
- [ ] `S-AGENT_VERIFIER.visual_no_overlap`
- [ ] `S-AGENT_VERIFIER.reconnect_safe`

## S-AGENT_REVIEWER — `agent-reviewer` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Agent Reviewer        |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-AGENT_REVIEWER.normal_state_renders`
- [x] `S-AGENT_REVIEWER.empty_state_defined`
- [x] `S-AGENT_REVIEWER.loading_state_defined`
- [x] `S-AGENT_REVIEWER.error_state_defined`
- [x] `S-AGENT_REVIEWER.primary_action_available`
- [x] `S-AGENT_REVIEWER.keyboard_reachable`
- [x] `S-AGENT_REVIEWER.aria_label_present`
- [ ] `S-AGENT_REVIEWER.permission_respected`
- [ ] `S-AGENT_REVIEWER.offline_resilient`
- [ ] `S-AGENT_REVIEWER.visual_no_overlap`
- [ ] `S-AGENT_REVIEWER.reconnect_safe`

## S-GHOST_LIST — `ghost-list` · e2e

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Ghost List            |
| Automation | e2e                   |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-GHOST_LIST.normal_state_renders`
- [x] `S-GHOST_LIST.empty_state_defined`
- [x] `S-GHOST_LIST.loading_state_defined`
- [x] `S-GHOST_LIST.error_state_defined`
- [x] `S-GHOST_LIST.primary_action_available`
- [x] `S-GHOST_LIST.keyboard_reachable`
- [x] `S-GHOST_LIST.aria_label_present`
- [ ] `S-GHOST_LIST.permission_respected`
- [ ] `S-GHOST_LIST.offline_resilient`
- [ ] `S-GHOST_LIST.visual_no_overlap`
- [ ] `S-GHOST_LIST.reconnect_safe`

## S-ACCEPT_ALL — `accept-all` · e2e

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Accept All            |
| Automation | e2e                   |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-ACCEPT_ALL.normal_state_renders`
- [x] `S-ACCEPT_ALL.empty_state_defined`
- [x] `S-ACCEPT_ALL.loading_state_defined`
- [x] `S-ACCEPT_ALL.error_state_defined`
- [x] `S-ACCEPT_ALL.primary_action_available`
- [x] `S-ACCEPT_ALL.keyboard_reachable`
- [x] `S-ACCEPT_ALL.aria_label_present`
- [ ] `S-ACCEPT_ALL.permission_respected`
- [ ] `S-ACCEPT_ALL.offline_resilient`
- [ ] `S-ACCEPT_ALL.visual_no_overlap`
- [ ] `S-ACCEPT_ALL.reconnect_safe`

## S-ACCEPT_SELECTED — `accept-selected` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Accept Selected       |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-ACCEPT_SELECTED.normal_state_renders`
- [x] `S-ACCEPT_SELECTED.empty_state_defined`
- [x] `S-ACCEPT_SELECTED.loading_state_defined`
- [x] `S-ACCEPT_SELECTED.error_state_defined`
- [x] `S-ACCEPT_SELECTED.primary_action_available`
- [x] `S-ACCEPT_SELECTED.keyboard_reachable`
- [x] `S-ACCEPT_SELECTED.aria_label_present`
- [ ] `S-ACCEPT_SELECTED.permission_respected`
- [ ] `S-ACCEPT_SELECTED.offline_resilient`
- [ ] `S-ACCEPT_SELECTED.visual_no_overlap`
- [ ] `S-ACCEPT_SELECTED.reconnect_safe`

## S-REJECT_PROPOSAL — `reject-proposal` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Reject Proposal       |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-REJECT_PROPOSAL.normal_state_renders`
- [x] `S-REJECT_PROPOSAL.empty_state_defined`
- [x] `S-REJECT_PROPOSAL.loading_state_defined`
- [x] `S-REJECT_PROPOSAL.error_state_defined`
- [x] `S-REJECT_PROPOSAL.primary_action_available`
- [x] `S-REJECT_PROPOSAL.keyboard_reachable`
- [x] `S-REJECT_PROPOSAL.aria_label_present`
- [ ] `S-REJECT_PROPOSAL.permission_respected`
- [ ] `S-REJECT_PROPOSAL.offline_resilient`
- [ ] `S-REJECT_PROPOSAL.visual_no_overlap`
- [ ] `S-REJECT_PROPOSAL.reconnect_safe`

## S-IMPORT_REPORT — `import-report` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Import Report         |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-IMPORT_REPORT.normal_state_renders`
- [ ] `S-IMPORT_REPORT.empty_state_defined`
- [ ] `S-IMPORT_REPORT.loading_state_defined`
- [ ] `S-IMPORT_REPORT.error_state_defined`
- [ ] `S-IMPORT_REPORT.primary_action_available`
- [ ] `S-IMPORT_REPORT.keyboard_reachable`
- [ ] `S-IMPORT_REPORT.aria_label_present`
- [ ] `S-IMPORT_REPORT.permission_respected`
- [ ] `S-IMPORT_REPORT.offline_resilient`
- [ ] `S-IMPORT_REPORT.visual_no_overlap`
- [ ] `S-IMPORT_REPORT.reconnect_safe`

## S-CLASSIFICATION — `classification` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Classification        |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-CLASSIFICATION.normal_state_renders`
- [x] `S-CLASSIFICATION.empty_state_defined`
- [x] `S-CLASSIFICATION.loading_state_defined`
- [x] `S-CLASSIFICATION.error_state_defined`
- [x] `S-CLASSIFICATION.primary_action_available`
- [x] `S-CLASSIFICATION.keyboard_reachable`
- [x] `S-CLASSIFICATION.aria_label_present`
- [ ] `S-CLASSIFICATION.permission_respected`
- [ ] `S-CLASSIFICATION.offline_resilient`
- [ ] `S-CLASSIFICATION.visual_no_overlap`
- [ ] `S-CLASSIFICATION.reconnect_safe`

## S-TTL_LIBRARY — `ttl-library` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Ttl Library           |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-TTL_LIBRARY.normal_state_renders`
- [x] `S-TTL_LIBRARY.empty_state_defined`
- [x] `S-TTL_LIBRARY.loading_state_defined`
- [x] `S-TTL_LIBRARY.error_state_defined`
- [x] `S-TTL_LIBRARY.primary_action_available`
- [x] `S-TTL_LIBRARY.keyboard_reachable`
- [x] `S-TTL_LIBRARY.aria_label_present`
- [ ] `S-TTL_LIBRARY.permission_respected`
- [ ] `S-TTL_LIBRARY.offline_resilient`
- [ ] `S-TTL_LIBRARY.visual_no_overlap`
- [ ] `S-TTL_LIBRARY.reconnect_safe`

## S-GATE_LIBRARY — `gate-library` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Gate Library          |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-GATE_LIBRARY.normal_state_renders`
- [ ] `S-GATE_LIBRARY.empty_state_defined`
- [ ] `S-GATE_LIBRARY.loading_state_defined`
- [ ] `S-GATE_LIBRARY.error_state_defined`
- [ ] `S-GATE_LIBRARY.primary_action_available`
- [ ] `S-GATE_LIBRARY.keyboard_reachable`
- [ ] `S-GATE_LIBRARY.aria_label_present`
- [ ] `S-GATE_LIBRARY.permission_respected`
- [ ] `S-GATE_LIBRARY.offline_resilient`
- [ ] `S-GATE_LIBRARY.visual_no_overlap`
- [ ] `S-GATE_LIBRARY.reconnect_safe`

## S-MEMORY_LIBRARY — `memory-library` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Memory Library        |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-MEMORY_LIBRARY.normal_state_renders`
- [x] `S-MEMORY_LIBRARY.empty_state_defined`
- [x] `S-MEMORY_LIBRARY.loading_state_defined`
- [x] `S-MEMORY_LIBRARY.error_state_defined`
- [x] `S-MEMORY_LIBRARY.primary_action_available`
- [x] `S-MEMORY_LIBRARY.keyboard_reachable`
- [x] `S-MEMORY_LIBRARY.aria_label_present`
- [ ] `S-MEMORY_LIBRARY.permission_respected`
- [ ] `S-MEMORY_LIBRARY.offline_resilient`
- [ ] `S-MEMORY_LIBRARY.visual_no_overlap`
- [ ] `S-MEMORY_LIBRARY.reconnect_safe`

## S-PLEXER_LIBRARY — `plexer-library` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Plexer Library        |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-PLEXER_LIBRARY.normal_state_renders`
- [x] `S-PLEXER_LIBRARY.empty_state_defined`
- [x] `S-PLEXER_LIBRARY.loading_state_defined`
- [x] `S-PLEXER_LIBRARY.error_state_defined`
- [x] `S-PLEXER_LIBRARY.primary_action_available`
- [x] `S-PLEXER_LIBRARY.keyboard_reachable`
- [x] `S-PLEXER_LIBRARY.aria_label_present`
- [ ] `S-PLEXER_LIBRARY.permission_respected`
- [ ] `S-PLEXER_LIBRARY.offline_resilient`
- [ ] `S-PLEXER_LIBRARY.visual_no_overlap`
- [ ] `S-PLEXER_LIBRARY.reconnect_safe`

## S-IO_LIBRARY — `io-library` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Io Library            |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-IO_LIBRARY.normal_state_renders`
- [ ] `S-IO_LIBRARY.empty_state_defined`
- [ ] `S-IO_LIBRARY.loading_state_defined`
- [ ] `S-IO_LIBRARY.error_state_defined`
- [ ] `S-IO_LIBRARY.primary_action_available`
- [ ] `S-IO_LIBRARY.keyboard_reachable`
- [ ] `S-IO_LIBRARY.aria_label_present`
- [ ] `S-IO_LIBRARY.permission_respected`
- [ ] `S-IO_LIBRARY.offline_resilient`
- [ ] `S-IO_LIBRARY.visual_no_overlap`
- [ ] `S-IO_LIBRARY.reconnect_safe`

## S-SEARCH_FILTER — `search-filter` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Search Filter         |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-SEARCH_FILTER.normal_state_renders`
- [x] `S-SEARCH_FILTER.empty_state_defined`
- [x] `S-SEARCH_FILTER.loading_state_defined`
- [x] `S-SEARCH_FILTER.error_state_defined`
- [x] `S-SEARCH_FILTER.primary_action_available`
- [x] `S-SEARCH_FILTER.keyboard_reachable`
- [x] `S-SEARCH_FILTER.aria_label_present`
- [ ] `S-SEARCH_FILTER.permission_respected`
- [ ] `S-SEARCH_FILTER.offline_resilient`
- [ ] `S-SEARCH_FILTER.visual_no_overlap`
- [ ] `S-SEARCH_FILTER.reconnect_safe`

## S-FAMILY_TABS — `family-tabs` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Family Tabs           |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-FAMILY_TABS.normal_state_renders`
- [x] `S-FAMILY_TABS.empty_state_defined`
- [x] `S-FAMILY_TABS.loading_state_defined`
- [x] `S-FAMILY_TABS.error_state_defined`
- [x] `S-FAMILY_TABS.primary_action_available`
- [x] `S-FAMILY_TABS.keyboard_reachable`
- [x] `S-FAMILY_TABS.aria_label_present`
- [ ] `S-FAMILY_TABS.permission_respected`
- [ ] `S-FAMILY_TABS.offline_resilient`
- [ ] `S-FAMILY_TABS.visual_no_overlap`
- [ ] `S-FAMILY_TABS.reconnect_safe`

## S-SYMBOL_PREVIEW — `symbol-preview` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Symbol Preview        |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-SYMBOL_PREVIEW.normal_state_renders`
- [ ] `S-SYMBOL_PREVIEW.empty_state_defined`
- [ ] `S-SYMBOL_PREVIEW.loading_state_defined`
- [ ] `S-SYMBOL_PREVIEW.error_state_defined`
- [ ] `S-SYMBOL_PREVIEW.primary_action_available`
- [ ] `S-SYMBOL_PREVIEW.keyboard_reachable`
- [ ] `S-SYMBOL_PREVIEW.aria_label_present`
- [ ] `S-SYMBOL_PREVIEW.permission_respected`
- [ ] `S-SYMBOL_PREVIEW.offline_resilient`
- [ ] `S-SYMBOL_PREVIEW.visual_no_overlap`
- [ ] `S-SYMBOL_PREVIEW.reconnect_safe`

## S-EMPTY_CANVAS — `empty-canvas` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Empty Canvas          |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-EMPTY_CANVAS.normal_state_renders`
- [x] `S-EMPTY_CANVAS.empty_state_defined`
- [x] `S-EMPTY_CANVAS.loading_state_defined`
- [x] `S-EMPTY_CANVAS.error_state_defined`
- [x] `S-EMPTY_CANVAS.primary_action_available`
- [x] `S-EMPTY_CANVAS.keyboard_reachable`
- [x] `S-EMPTY_CANVAS.aria_label_present`
- [ ] `S-EMPTY_CANVAS.permission_respected`
- [ ] `S-EMPTY_CANVAS.offline_resilient`
- [ ] `S-EMPTY_CANVAS.visual_no_overlap`
- [ ] `S-EMPTY_CANVAS.reconnect_safe`

## S-LOADING_PROJECT — `loading-project` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Loading Project       |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-LOADING_PROJECT.normal_state_renders`
- [x] `S-LOADING_PROJECT.empty_state_defined`
- [x] `S-LOADING_PROJECT.loading_state_defined`
- [x] `S-LOADING_PROJECT.error_state_defined`
- [x] `S-LOADING_PROJECT.primary_action_available`
- [x] `S-LOADING_PROJECT.keyboard_reachable`
- [x] `S-LOADING_PROJECT.aria_label_present`
- [ ] `S-LOADING_PROJECT.permission_respected`
- [ ] `S-LOADING_PROJECT.offline_resilient`
- [ ] `S-LOADING_PROJECT.visual_no_overlap`
- [ ] `S-LOADING_PROJECT.reconnect_safe`

## S-ERROR_PROJECT — `error-project` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Error Project         |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-ERROR_PROJECT.normal_state_renders`
- [ ] `S-ERROR_PROJECT.empty_state_defined`
- [ ] `S-ERROR_PROJECT.loading_state_defined`
- [ ] `S-ERROR_PROJECT.error_state_defined`
- [ ] `S-ERROR_PROJECT.primary_action_available`
- [ ] `S-ERROR_PROJECT.keyboard_reachable`
- [ ] `S-ERROR_PROJECT.aria_label_present`
- [ ] `S-ERROR_PROJECT.permission_respected`
- [ ] `S-ERROR_PROJECT.offline_resilient`
- [ ] `S-ERROR_PROJECT.visual_no_overlap`
- [ ] `S-ERROR_PROJECT.reconnect_safe`

## S-EMPTY_SELECTION — `empty-selection` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Empty Selection       |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-EMPTY_SELECTION.normal_state_renders`
- [x] `S-EMPTY_SELECTION.empty_state_defined`
- [x] `S-EMPTY_SELECTION.loading_state_defined`
- [x] `S-EMPTY_SELECTION.error_state_defined`
- [x] `S-EMPTY_SELECTION.primary_action_available`
- [x] `S-EMPTY_SELECTION.keyboard_reachable`
- [x] `S-EMPTY_SELECTION.aria_label_present`
- [ ] `S-EMPTY_SELECTION.permission_respected`
- [ ] `S-EMPTY_SELECTION.offline_resilient`
- [ ] `S-EMPTY_SELECTION.visual_no_overlap`
- [ ] `S-EMPTY_SELECTION.reconnect_safe`

## S-WIRE_ONLY_SEL — `wire-only-sel` · unit

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M1-M9                 |
| Purpose    | Wire Only Sel         |
| Automation | unit                  |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [x] `S-WIRE_ONLY_SEL.normal_state_renders`
- [x] `S-WIRE_ONLY_SEL.empty_state_defined`
- [x] `S-WIRE_ONLY_SEL.loading_state_defined`
- [x] `S-WIRE_ONLY_SEL.error_state_defined`
- [x] `S-WIRE_ONLY_SEL.primary_action_available`
- [x] `S-WIRE_ONLY_SEL.keyboard_reachable`
- [x] `S-WIRE_ONLY_SEL.aria_label_present`
- [ ] `S-WIRE_ONLY_SEL.permission_respected`
- [ ] `S-WIRE_ONLY_SEL.offline_resilient`
- [ ] `S-WIRE_ONLY_SEL.visual_no_overlap`
- [ ] `S-WIRE_ONLY_SEL.reconnect_safe`

## S-SURFACE_81 — `surface-81` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M9                    |
| Purpose    | Studio surface 81     |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-SURFACE_81.normal_state_renders`
- [ ] `S-SURFACE_81.empty_state_defined`
- [ ] `S-SURFACE_81.loading_state_defined`
- [ ] `S-SURFACE_81.error_state_defined`
- [ ] `S-SURFACE_81.primary_action_available`
- [ ] `S-SURFACE_81.keyboard_reachable`
- [ ] `S-SURFACE_81.aria_label_present`
- [ ] `S-SURFACE_81.permission_respected`
- [ ] `S-SURFACE_81.offline_resilient`
- [ ] `S-SURFACE_81.visual_no_overlap`
- [ ] `S-SURFACE_81.reconnect_safe`

## S-SURFACE_82 — `surface-82` · deferred

| Field      | Value                 |
| ---------- | --------------------- |
| Milestone  | M9                    |
| Purpose    | Studio surface 82     |
| Automation | deferred              |
| Roles      | viewer, editor, owner |

### Acceptance cases

- [ ] `S-SURFACE_82.normal_state_renders`
- [ ] `S-SURFACE_82.empty_state_defined`
- [ ] `S-SURFACE_82.loading_state_defined`
- [ ] `S-SURFACE_82.error_state_defined`
- [ ] `S-SURFACE_82.primary_action_available`
- [ ] `S-SURFACE_82.keyboard_reachable`
- [ ] `S-SURFACE_82.aria_label_present`
- [ ] `S-SURFACE_82.permission_respected`
- [ ] `S-SURFACE_82.offline_resilient`
- [ ] `S-SURFACE_82.visual_no_overlap`
- [ ] `S-SURFACE_82.reconnect_safe`

## Totals

| Metric               | Count |
| -------------------- | ----: |
| Surfaces             |    82 |
| Cases/surface        |    11 |
| Total contracts      |   902 |
| e2e-tagged surfaces  |    16 |
| unit-tagged surfaces |    47 |
| deferred surfaces    |    19 |
