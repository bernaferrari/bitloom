use serde::{Deserialize, Serialize};
use simulator_core::{
    packed_add, packed_and, packed_concat, packed_decoder, packed_equal, packed_mux, packed_not,
    packed_or, packed_shift, packed_slice, packed_split, packed_sub, packed_unsigned_less_than,
    packed_xor, resolve_packed_drivers, PackedBitResolution, PackedLogic, PackedShiftDirection,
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
    Decoder {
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
    #[serde(rename_all = "camelCase")]
    Split {
        value: PackedLogic,
        widths_high_to_low: Vec<usize>,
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
    #[serde(skip_serializing_if = "Option::is_none")]
    value: Option<PackedLogic>,
    #[serde(skip_serializing_if = "Option::is_none")]
    values: Option<Vec<PackedLogic>>,
    #[serde(skip_serializing_if = "Option::is_none")]
    resolution_bits: Option<Vec<PackedBitResolution>>,
}

fn run(operation: Operator) -> OperatorResult {
    let value = |value| OperatorResult {
        value: Some(value),
        values: None,
        resolution_bits: None,
    };
    match operation {
        Operator::Not { value: input } => value(packed_not(&input)),
        Operator::Decoder { value: input } => value(packed_decoder(&input).expect("decoder")),
        Operator::And { left, right } => value(packed_and(&left, &right).expect("and")),
        Operator::Or { left, right } => value(packed_or(&left, &right).expect("or")),
        Operator::Xor { left, right } => value(packed_xor(&left, &right).expect("xor")),
        Operator::Add { left, right } => value(packed_add(&left, &right).expect("add")),
        Operator::Sub { left, right } => value(packed_sub(&left, &right).expect("sub")),
        Operator::Equal { left, right } => value(packed_equal(&left, &right).expect("equal")),
        Operator::UnsignedLessThan { left, right } => {
            value(packed_unsigned_less_than(&left, &right).expect("unsigned less than"))
        }
        Operator::Mux {
            when_zero,
            when_one,
            select,
        } => value(packed_mux(&when_zero, &when_one, &select).expect("mux")),
        Operator::Concat { values } => value(packed_concat(&values).expect("concat")),
        Operator::Slice { value, msb, lsb } => OperatorResult {
            value: Some(packed_slice(&value, msb, lsb).expect("slice")),
            values: None,
            resolution_bits: None,
        },
        Operator::Split {
            value,
            widths_high_to_low,
        } => OperatorResult {
            value: None,
            values: Some(packed_split(&value, &widths_high_to_low).expect("split")),
            resolution_bits: None,
        },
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
            OperatorResult {
                value: Some(packed_shift(&value, &amount, direction)),
                values: None,
                resolution_bits: None,
            }
        }
        Operator::Resolve { drivers } => {
            let result = resolve_packed_drivers(
                &drivers
                    .into_iter()
                    .map(|driver| (driver.driver_id, driver.value))
                    .collect::<Vec<_>>(),
            )
            .expect("resolve");
            OperatorResult {
                value: Some(result.value),
                values: None,
                resolution_bits: Some(result.bits),
            }
        }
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
