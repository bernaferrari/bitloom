use serde::{Deserialize, Serialize};

/// Typed generator operation emitted by Starlark builtins.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "op", rename_all = "snake_case")]
pub enum GenOp {
    Place {
        #[serde(rename = "typeId")]
        type_id: String,
        x: f64,
        y: f64,
        #[serde(skip_serializing_if = "Option::is_none")]
        name: Option<String>,
        #[serde(skip_serializing_if = "Option::is_none")]
        rotation: Option<i32>,
        /// Stable id assigned at emit time so connect() can resolve endpoints.
        #[serde(skip_serializing_if = "Option::is_none")]
        id: Option<String>,
    },
    Connect {
        from: String,
        to: String,
    },
    Comment {
        text: String,
    },
    Wire {
        points: Vec<f64>,
        #[serde(skip_serializing_if = "Option::is_none")]
        bit_width: Option<u32>,
    },
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct GeneratorProgram {
    pub name: String,
    pub ops: Vec<GenOp>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ComponentInstance {
    pub id: String,
    #[serde(rename = "typeId")]
    pub type_id: String,
    pub x: f64,
    pub y: f64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub label: Option<String>,
    #[serde(default)]
    pub rotation: i32,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WireSegment {
    pub id: String,
    pub points: Vec<f64>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CircuitSnapshot {
    pub components: Vec<ComponentInstance>,
    pub wires: Vec<WireSegment>,
}

/// Catalog geometry used when resolving pin anchors for auto-wiring.
fn pin_layout(type_id: &str) -> Option<(f64, f64, Vec<(&'static str, &'static str, f64, f64)>)> {
    // (w, h, pins: id, dir, ox, oy)
    match type_id {
        "C-INPUT" => Some((28.0, 28.0, vec![("y", "out", 28.0, 14.0)])),
        "C-OUTPUT" | "C-LED" => Some((28.0, 28.0, vec![("a", "in", 0.0, 14.0)])),
        "C-NOT" => Some((
            40.0,
            28.0,
            vec![("a", "in", 0.0, 14.0), ("y", "out", 40.0, 14.0)],
        )),
        "C-AND" | "C-OR" | "C-XOR" | "C-XNOR" => Some((
            48.0,
            40.0,
            vec![
                ("a", "in", 0.0, 12.0),
                ("b", "in", 0.0, 28.0),
                ("y", "out", 48.0, 20.0),
            ],
        )),
        "C-CLOCK" => Some((36.0, 36.0, vec![("y", "out", 36.0, 18.0)])),
        "C-REGISTER" => Some((
            56.0,
            40.0,
            vec![
                ("d", "in", 0.0, 12.0),
                ("clk", "in", 0.0, 28.0),
                ("q", "out", 56.0, 20.0),
            ],
        )),
        _ => None,
    }
}

pub fn is_known_type(type_id: &str) -> bool {
    pin_layout(type_id).is_some()
}

#[derive(Clone)]
struct Placed {
    id: String,
    type_id: String,
    x: f64,
    y: f64,
    label: Option<String>,
    rotation: i32,
}

fn resolve_endpoint<'a>(
    token: &str,
    placed: &'a [Placed],
    prefer: &str,
) -> Option<(f64, f64, &'a Placed)> {
    // Accept: name, id, name.pin, id.pin
    let (base, pin_hint) = match token.split_once('.') {
        Some((b, p)) => (b, Some(p)),
        None => (token, None),
    };
    let comp = placed.iter().find(|p| {
        p.id == base
            || p.label.as_deref() == Some(base)
            || p.id.eq_ignore_ascii_case(base)
            || p.label
                .as_ref()
                .map(|l| l.eq_ignore_ascii_case(base))
                .unwrap_or(false)
    })?;
    let layout = pin_layout(&comp.type_id)?;
    let pins = &layout.2;
    let pin = if let Some(h) = pin_hint {
        pins.iter().find(|p| p.0.eq_ignore_ascii_case(h))
    } else {
        pins.iter()
            .find(|p| p.1 == prefer)
            .or_else(|| pins.first())
    }?;
    Some((comp.x + pin.2, comp.y + pin.3, comp))
}

/// Lower generator ops into concrete components + orthogonal wires.
pub fn circuit_from_ops(ops: &[GenOp]) -> CircuitSnapshot {
    let mut placed: Vec<Placed> = Vec::new();
    let mut wires: Vec<WireSegment> = Vec::new();
    let mut wire_i = 0usize;
    let mut auto_i = 0usize;

    for op in ops {
        match op {
            GenOp::Place {
                type_id,
                x,
                y,
                name,
                rotation,
                id,
            } => {
                let id = id.clone().unwrap_or_else(|| {
                    auto_i += 1;
                    format!("g{auto_i}")
                });
                placed.push(Placed {
                    id,
                    type_id: type_id.clone(),
                    x: *x,
                    y: *y,
                    label: name.clone(),
                    rotation: rotation.unwrap_or(0),
                });
            }
            GenOp::Wire { points, .. } => {
                if points.len() >= 4 {
                    wire_i += 1;
                    wires.push(WireSegment {
                        id: format!("w{wire_i}"),
                        points: points.clone(),
                    });
                }
            }
            GenOp::Connect { from, to } => {
                let Some((x0, y0, _)) = resolve_endpoint(from, &placed, "out") else {
                    continue;
                };
                let Some((x1, y1, _)) = resolve_endpoint(to, &placed, "in") else {
                    continue;
                };
                // Manhattan route: horizontal then vertical if needed
                let points = if (y0 - y1).abs() < 0.5 {
                    vec![x0, y0, x1, y1]
                } else if (x0 - x1).abs() < 0.5 {
                    vec![x0, y0, x1, y1]
                } else {
                    let mid_x = (x0 + x1) / 2.0;
                    vec![x0, y0, mid_x, y0, mid_x, y1, x1, y1]
                };
                wire_i += 1;
                wires.push(WireSegment {
                    id: format!("w{wire_i}"),
                    points,
                });
            }
            GenOp::Comment { .. } => {}
        }
    }

    CircuitSnapshot {
        components: placed
            .into_iter()
            .map(|p| ComponentInstance {
                id: p.id,
                type_id: p.type_id,
                x: p.x,
                y: p.y,
                label: p.label,
                rotation: p.rotation,
            })
            .collect(),
        wires,
    }
}
