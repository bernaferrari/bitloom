//! Circuit Studio clean-room simulator core.
//!
//! Four-state logic, drive resolution, event-driven delta cycles.
//! No dependency on Logisim-evolution source.

#![deny(unsafe_code)]

pub mod engine;
pub mod logic;
pub mod netlist;
pub mod packed;

pub use engine::{demo_and2, demo_not_chain, Engine, SimError, StepResult};
pub use logic::{and2, not1, or2, resolve_drivers, xnor2, xor2, Logic};
pub use netlist::{Gate, GateId, GateKind, Netlist, NodeId};
pub use packed::{
    packed_and, packed_concat, packed_mux, packed_not, packed_or, packed_slice, packed_xor,
    resolve_packed_drivers, PackedBitResolution, PackedLogic, PackedLogicError, PackedResolution,
    ResolutionClass, PACKED_LOGIC_MAX_WIDTH,
};
