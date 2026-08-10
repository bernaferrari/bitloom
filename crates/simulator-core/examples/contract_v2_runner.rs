use serde::{Deserialize, Serialize};
use simulator_core::{
    packed_add, packed_and, packed_concat, packed_equal, packed_mux, packed_not, packed_or,
    packed_shift, packed_slice, packed_sub, packed_unsigned_less_than, packed_xor,
    resolve_packed_drivers, PackedBitResolution, PackedLogic, PackedShiftDirection,
};
use std::{collections::BTreeMap, env, fs};

#[derive(Deserialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
struct ContractDocument {
    contract: String,
    profile: String,
    signal_model: String,
    bit_order: String,
    resolution_bit_order: String,
    width_policy: String,
    max_width: usize,
    vectors: Vec<OperatorVector>,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct OperatorVector {
    id: String,
    category: String,
    operation: Operator,
    expected: OperatorResult,
    support: Support,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Support {
    js: String,
    rust: String,
}

#[derive(Deserialize)]
#[serde(tag = "kind", rename_all = "kebab-case")]
enum Operator {
    Not {
        value: PackedLogic,
    },
    And {
        left: PackedLogic,
        right: PackedLogic,
    },
    Or {
        left: PackedLogic,
        right: PackedLogic,
    },
    Xor {
        left: PackedLogic,
        right: PackedLogic,
    },
    Add {
        left: PackedLogic,
        right: PackedLogic,
    },
    Sub {
        left: PackedLogic,
        right: PackedLogic,
    },
    Equal {
        left: PackedLogic,
        right: PackedLogic,
    },
    UnsignedLessThan {
        left: PackedLogic,
        right: PackedLogic,
    },
    #[serde(rename_all = "camelCase")]
    Mux {
        when_zero: PackedLogic,
        when_one: PackedLogic,
        select: PackedLogic,
    },
    Concat {
        values: Vec<PackedLogic>,
    },
    Slice {
        value: PackedLogic,
        msb: usize,
        lsb: usize,
    },
    Shift {
        value: PackedLogic,
        amount: PackedLogic,
        direction: String,
    },
    Resolve {
        drivers: Vec<Driver>,
    },
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
struct Driver {
    driver_id: String,
    value: PackedLogic,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
struct OperatorResult {
    value: PackedLogic,
    #[serde(skip_serializing_if = "Option::is_none")]
    resolution_bits: Option<Vec<PackedBitResolution>>,
}

fn run(operation: Operator) -> OperatorResult {
    let (value, resolution_bits) = match operation {
        Operator::Not { value } => (packed_not(&value), None),
        Operator::And { left, right } => (packed_and(&left, &right).expect("and"), None),
        Operator::Or { left, right } => (packed_or(&left, &right).expect("or"), None),
        Operator::Xor { left, right } => (packed_xor(&left, &right).expect("xor"), None),
        Operator::Add { left, right } => (packed_add(&left, &right).expect("add"), None),
        Operator::Sub { left, right } => (packed_sub(&left, &right).expect("sub"), None),
        Operator::Equal { left, right } => (packed_equal(&left, &right).expect("equal"), None),
        Operator::UnsignedLessThan { left, right } => (
            packed_unsigned_less_than(&left, &right).expect("unsigned less than"),
            None,
        ),
        Operator::Mux {
            when_zero,
            when_one,
            select,
        } => (
            packed_mux(&when_zero, &when_one, &select).expect("mux"),
            None,
        ),
        Operator::Concat { values } => (packed_concat(&values).expect("concat"), None),
        Operator::Slice { value, msb, lsb } => {
            (packed_slice(&value, msb, lsb).expect("slice"), None)
        }
        Operator::Shift {
            value,
            amount,
            direction,
        } => {
            let direction = match direction.as_str() {
                "left" => PackedShiftDirection::Left,
                "right" => PackedShiftDirection::LogicalRight,
                "arithmetic-right" => PackedShiftDirection::ArithmeticRight,
                _ => panic!("unsupported shift direction"),
            };
            (packed_shift(&value, &amount, direction), None)
        }
        Operator::Resolve { drivers } => {
            let result = resolve_packed_drivers(
                &drivers
                    .into_iter()
                    .map(|driver| (driver.driver_id, driver.value))
                    .collect::<Vec<_>>(),
            )
            .expect("resolve");
            (result.value, Some(result.bits))
        }
    };
    OperatorResult {
        value,
        resolution_bits,
    }
}

fn main() {
    let path = env::args().nth(1).expect("contract vector path");
    let document: ContractDocument =
        serde_json::from_str(&fs::read_to_string(path).expect("read vectors"))
            .expect("parse SimulationContractV2 operator vectors");
    assert_eq!(document.contract, "SimulationContractV2");
    assert_eq!(document.profile, "packed-operators-v1");
    assert_eq!(document.signal_model, "packed-four-state");
    assert_eq!(document.bit_order, "msb-first");
    assert_eq!(document.resolution_bit_order, "lsb-first");
    assert_eq!(document.width_policy, "exact");
    assert_eq!(document.max_width, 4096);
    let mut results = BTreeMap::new();
    for vector in document.vectors {
        assert!(!vector.category.is_empty());
        assert_eq!(vector.support.js, "executable");
        assert_eq!(vector.support.rust, "executable");
        let result = run(vector.operation);
        assert_eq!(result, vector.expected, "{} expectation", vector.id);
        assert!(
            results.insert(vector.id, result).is_none(),
            "duplicate vector id"
        );
    }
    println!(
        "{}",
        serde_json::to_string(&results).expect("serialize results")
    );
}
