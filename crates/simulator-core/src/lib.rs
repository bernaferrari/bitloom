//! Circuit Studio clean-room simulator core.
//!
//! Four-state logic, drive resolution, event-driven delta cycles.
//! No dependency on Logisim-evolution source.

#![deny(unsafe_code)]

pub mod engine;
pub mod logic;
pub mod netlist;
pub mod packed;
pub mod packed_engine_v2;
pub mod packed_netlist_v2;
pub mod packed_timed_engine_v2;

pub use engine::{
    demo_and2, demo_not_chain, DriverEntry, Engine, NodeExplanation, NodeInputValue, SimError,
    StepResult,
};
pub use logic::{and2, not1, or2, resolve_drivers, xnor2, xor2, Logic};
pub use netlist::{Gate, GateId, GateKind, Netlist, NodeId};
pub use packed::{
    create_packed_ram_state, create_packed_register_state, packed_add, packed_and, packed_concat,
    packed_decoder, packed_equal, packed_mux, packed_not, packed_or, packed_shift, packed_slice,
    packed_split, packed_sub, packed_unsigned_less_than, packed_xor, read_packed_ram,
    resolve_packed_drivers, step_packed_counter, step_packed_register, write_packed_ram,
    PackedBitResolution, PackedLogic, PackedLogicError, PackedRamState, PackedRegisterState,
    PackedResolution, PackedShiftDirection, ResolutionClass, PACKED_LOGIC_MAX_WIDTH,
    PACKED_RAM_MAX_ADDRESS_WIDTH, PACKED_RAM_MAX_MEMORY_BITS,
};
pub use packed_engine_v2::{PackedEngineV2, PackedStepResultV2};
pub use packed_netlist_v2::{
    elaborate_packed_netlist_v2, validate_packed_netlist_v2, FlatPackedNetlistV2,
    HierarchicalPackedNetlistV2, PackedGateSpecV2, PackedGateV2, PackedModuleV2, PackedNodeV2,
};
pub use packed_timed_engine_v2::{
    PackedTimedEngineV2, PackedTimedStepResultV2, PackedTimedTransitionV2,
};
