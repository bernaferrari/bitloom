//! Circuit Studio clean-room simulator core.
//!
//! Four-state logic, drive resolution, event-driven delta cycles.
//! No dependency on Logisim-evolution source.

#![deny(unsafe_code)]

pub mod engine;
pub mod logic;
pub mod netlist;

pub use engine::{demo_and2, demo_not_chain, Engine, SimError, StepResult};
pub use logic::{and2, not1, or2, resolve_drivers, xor2, Logic, xnor2};
pub use netlist::{Gate, GateId, GateKind, Netlist, NodeId};
