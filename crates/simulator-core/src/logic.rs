//! Four-state logic values: 0, 1, X, Z.

use serde::{Deserialize, Serialize};
use std::fmt;

/// IEEE-style four-state logic bit.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize, Default)]
#[serde(rename_all = "UPPERCASE")]
pub enum Logic {
    #[default]
    X,
    Zero,
    One,
    Z,
}

impl Logic {
    pub fn from_char(c: char) -> Option<Self> {
        match c {
            '0' => Some(Logic::Zero),
            '1' => Some(Logic::One),
            'x' | 'X' => Some(Logic::X),
            'z' | 'Z' => Some(Logic::Z),
            _ => None,
        }
    }

    pub fn as_char(self) -> char {
        match self {
            Logic::Zero => '0',
            Logic::One => '1',
            Logic::X => 'X',
            Logic::Z => 'Z',
        }
    }

    /// Boolean-ish: only 0 and 1 are decisive.
    pub fn is_known(self) -> bool {
        matches!(self, Logic::Zero | Logic::One)
    }
}

impl fmt::Display for Logic {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.as_char())
    }
}

/// Bitwise AND with X/Z propagation.
pub fn and2(a: Logic, b: Logic) -> Logic {
    use Logic::*;
    match (a, b) {
        (Zero, _) | (_, Zero) => Zero,
        (One, One) => One,
        (Z, _) | (_, Z) | (X, _) | (_, X) => X,
    }
}

pub fn or2(a: Logic, b: Logic) -> Logic {
    use Logic::*;
    match (a, b) {
        (One, _) | (_, One) => One,
        (Zero, Zero) => Zero,
        (Z, _) | (_, Z) | (X, _) | (_, X) => X,
    }
}

pub fn not1(a: Logic) -> Logic {
    use Logic::*;
    match a {
        Zero => One,
        One => Zero,
        X | Z => X,
    }
}

pub fn xor2(a: Logic, b: Logic) -> Logic {
    use Logic::*;
    match (a, b) {
        (Zero, Zero) | (One, One) => Zero,
        (Zero, One) | (One, Zero) => One,
        _ => X,
    }
}

/// XNOR / equality: not(xor).
pub fn xnor2(a: Logic, b: Logic) -> Logic {
    not1(xor2(a, b))
}


/// Wire resolution: multiple drivers onto one net.
/// Strong 0/1 win over Z; conflicting 0+1 → X; any X → X if not pure Z.
pub fn resolve_drivers(drivers: &[Logic]) -> Logic {
    if drivers.is_empty() {
        return Logic::Z;
    }
    let mut saw0 = false;
    let mut saw1 = false;
    let mut saw_x = false;
    let mut saw_driven = false;
    for &d in drivers {
        match d {
            Logic::Z => {}
            Logic::Zero => {
                saw0 = true;
                saw_driven = true;
            }
            Logic::One => {
                saw1 = true;
                saw_driven = true;
            }
            Logic::X => {
                saw_x = true;
                saw_driven = true;
            }
        }
    }
    if !saw_driven {
        return Logic::Z;
    }
    if saw0 && saw1 {
        return Logic::X;
    }
    if saw1 {
        Logic::One
    } else if saw0 {
        Logic::Zero
    } else if saw_x {
        Logic::X
    } else {
        Logic::Z
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn xnor_truth() {
        use super::*;
        assert_eq!(xnor2(Logic::Zero, Logic::Zero), Logic::One);
        assert_eq!(xnor2(Logic::One, Logic::One), Logic::One);
        assert_eq!(xnor2(Logic::Zero, Logic::One), Logic::Zero);
        assert_eq!(xnor2(Logic::One, Logic::Zero), Logic::Zero);
    }

    #[test]
    fn and_truth() {
        assert_eq!(and2(Logic::One, Logic::One), Logic::One);
        assert_eq!(and2(Logic::One, Logic::Zero), Logic::Zero);
        assert_eq!(and2(Logic::X, Logic::Zero), Logic::Zero);
        assert_eq!(and2(Logic::X, Logic::One), Logic::X);
    }

    #[test]
    fn resolve_contention() {
        assert_eq!(resolve_drivers(&[Logic::One, Logic::Zero]), Logic::X);
        assert_eq!(resolve_drivers(&[Logic::One, Logic::Z]), Logic::One);
        assert_eq!(resolve_drivers(&[Logic::Z, Logic::Z]), Logic::Z);
        assert_eq!(resolve_drivers(&[]), Logic::Z);
        assert_eq!(resolve_drivers(&[Logic::X, Logic::One]), Logic::One);
        assert_eq!(resolve_drivers(&[Logic::X, Logic::Zero]), Logic::Zero);
    }
}
