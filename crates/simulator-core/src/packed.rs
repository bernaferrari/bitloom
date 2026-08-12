use crate::logic::{and2, not1, or2, xor2, Logic};
use serde::{Deserialize, Serialize};
use std::collections::HashSet;
use std::fmt;

pub const PACKED_LOGIC_MAX_WIDTH: usize = 4096;
pub const PACKED_RAM_MAX_ADDRESS_WIDTH: usize = 16;
pub const PACKED_RAM_MAX_MEMORY_BITS: usize = 1_048_576;

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub struct PackedLogic {
    pub width: usize,
    /// Most-significant bit first; the final entry is bit zero.
    #[serde(with = "packed_bits")]
    pub bits: Vec<Logic>,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct PackedLogicWire {
    width: usize,
    #[serde(with = "packed_bits")]
    bits: Vec<Logic>,
}

mod packed_bits {
    use crate::logic::Logic;
    use serde::{Deserialize, Deserializer, Serialize, Serializer};

    pub fn serialize<S>(bits: &[Logic], serializer: S) -> Result<S::Ok, S::Error>
    where
        S: Serializer,
    {
        bits.iter()
            .map(|bit| bit.as_char().to_string())
            .collect::<Vec<_>>()
            .serialize(serializer)
    }

    pub fn deserialize<'de, D>(deserializer: D) -> Result<Vec<Logic>, D::Error>
    where
        D: Deserializer<'de>,
    {
        Vec::<String>::deserialize(deserializer)?
            .into_iter()
            .map(|symbol| {
                let mut characters = symbol.chars();
                let character = characters
                    .next()
                    .filter(|_| characters.next().is_none())
                    .ok_or_else(|| {
                        serde::de::Error::custom("packed logic bit must be one symbol")
                    })?;
                Logic::from_char(character)
                    .ok_or_else(|| serde::de::Error::custom("invalid packed logic bit"))
            })
            .collect()
    }
}

mod packed_bit {
    use crate::logic::Logic;
    use serde::{Deserialize, Deserializer, Serializer};

    pub fn serialize<S>(bit: &Logic, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: Serializer,
    {
        serializer.serialize_char(bit.as_char())
    }

    pub fn deserialize<'de, D>(deserializer: D) -> Result<Logic, D::Error>
    where
        D: Deserializer<'de>,
    {
        let symbol = String::deserialize(deserializer)?;
        let mut characters = symbol.chars();
        let character = characters
            .next()
            .filter(|_| characters.next().is_none())
            .ok_or_else(|| serde::de::Error::custom("packed logic bit must be one symbol"))?;
        Logic::from_char(character)
            .ok_or_else(|| serde::de::Error::custom("invalid packed logic bit"))
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct PackedLogicError(pub &'static str);

impl fmt::Display for PackedLogicError {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str(self.0)
    }
}

impl std::error::Error for PackedLogicError {}

impl TryFrom<PackedLogicWire> for PackedLogic {
    type Error = PackedLogicError;

    fn try_from(value: PackedLogicWire) -> Result<Self, Self::Error> {
        if value.width != value.bits.len() {
            return Err(PackedLogicError("packed logic width must match bits"));
        }
        PackedLogic::new(value.bits)
    }
}

impl<'de> Deserialize<'de> for PackedLogic {
    fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
    where
        D: serde::Deserializer<'de>,
    {
        PackedLogicWire::deserialize(deserializer)?
            .try_into()
            .map_err(serde::de::Error::custom)
    }
}

impl PackedLogic {
    pub fn new(bits: Vec<Logic>) -> Result<Self, PackedLogicError> {
        if bits.is_empty() || bits.len() > PACKED_LOGIC_MAX_WIDTH {
            return Err(PackedLogicError(
                "packed logic width must be between 1 and 4096",
            ));
        }
        Ok(Self {
            width: bits.len(),
            bits,
        })
    }

    pub fn bit(&self, bit_index: usize) -> Result<Logic, PackedLogicError> {
        self.bits
            .get(
                self.width
                    .checked_sub(bit_index + 1)
                    .ok_or(PackedLogicError("bit index outside width"))?,
            )
            .copied()
            .ok_or(PackedLogicError("bit index outside width"))
    }
}

fn map_binary(
    left: &PackedLogic,
    right: &PackedLogic,
    operation: fn(Logic, Logic) -> Logic,
) -> Result<PackedLogic, PackedLogicError> {
    if left.width != right.width {
        return Err(PackedLogicError("packed logic width mismatch"));
    }
    PackedLogic::new(
        left.bits
            .iter()
            .zip(&right.bits)
            .map(|(&a, &b)| operation(a, b))
            .collect(),
    )
}

pub fn packed_not(value: &PackedLogic) -> PackedLogic {
    PackedLogic::new(value.bits.iter().copied().map(not1).collect()).expect("validated width")
}

pub fn packed_and(
    left: &PackedLogic,
    right: &PackedLogic,
) -> Result<PackedLogic, PackedLogicError> {
    map_binary(left, right, and2)
}

pub fn packed_or(left: &PackedLogic, right: &PackedLogic) -> Result<PackedLogic, PackedLogicError> {
    map_binary(left, right, or2)
}

pub fn packed_xor(
    left: &PackedLogic,
    right: &PackedLogic,
) -> Result<PackedLogic, PackedLogicError> {
    map_binary(left, right, xor2)
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum ResolutionClass {
    Undriven,
    Resolved,
    Indeterminate,
    Contention,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PackedBitResolution {
    /// Numeric bit index; `PackedResolution::bits` is ordered LSB first.
    pub bit_index: usize,
    #[serde(with = "packed_bit")]
    pub value: Logic,
    pub classification: ResolutionClass,
    pub contributing_driver_ids: Vec<String>,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct PackedResolution {
    pub value: PackedLogic,
    pub bits: Vec<PackedBitResolution>,
}

pub fn resolve_packed_drivers(
    drivers: &[(String, PackedLogic)],
) -> Result<PackedResolution, PackedLogicError> {
    if drivers
        .iter()
        .map(|(id, _)| id)
        .collect::<HashSet<_>>()
        .len()
        != drivers.len()
    {
        return Err(PackedLogicError("packed driver ids must be unique"));
    }
    let width = drivers
        .first()
        .ok_or(PackedLogicError("at least one packed value is required"))?
        .1
        .width;
    if drivers.iter().any(|(_, value)| value.width != width) {
        return Err(PackedLogicError("packed logic width mismatch"));
    }
    let mut bits = Vec::with_capacity(width);
    for bit_index in 0..width {
        let active: Vec<_> = drivers
            .iter()
            .filter_map(|(driver_id, value)| {
                let bit = value.bit(bit_index).expect("validated bit index");
                (bit != Logic::Z).then_some((driver_id, bit))
            })
            .collect();
        let contributing_driver_ids = active.iter().map(|(id, _)| (*id).clone()).collect();
        let saw_zero = active.iter().any(|(_, bit)| *bit == Logic::Zero);
        let saw_one = active.iter().any(|(_, bit)| *bit == Logic::One);
        let (value, classification) = if active.is_empty() {
            (Logic::Z, ResolutionClass::Undriven)
        } else if saw_zero && saw_one {
            (Logic::X, ResolutionClass::Contention)
        } else if active.iter().any(|(_, bit)| *bit == Logic::X) {
            (Logic::X, ResolutionClass::Indeterminate)
        } else {
            (
                if saw_one { Logic::One } else { Logic::Zero },
                ResolutionClass::Resolved,
            )
        };
        bits.push(PackedBitResolution {
            bit_index,
            value,
            classification,
            contributing_driver_ids,
        });
    }
    let value = PackedLogic::new(bits.iter().rev().map(|bit| bit.value).collect())?;
    Ok(PackedResolution { value, bits })
}

pub fn packed_mux(
    when_zero: &PackedLogic,
    when_one: &PackedLogic,
    select: &PackedLogic,
) -> Result<PackedLogic, PackedLogicError> {
    if when_zero.width != when_one.width {
        return Err(PackedLogicError("packed logic width mismatch"));
    }
    if select.width != 1 {
        return Err(PackedLogicError("mux select width must be one"));
    }
    match select.bits[0] {
        Logic::Zero => {
            PackedLogic::new(when_zero.bits.iter().copied().map(behavioral_bit).collect())
        }
        Logic::One => PackedLogic::new(when_one.bits.iter().copied().map(behavioral_bit).collect()),
        Logic::X | Logic::Z => PackedLogic::new(
            when_zero
                .bits
                .iter()
                .zip(&when_one.bits)
                .map(|(&a, &b)| if a == b && a.is_known() { a } else { Logic::X })
                .collect(),
        ),
    }
}

pub fn packed_concat(values: &[PackedLogic]) -> Result<PackedLogic, PackedLogicError> {
    if values.is_empty() {
        return Err(PackedLogicError("concat requires at least one value"));
    }
    PackedLogic::new(
        values
            .iter()
            .flat_map(|value| value.bits.iter().copied())
            .collect(),
    )
}

pub fn packed_slice(
    value: &PackedLogic,
    msb: usize,
    lsb: usize,
) -> Result<PackedLogic, PackedLogicError> {
    if msb < lsb || msb >= value.width {
        return Err(PackedLogicError("invalid packed slice"));
    }
    PackedLogic::new(value.bits[value.width - 1 - msb..value.width - lsb].to_vec())
}

pub fn packed_split(
    value: &PackedLogic,
    widths_high_to_low: &[usize],
) -> Result<Vec<PackedLogic>, PackedLogicError> {
    if widths_high_to_low.is_empty()
        || widths_high_to_low.contains(&0)
        || widths_high_to_low.iter().sum::<usize>() != value.width
    {
        return Err(PackedLogicError(
            "split widths must be positive and cover the value exactly",
        ));
    }
    let mut offset = 0;
    widths_high_to_low
        .iter()
        .map(|width| {
            let result = PackedLogic::new(value.bits[offset..offset + width].to_vec());
            offset += width;
            result
        })
        .collect()
}

pub fn packed_decoder(input: &PackedLogic) -> Result<PackedLogic, PackedLogicError> {
    if input.width > 12 {
        return Err(PackedLogicError("decoder input width exceeds 12 bits"));
    }
    let output_width = 1usize << input.width;
    if input.bits.iter().any(|bit| !bit.is_known()) {
        return PackedLogic::new(vec![Logic::X; output_width]);
    }
    let selected = input.bits.iter().fold(0usize, |value, bit| {
        value * 2 + usize::from(*bit == Logic::One)
    });
    let mut bits = vec![Logic::Zero; output_width];
    bits[output_width - 1 - selected] = Logic::One;
    PackedLogic::new(bits)
}

fn unknown(width: usize) -> PackedLogic {
    PackedLogic::new(vec![Logic::X; width]).expect("validated width")
}

fn known_bit(bit: Logic) -> Option<bool> {
    match bit {
        Logic::Zero => Some(false),
        Logic::One => Some(true),
        Logic::X | Logic::Z => None,
    }
}

fn behavioral_bit(bit: Logic) -> Logic {
    if bit == Logic::Z {
        Logic::X
    } else {
        bit
    }
}

fn possibilities(bit: Logic) -> &'static [bool] {
    match bit {
        Logic::Zero => &[false],
        Logic::One => &[true],
        Logic::X | Logic::Z => &[false, true],
    }
}

fn consensus(values: &[bool]) -> Logic {
    if values.iter().all(|value| *value == values[0]) {
        if values[0] {
            Logic::One
        } else {
            Logic::Zero
        }
    } else {
        Logic::X
    }
}

fn push_unique(values: &mut Vec<bool>, value: bool) {
    if !values.contains(&value) {
        values.push(value);
    }
}

#[allow(clippy::nonminimal_bool)]
fn packed_arithmetic(
    left: &PackedLogic,
    right: &PackedLogic,
    subtract: bool,
) -> Result<PackedLogic, PackedLogicError> {
    if left.width != right.width {
        return Err(PackedLogicError("packed logic width mismatch"));
    }
    let mut state = vec![false];
    let mut bits = Vec::with_capacity(left.width);
    for (&left_bit, &right_bit) in left.bits.iter().rev().zip(right.bits.iter().rev()) {
        let mut outputs = Vec::new();
        let mut next_state = Vec::new();
        for &a in possibilities(left_bit) {
            for &b in possibilities(right_bit) {
                for &carry_or_borrow in &state {
                    push_unique(&mut outputs, a ^ b ^ carry_or_borrow);
                    push_unique(
                        &mut next_state,
                        if subtract {
                            (!a && (b || carry_or_borrow)) || (b && carry_or_borrow)
                        } else {
                            (a && b) || (a && carry_or_borrow) || (b && carry_or_borrow)
                        },
                    );
                }
            }
        }
        bits.push(consensus(&outputs));
        state = next_state;
    }
    bits.reverse();
    PackedLogic::new(bits)
}

pub fn packed_add(
    left: &PackedLogic,
    right: &PackedLogic,
) -> Result<PackedLogic, PackedLogicError> {
    packed_arithmetic(left, right, false)
}

pub fn packed_sub(
    left: &PackedLogic,
    right: &PackedLogic,
) -> Result<PackedLogic, PackedLogicError> {
    packed_arithmetic(left, right, true)
}

pub fn packed_equal(
    left: &PackedLogic,
    right: &PackedLogic,
) -> Result<PackedLogic, PackedLogicError> {
    if left.width != right.width {
        return Err(PackedLogicError("packed logic width mismatch"));
    }
    let mut unknown_bit = false;
    for (&a, &b) in left.bits.iter().zip(&right.bits) {
        if a.is_known() && b.is_known() && a != b {
            return PackedLogic::new(vec![Logic::Zero]);
        }
        unknown_bit |= !a.is_known() || !b.is_known();
    }
    PackedLogic::new(vec![if unknown_bit { Logic::X } else { Logic::One }])
}

pub fn packed_unsigned_less_than(
    left: &PackedLogic,
    right: &PackedLogic,
) -> Result<PackedLogic, PackedLogicError> {
    if left.width != right.width {
        return Err(PackedLogicError("packed logic width mismatch"));
    }
    let mut relations = vec![0i8];
    for (&left_bit, &right_bit) in left.bits.iter().zip(&right.bits) {
        let mut next = Vec::new();
        for &relation in &relations {
            if relation != 0 {
                if !next.contains(&relation) {
                    next.push(relation);
                }
                continue;
            }
            for &a in possibilities(left_bit) {
                for &b in possibilities(right_bit) {
                    let relation = if a == b {
                        0
                    } else if a {
                        1
                    } else {
                        -1
                    };
                    if !next.contains(&relation) {
                        next.push(relation);
                    }
                }
            }
        }
        relations = next;
    }
    let outcomes: Vec<bool> = relations.iter().map(|relation| *relation < 0).collect();
    PackedLogic::new(vec![consensus(&outcomes)])
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum PackedShiftDirection {
    Left,
    LogicalRight,
    ArithmeticRight,
}

fn shift_count(amount: &PackedLogic, width: usize) -> Option<usize> {
    let mut count = 0usize;
    for &bit in &amount.bits {
        let value = known_bit(bit)?;
        if count >= width {
            return Some(width);
        }
        count = count.saturating_mul(2).saturating_add(usize::from(value));
    }
    Some(count.min(width))
}

pub fn packed_shift(
    value: &PackedLogic,
    amount: &PackedLogic,
    direction: PackedShiftDirection,
) -> PackedLogic {
    let Some(count) = shift_count(amount, value.width) else {
        return unknown(value.width);
    };
    if count >= value.width {
        let fill = if direction == PackedShiftDirection::ArithmeticRight {
            behavioral_bit(value.bits[0])
        } else {
            Logic::Zero
        };
        return PackedLogic::new(vec![fill; value.width]).expect("validated width");
    }
    if count == 0 {
        return PackedLogic::new(value.bits.iter().copied().map(behavioral_bit).collect())
            .expect("validated width");
    }
    let bits = match direction {
        PackedShiftDirection::Left => value.bits[count..]
            .iter()
            .copied()
            .map(behavioral_bit)
            .chain(std::iter::repeat_n(Logic::Zero, count))
            .collect(),
        PackedShiftDirection::LogicalRight | PackedShiftDirection::ArithmeticRight => {
            let fill = if direction == PackedShiftDirection::ArithmeticRight {
                behavioral_bit(value.bits[0])
            } else {
                Logic::Zero
            };
            std::iter::repeat_n(fill, count)
                .chain(
                    value.bits[..value.width - count]
                        .iter()
                        .copied()
                        .map(behavioral_bit),
                )
                .collect()
        }
    };
    PackedLogic::new(bits).expect("validated width")
}

fn merge_values(values: &[PackedLogic]) -> Result<PackedLogic, PackedLogicError> {
    let width = values
        .first()
        .ok_or(PackedLogicError("at least one state outcome is required"))?
        .width;
    if values.iter().any(|value| value.width != width) {
        return Err(PackedLogicError("packed state width mismatch"));
    }
    PackedLogic::new(
        (0..width)
            .map(|index| {
                let first = behavioral_bit(values[0].bits[index]);
                if values
                    .iter()
                    .all(|value| behavioral_bit(value.bits[index]) == first)
                {
                    first
                } else {
                    Logic::X
                }
            })
            .collect(),
    )
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PackedRegisterState {
    pub value: PackedLogic,
    #[serde(with = "packed_bit")]
    pub previous_clock: Logic,
}

pub fn create_packed_register_state(
    width: usize,
    initial: Option<PackedLogic>,
) -> Result<PackedRegisterState, PackedLogicError> {
    let value = initial.unwrap_or(PackedLogic::new(vec![Logic::Zero; width])?);
    if value.width != width {
        return Err(PackedLogicError("register initial width mismatch"));
    }
    Ok(PackedRegisterState {
        value,
        previous_clock: Logic::Zero,
    })
}

fn sampled_register_value(
    data: &PackedLogic,
    synchronous_reset: Logic,
) -> Result<PackedLogic, PackedLogicError> {
    merge_values(
        &possibilities(synchronous_reset)
            .iter()
            .map(|active| {
                if *active {
                    PackedLogic::new(vec![Logic::Zero; data.width]).expect("validated width")
                } else {
                    data.clone()
                }
            })
            .collect::<Vec<_>>(),
    )
}

pub fn step_packed_register(
    state: &PackedRegisterState,
    data: &PackedLogic,
    clock: Logic,
    synchronous_reset: Logic,
) -> Result<PackedRegisterState, PackedLogicError> {
    if data.width != state.value.width {
        return Err(PackedLogicError("register data width mismatch"));
    }
    let mut edge_outcomes = Vec::new();
    for &previous in possibilities(state.previous_clock) {
        for &current in possibilities(clock) {
            push_unique(&mut edge_outcomes, !previous && current);
        }
    }
    let mut outcomes = Vec::new();
    if edge_outcomes.contains(&false) {
        outcomes.push(state.value.clone());
    }
    if edge_outcomes.contains(&true) {
        outcomes.push(sampled_register_value(data, synchronous_reset)?);
    }
    Ok(PackedRegisterState {
        value: merge_values(&outcomes)?,
        previous_clock: behavioral_bit(clock),
    })
}

pub fn step_packed_counter(
    state: &PackedRegisterState,
    clock: Logic,
    synchronous_reset: Logic,
    enable: Logic,
) -> Result<PackedRegisterState, PackedLogicError> {
    let mut one_bits = vec![Logic::Zero; state.value.width];
    *one_bits.last_mut().expect("positive width") = Logic::One;
    let incremented = packed_add(&state.value, &PackedLogic::new(one_bits)?)?;
    let sampled = merge_values(
        &possibilities(enable)
            .iter()
            .map(|active| {
                if *active {
                    incremented.clone()
                } else {
                    state.value.clone()
                }
            })
            .collect::<Vec<_>>(),
    )?;
    step_packed_register(state, &sampled, clock, synchronous_reset)
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PackedRamState {
    pub address_width: usize,
    pub data_width: usize,
    pub cells: Vec<PackedLogic>,
}

pub fn create_packed_ram_state(
    address_width: usize,
    data_width: usize,
    initial: Option<Vec<PackedLogic>>,
) -> Result<PackedRamState, PackedLogicError> {
    if address_width == 0 || address_width > PACKED_RAM_MAX_ADDRESS_WIDTH {
        return Err(PackedLogicError(
            "RAM address width must be between 1 and 16",
        ));
    }
    if data_width == 0 || data_width > PACKED_LOGIC_MAX_WIDTH {
        return Err(PackedLogicError(
            "RAM data width must be between 1 and 4096",
        ));
    }
    let cell_count = 1usize << address_width;
    if cell_count
        .checked_mul(data_width)
        .is_none_or(|bits| bits > PACKED_RAM_MAX_MEMORY_BITS)
    {
        return Err(PackedLogicError("RAM capacity exceeds 1048576 bits"));
    }
    let cells = initial.unwrap_or(
        (0..cell_count)
            .map(|_| PackedLogic::new(vec![Logic::Zero; data_width]).expect("validated width"))
            .collect(),
    );
    if cells.len() != cell_count || cells.iter().any(|cell| cell.width != data_width) {
        return Err(PackedLogicError(
            "RAM initial contents do not match dimensions",
        ));
    }
    let cells = cells
        .into_iter()
        .map(|cell| {
            PackedLogic::new(cell.bits.into_iter().map(behavioral_bit).collect())
                .expect("validated width")
        })
        .collect();
    Ok(PackedRamState {
        address_width,
        data_width,
        cells,
    })
}

fn possible_addresses(address: &PackedLogic) -> Vec<usize> {
    let mut addresses = vec![0];
    for &bit in &address.bits {
        addresses = addresses
            .into_iter()
            .flat_map(|prefix| {
                possibilities(bit)
                    .iter()
                    .map(move |value| prefix * 2 + usize::from(*value))
            })
            .collect();
    }
    addresses
}

pub fn read_packed_ram(
    state: &PackedRamState,
    address: &PackedLogic,
) -> Result<PackedLogic, PackedLogicError> {
    if address.width != state.address_width {
        return Err(PackedLogicError("RAM address width mismatch"));
    }
    merge_values(
        &possible_addresses(address)
            .iter()
            .map(|index| state.cells[*index].clone())
            .collect::<Vec<_>>(),
    )
}

pub fn write_packed_ram(
    state: &PackedRamState,
    address: &PackedLogic,
    write_enable: Logic,
    data: &PackedLogic,
) -> Result<PackedRamState, PackedLogicError> {
    if address.width != state.address_width {
        return Err(PackedLogicError("RAM address width mismatch"));
    }
    if data.width != state.data_width {
        return Err(PackedLogicError("RAM data width mismatch"));
    }
    let addresses = possible_addresses(address);
    let write_outcomes = possibilities(write_enable);
    let normalized_data =
        PackedLogic::new(data.bits.iter().copied().map(behavioral_bit).collect())?;
    let cells = state
        .cells
        .iter()
        .enumerate()
        .map(|(index, cell)| {
            let mut outcomes = Vec::new();
            if write_outcomes.contains(&false) || !addresses.contains(&index) || addresses.len() > 1
            {
                outcomes.push(cell.clone());
            }
            if write_outcomes.contains(&true) && addresses.contains(&index) {
                outcomes.push(normalized_data.clone());
            }
            merge_values(&outcomes)
        })
        .collect::<Result<Vec<_>, _>>()?;
    Ok(PackedRamState {
        address_width: state.address_width,
        data_width: state.data_width,
        cells,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn value(bits: &[Logic]) -> PackedLogic {
        PackedLogic::new(bits.to_vec()).unwrap()
    }

    #[test]
    fn strict_serde_and_lsb_indexing() {
        let parsed: PackedLogic =
            serde_json::from_str(r#"{"width":4,"bits":["1","0","X","Z"]}"#).unwrap();
        assert_eq!(parsed.bit(0).unwrap(), Logic::Z);
        assert_eq!(parsed.bit(3).unwrap(), Logic::One);
        assert_eq!(
            serde_json::to_string(&parsed).unwrap(),
            r#"{"width":4,"bits":["1","0","X","Z"]}"#
        );
        assert!(serde_json::from_str::<PackedLogic>(r#"{"width":2,"bits":["1"]}"#).is_err());
        assert!(serde_json::from_str::<PackedLogic>(r#"{"width":1,"bits":["ONE"]}"#).is_err());
    }

    #[test]
    fn strengthless_resolution_tracks_per_bit_provenance() {
        let result = resolve_packed_drivers(&[
            (
                "a".into(),
                value(&[Logic::Z, Logic::X, Logic::One, Logic::Zero]),
            ),
            (
                "b".into(),
                value(&[Logic::Z, Logic::One, Logic::One, Logic::One]),
            ),
        ])
        .unwrap();
        assert_eq!(
            result.value.bits,
            vec![Logic::Z, Logic::X, Logic::One, Logic::X]
        );
        assert_eq!(
            result
                .bits
                .iter()
                .map(|bit| bit.classification)
                .collect::<Vec<_>>(),
            vec![
                ResolutionClass::Contention,
                ResolutionClass::Resolved,
                ResolutionClass::Indeterminate,
                ResolutionClass::Undriven
            ]
        );
        assert_eq!(
            result
                .bits
                .iter()
                .map(|bit| bit.bit_index)
                .collect::<Vec<_>>(),
            vec![0, 1, 2, 3]
        );
        let json = serde_json::to_value(&result).unwrap();
        assert_eq!(json["bits"][0]["value"], "X");
        assert!(resolve_packed_drivers(&[
            ("same".into(), value(&[Logic::Zero])),
            ("same".into(), value(&[Logic::One])),
        ])
        .is_err());
    }

    #[test]
    fn bitwise_mux_concat_and_slice_match_v2_ordering() {
        let a = value(&[Logic::One, Logic::X, Logic::Z, Logic::Zero]);
        let b = value(&[Logic::One, Logic::Zero, Logic::One, Logic::One]);
        assert_eq!(
            packed_and(&a, &b).unwrap().bits,
            vec![Logic::One, Logic::Zero, Logic::X, Logic::Zero]
        );
        let muxed = packed_mux(
            &value(&[Logic::One, Logic::Zero, Logic::One]),
            &value(&[Logic::One, Logic::One, Logic::One]),
            &value(&[Logic::X]),
        )
        .unwrap();
        assert_eq!(muxed.bits, vec![Logic::One, Logic::X, Logic::One]);
        assert_eq!(
            packed_mux(
                &value(&[Logic::Z]),
                &value(&[Logic::Z]),
                &value(&[Logic::X])
            )
            .unwrap()
            .bits,
            vec![Logic::X]
        );
        let joined = packed_concat(&[
            value(&[Logic::One, Logic::Zero]),
            value(&[Logic::X, Logic::One, Logic::Z]),
        ])
        .unwrap();
        assert_eq!(
            packed_slice(&joined, 3, 1).unwrap().bits,
            vec![Logic::Zero, Logic::X, Logic::One]
        );
        assert_eq!(
            packed_split(&joined, &[2, 3])
                .unwrap()
                .iter()
                .map(|value| value.bits.clone())
                .collect::<Vec<_>>(),
            vec![
                vec![Logic::One, Logic::Zero],
                vec![Logic::X, Logic::One, Logic::Z]
            ]
        );
        assert_eq!(
            packed_decoder(&value(&[Logic::One, Logic::Zero]))
                .unwrap()
                .bits,
            vec![Logic::Zero, Logic::One, Logic::Zero, Logic::Zero]
        );
        assert_eq!(
            packed_decoder(&value(&[Logic::X, Logic::Zero]))
                .unwrap()
                .bits,
            vec![Logic::X; 4]
        );
    }

    #[test]
    fn arithmetic_comparison_and_shifts_are_width_preserving() {
        let three = value(&[Logic::Zero, Logic::Zero, Logic::One, Logic::One]);
        let five = value(&[Logic::Zero, Logic::One, Logic::Zero, Logic::One]);
        assert_eq!(
            packed_add(&three, &five).unwrap().bits,
            value(&[Logic::One, Logic::Zero, Logic::Zero, Logic::Zero]).bits
        );
        assert_eq!(
            packed_sub(&three, &five).unwrap().bits,
            value(&[Logic::One, Logic::One, Logic::One, Logic::Zero]).bits
        );
        assert_eq!(
            packed_unsigned_less_than(&three, &five).unwrap().bits,
            vec![Logic::One]
        );
        assert_eq!(packed_equal(&three, &three).unwrap().bits, vec![Logic::One]);
        assert_eq!(
            packed_shift(&five, &value(&[Logic::One]), PackedShiftDirection::Left).bits,
            value(&[Logic::One, Logic::Zero, Logic::One, Logic::Zero]).bits
        );
        assert_eq!(
            packed_shift(
                &value(&[Logic::One, Logic::Zero, Logic::One, Logic::Zero]),
                &value(&[Logic::One]),
                PackedShiftDirection::ArithmeticRight
            )
            .bits,
            value(&[Logic::One, Logic::One, Logic::Zero, Logic::One]).bits
        );
    }

    #[test]
    fn z_and_x_are_unknown_outside_resolution() {
        let uncertain = value(&[Logic::Zero, Logic::Z, Logic::One, Logic::X]);
        assert_eq!(
            packed_add(&uncertain, &uncertain).unwrap().bits,
            vec![Logic::X; 4]
        );
        assert_eq!(
            packed_add(
                &value(&[Logic::Zero, Logic::Zero, Logic::Z, Logic::Zero]),
                &value(&[Logic::Zero, Logic::Zero, Logic::Zero, Logic::Zero])
            )
            .unwrap()
            .bits,
            vec![Logic::Zero, Logic::Zero, Logic::X, Logic::Zero]
        );
        assert_eq!(
            packed_unsigned_less_than(
                &value(&[Logic::Zero, Logic::X]),
                &value(&[Logic::One, Logic::X])
            )
            .unwrap()
            .bits,
            vec![Logic::One]
        );
        assert_eq!(
            packed_shift(&uncertain, &value(&[Logic::X]), PackedShiftDirection::Left).bits,
            vec![Logic::X; 4]
        );
        assert_eq!(
            packed_shift(
                &value(&[Logic::Z, Logic::One]),
                &value(&[Logic::Zero]),
                PackedShiftDirection::Left
            )
            .bits,
            vec![Logic::X, Logic::One]
        );
    }

    #[test]
    fn packed_register_merges_uncertain_edge_and_reset_outcomes() {
        let initial = value(&[Logic::One, Logic::Zero, Logic::One]);
        let state = create_packed_register_state(3, Some(initial)).unwrap();
        let state = step_packed_register(
            &state,
            &value(&[Logic::One, Logic::One, Logic::Zero]),
            Logic::X,
            Logic::Zero,
        )
        .unwrap();
        assert_eq!(state.value.bits, vec![Logic::One, Logic::X, Logic::X]);
        let state = PackedRegisterState {
            previous_clock: Logic::Zero,
            ..state
        };
        let state = step_packed_register(
            &state,
            &value(&[Logic::Zero, Logic::One, Logic::Z]),
            Logic::One,
            Logic::X,
        )
        .unwrap();
        assert_eq!(state.value.bits, vec![Logic::Zero, Logic::X, Logic::X]);
    }

    #[test]
    fn packed_counter_increments_holds_resets_and_merges_unknown_enable() {
        let state =
            create_packed_register_state(3, Some(value(&[Logic::Zero, Logic::One, Logic::One])))
                .unwrap();
        let state = step_packed_counter(&state, Logic::One, Logic::Zero, Logic::One).unwrap();
        assert_eq!(state.value.bits, vec![Logic::One, Logic::Zero, Logic::Zero]);
        let state = step_packed_counter(&state, Logic::Zero, Logic::Zero, Logic::One).unwrap();
        let state = step_packed_counter(&state, Logic::One, Logic::Zero, Logic::X).unwrap();
        assert_eq!(state.value.bits, vec![Logic::One, Logic::Zero, Logic::X]);
        let state = step_packed_counter(&state, Logic::Zero, Logic::Zero, Logic::One).unwrap();
        let state = step_packed_counter(&state, Logic::One, Logic::One, Logic::One).unwrap();
        assert_eq!(
            state.value.bits,
            vec![Logic::Zero, Logic::Zero, Logic::Zero]
        );
    }

    #[test]
    fn packed_ram_reads_consensus_and_taints_only_possible_writes() {
        let state = create_packed_ram_state(
            2,
            3,
            Some(vec![
                value(&[Logic::One, Logic::Zero, Logic::One]),
                value(&[Logic::One, Logic::Zero, Logic::Zero]),
                value(&[Logic::Zero, Logic::One, Logic::Zero]),
                value(&[Logic::Zero, Logic::One, Logic::One]),
            ]),
        )
        .unwrap();
        assert_eq!(
            read_packed_ram(&state, &value(&[Logic::Zero, Logic::X]))
                .unwrap()
                .bits,
            vec![Logic::One, Logic::Zero, Logic::X]
        );
        let written = write_packed_ram(
            &state,
            &value(&[Logic::Zero, Logic::X]),
            Logic::One,
            &value(&[Logic::One, Logic::One, Logic::One]),
        )
        .unwrap();
        assert_eq!(
            written.cells[0].bits,
            vec![Logic::One, Logic::X, Logic::One]
        );
        assert_eq!(written.cells[1].bits, vec![Logic::One, Logic::X, Logic::X]);
        assert_eq!(written.cells[2], state.cells[2]);
    }

    #[test]
    fn packed_ram_rejects_capacity_before_allocation() {
        assert!(create_packed_ram_state(16, 4096, None).is_err());
    }
}
