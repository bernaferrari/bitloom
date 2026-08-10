use crate::packed::{
    PackedLogic, PACKED_LOGIC_MAX_WIDTH, PACKED_RAM_MAX_ADDRESS_WIDTH, PACKED_RAM_MAX_MEMORY_BITS,
};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

const JSON_SAFE_INTEGER_MAX: u64 = 9_007_199_254_740_991;

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PackedNodeV2 {
    pub id: String,
    pub width: usize,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum PackedPortDirectionV2 {
    Input,
    Output,
    Inout,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PackedPortV2 {
    pub node: String,
    pub direction: PackedPortDirectionV2,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum PackedBinaryOpV2 {
    And,
    Or,
    Xor,
    Add,
    Sub,
    Equal,
    UnsignedLessThan,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum PackedUnaryOpV2 {
    Not,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum PackedShiftDirectionV2 {
    Left,
    Right,
    ArithmeticRight,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(
    deny_unknown_fields,
    tag = "kind",
    rename_all = "kebab-case",
    rename_all_fields = "camelCase"
)]
pub enum PackedGateV2 {
    Input {
        id: String,
        output: String,
        value: PackedLogic,
    },
    Unary {
        id: String,
        op: PackedUnaryOpV2,
        input: String,
        output: String,
        #[serde(skip_serializing_if = "Option::is_none")]
        delay_ps: Option<u64>,
    },
    Binary {
        id: String,
        op: PackedBinaryOpV2,
        left: String,
        right: String,
        output: String,
        #[serde(skip_serializing_if = "Option::is_none")]
        delay_ps: Option<u64>,
    },
    Mux {
        id: String,
        when_zero: String,
        when_one: String,
        select: String,
        output: String,
        #[serde(skip_serializing_if = "Option::is_none")]
        delay_ps: Option<u64>,
    },
    Decoder {
        id: String,
        input: String,
        output: String,
        #[serde(skip_serializing_if = "Option::is_none")]
        delay_ps: Option<u64>,
    },
    Concat {
        id: String,
        inputs: Vec<String>,
        output: String,
        #[serde(skip_serializing_if = "Option::is_none")]
        delay_ps: Option<u64>,
    },
    Slice {
        id: String,
        input: String,
        output: String,
        msb: usize,
        lsb: usize,
        #[serde(skip_serializing_if = "Option::is_none")]
        delay_ps: Option<u64>,
    },
    Split {
        id: String,
        input: String,
        outputs: Vec<String>,
        #[serde(skip_serializing_if = "Option::is_none")]
        delay_ps: Option<u64>,
    },
    Shift {
        id: String,
        value: String,
        amount: String,
        output: String,
        direction: PackedShiftDirectionV2,
        #[serde(skip_serializing_if = "Option::is_none")]
        delay_ps: Option<u64>,
    },
    Resolve {
        id: String,
        inputs: Vec<String>,
        output: String,
        #[serde(skip_serializing_if = "Option::is_none")]
        delay_ps: Option<u64>,
    },
    Register {
        id: String,
        data: String,
        clock: String,
        reset: String,
        output: String,
        #[serde(skip_serializing_if = "Option::is_none")]
        initial: Option<PackedLogic>,
    },
    Counter {
        id: String,
        clock: String,
        reset: String,
        enable: String,
        output: String,
        #[serde(skip_serializing_if = "Option::is_none")]
        initial: Option<PackedLogic>,
    },
    Ram {
        id: String,
        address: String,
        write_data: String,
        write_enable: String,
        clock: String,
        read_data: String,
        address_width: usize,
        data_width: usize,
        #[serde(skip_serializing_if = "Option::is_none")]
        initial: Option<Vec<PackedLogic>>,
    },
}

impl PackedGateV2 {
    pub(crate) fn id(&self) -> &str {
        match self {
            Self::Input { id, .. }
            | Self::Unary { id, .. }
            | Self::Binary { id, .. }
            | Self::Mux { id, .. }
            | Self::Decoder { id, .. }
            | Self::Concat { id, .. }
            | Self::Slice { id, .. }
            | Self::Split { id, .. }
            | Self::Shift { id, .. }
            | Self::Resolve { id, .. }
            | Self::Register { id, .. }
            | Self::Counter { id, .. }
            | Self::Ram { id, .. } => id,
        }
    }

    fn nodes(&self) -> Vec<&str> {
        match self {
            Self::Input { output, .. } => vec![output],
            Self::Unary { input, output, .. }
            | Self::Decoder { input, output, .. }
            | Self::Slice { input, output, .. } => vec![input, output],
            Self::Binary {
                left,
                right,
                output,
                ..
            } => vec![left, right, output],
            Self::Mux {
                when_zero,
                when_one,
                select,
                output,
                ..
            } => vec![when_zero, when_one, select, output],
            Self::Concat { inputs, output, .. } | Self::Resolve { inputs, output, .. } => inputs
                .iter()
                .map(String::as_str)
                .chain([output.as_str()])
                .collect(),
            Self::Split { input, outputs, .. } => std::iter::once(input.as_str())
                .chain(outputs.iter().map(String::as_str))
                .collect(),
            Self::Shift {
                value,
                amount,
                output,
                ..
            } => vec![value, amount, output],
            Self::Register {
                data,
                clock,
                reset,
                output,
                ..
            } => vec![data, clock, reset, output],
            Self::Counter {
                clock,
                reset,
                enable,
                output,
                ..
            } => vec![clock, reset, enable, output],
            Self::Ram {
                address,
                write_data,
                write_enable,
                clock,
                read_data,
                ..
            } => vec![address, write_data, write_enable, clock, read_data],
        }
    }

    fn delay_ps(&self) -> Option<u64> {
        match self {
            Self::Unary { delay_ps, .. }
            | Self::Binary { delay_ps, .. }
            | Self::Mux { delay_ps, .. }
            | Self::Decoder { delay_ps, .. }
            | Self::Concat { delay_ps, .. }
            | Self::Slice { delay_ps, .. }
            | Self::Split { delay_ps, .. }
            | Self::Shift { delay_ps, .. }
            | Self::Resolve { delay_ps, .. } => *delay_ps,
            Self::Input { .. }
            | Self::Register { .. }
            | Self::Counter { .. }
            | Self::Ram { .. } => None,
        }
    }
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PackedInstanceV2 {
    pub id: String,
    pub module: String,
    pub connections: BTreeMap<String, String>,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PackedModuleV2 {
    pub nodes: Vec<PackedNodeV2>,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub ports: BTreeMap<String, PackedPortV2>,
    pub gates: Vec<PackedGateV2>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub instances: Vec<PackedInstanceV2>,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct HierarchicalPackedNetlistV2 {
    pub version: String,
    pub top: String,
    pub modules: BTreeMap<String, PackedModuleV2>,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
pub struct PackedSourceRefV2 {
    pub module: String,
    pub instance_path: String,
    pub local_id: String,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PackedSourceMapV2 {
    pub gates: BTreeMap<String, PackedSourceRefV2>,
    pub nodes: BTreeMap<String, Vec<PackedSourceRefV2>>,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct FlatPackedNetlistV2 {
    pub version: String,
    pub nodes: Vec<PackedNodeV2>,
    pub gates: Vec<PackedGateV2>,
    #[serde(rename = "sourceMap")]
    pub source_map: PackedSourceMapV2,
}

fn canonical_id(value: &str) -> bool {
    let mut bytes = value.bytes();
    matches!(bytes.next(), Some(b'a'..=b'z' | b'A'..=b'Z' | b'_'))
        && bytes.all(|byte| byte.is_ascii_alphanumeric() || byte == b'_' || byte == b'-')
}

fn validate_id(value: &str, label: &str) -> Result<(), String> {
    if canonical_id(value) {
        Ok(())
    } else {
        Err(format!("{label} must be a canonical local id"))
    }
}

fn require_width(
    widths: &BTreeMap<String, usize>,
    node: &str,
    expected: usize,
    label: &str,
) -> Result<(), String> {
    let actual = widths
        .get(node)
        .ok_or_else(|| format!("undeclared packed gate node: {label}.{node}"))?;
    if *actual == expected {
        Ok(())
    } else {
        Err(format!(
            "{label} width mismatch: expected {expected}, received {actual}"
        ))
    }
}

fn width(widths: &BTreeMap<String, usize>, node: &str, label: &str) -> Result<usize, String> {
    widths
        .get(node)
        .copied()
        .ok_or_else(|| format!("undeclared packed gate node: {label}.{node}"))
}

fn validate_gate(
    gate: &PackedGateV2,
    widths: &BTreeMap<String, usize>,
    label: &str,
) -> Result<(), String> {
    validate_id(gate.id(), &format!("{label}.id"))?;
    if gate
        .delay_ps()
        .is_some_and(|delay| delay > JSON_SAFE_INTEGER_MAX)
    {
        return Err(format!(
            "{label}.delayPs exceeds the JSON safe integer range"
        ));
    }
    for node in gate.nodes() {
        validate_id(node, &format!("{label}.node"))?;
        width(widths, node, label)?;
    }
    match gate {
        PackedGateV2::Input { output, value, .. } => {
            require_width(widths, output, value.width, label)
        }
        PackedGateV2::Unary { input, output, .. } => {
            require_width(widths, output, width(widths, input, label)?, label)
        }
        PackedGateV2::Binary {
            op,
            left,
            right,
            output,
            ..
        } => {
            let input_width = width(widths, left, label)?;
            require_width(widths, right, input_width, label)?;
            let output_width = if matches!(
                op,
                PackedBinaryOpV2::Equal | PackedBinaryOpV2::UnsignedLessThan
            ) {
                1
            } else {
                input_width
            };
            require_width(widths, output, output_width, label)
        }
        PackedGateV2::Mux {
            when_zero,
            when_one,
            select,
            output,
            ..
        } => {
            let data_width = width(widths, when_zero, label)?;
            require_width(widths, when_one, data_width, label)?;
            require_width(widths, select, 1, label)?;
            require_width(widths, output, data_width, label)
        }
        PackedGateV2::Decoder { input, output, .. } => {
            let input_width = width(widths, input, label)?;
            if input_width > 12 {
                return Err(format!("{label}.input width exceeds 12"));
            }
            require_width(widths, output, 1usize << input_width, label)
        }
        PackedGateV2::Concat { inputs, output, .. } => {
            if inputs.is_empty() {
                return Err(format!("{label}.inputs must not be empty"));
            }
            let result_width = inputs.iter().try_fold(0usize, |sum, node| {
                width(widths, node, label).map(|value| sum + value)
            })?;
            require_width(widths, output, result_width, label)
        }
        PackedGateV2::Slice {
            input,
            output,
            msb,
            lsb,
            ..
        } => {
            if msb < lsb || *msb >= width(widths, input, label)? {
                return Err(format!("{label} has invalid slice bounds"));
            }
            require_width(widths, output, msb - lsb + 1, label)
        }
        PackedGateV2::Split { input, outputs, .. } => {
            if outputs.is_empty() || outputs.iter().collect::<BTreeSet<_>>().len() != outputs.len()
            {
                return Err(format!("{label}.outputs must be non-empty and unique"));
            }
            let result_width = outputs.iter().try_fold(0usize, |sum, node| {
                width(widths, node, label).map(|value| sum + value)
            })?;
            if result_width != width(widths, input, label)? {
                return Err(format!("{label}.outputs width must equal input width"));
            }
            Ok(())
        }
        PackedGateV2::Shift { value, output, .. } => {
            require_width(widths, output, width(widths, value, label)?, label)
        }
        PackedGateV2::Resolve { inputs, output, .. } => {
            if inputs.is_empty() {
                return Err(format!("{label}.inputs must not be empty"));
            }
            let output_width = width(widths, output, label)?;
            for input in inputs {
                require_width(widths, input, output_width, label)?;
            }
            Ok(())
        }
        PackedGateV2::Register {
            data,
            clock,
            reset,
            output,
            initial,
            ..
        } => {
            require_width(widths, output, width(widths, data, label)?, label)?;
            require_width(widths, clock, 1, label)?;
            require_width(widths, reset, 1, label)?;
            if let Some(initial) = initial {
                require_width(widths, output, initial.width, label)?;
            }
            Ok(())
        }
        PackedGateV2::Counter {
            clock,
            reset,
            enable,
            output,
            initial,
            ..
        } => {
            require_width(widths, clock, 1, label)?;
            require_width(widths, reset, 1, label)?;
            require_width(widths, enable, 1, label)?;
            if let Some(initial) = initial {
                require_width(widths, output, initial.width, label)?;
            }
            Ok(())
        }
        PackedGateV2::Ram {
            address,
            write_data,
            write_enable,
            clock,
            read_data,
            address_width,
            data_width,
            initial,
            ..
        } => {
            if *address_width == 0
                || *address_width > PACKED_RAM_MAX_ADDRESS_WIDTH
                || *data_width == 0
                || *data_width > PACKED_LOGIC_MAX_WIDTH
            {
                return Err(format!("{label} has invalid RAM dimensions"));
            }
            let cells = 1usize << address_width;
            if cells.saturating_mul(*data_width) > PACKED_RAM_MAX_MEMORY_BITS {
                return Err(format!("{label} exceeds packed RAM capacity"));
            }
            require_width(widths, address, *address_width, label)?;
            require_width(widths, write_data, *data_width, label)?;
            require_width(widths, read_data, *data_width, label)?;
            require_width(widths, write_enable, 1, label)?;
            require_width(widths, clock, 1, label)?;
            if let Some(initial) = initial {
                if initial.len() != cells || initial.iter().any(|cell| cell.width != *data_width) {
                    return Err(format!("{label}.initial does not match RAM dimensions"));
                }
            }
            Ok(())
        }
    }
}

pub fn validate_packed_netlist_v2(ir: &HierarchicalPackedNetlistV2) -> Result<(), String> {
    if ir.version != "packed-netlist-v2" || !ir.modules.contains_key(&ir.top) {
        return Err("invalid packed hierarchy root".into());
    }
    validate_id(&ir.top, "top")?;
    for (module_name, module) in &ir.modules {
        validate_id(module_name, "module name")?;
        let mut widths = BTreeMap::new();
        for node in &module.nodes {
            validate_id(&node.id, &format!("{module_name}.node"))?;
            if node.width == 0 || node.width > PACKED_LOGIC_MAX_WIDTH {
                return Err(format!("{module_name}.{} has invalid width", node.id));
            }
            if widths.insert(node.id.clone(), node.width).is_some() {
                return Err(format!("duplicate node in {module_name}"));
            }
        }
        for (port_id, port) in &module.ports {
            validate_id(port_id, &format!("{module_name}.port"))?;
            if !widths.contains_key(&port.node) {
                return Err(format!(
                    "undeclared packed port node: {module_name}.{port_id}"
                ));
            }
        }
        let mut gate_ids = BTreeSet::new();
        for gate in &module.gates {
            if !gate_ids.insert(gate.id()) {
                return Err(format!(
                    "duplicate packed gate: {module_name}/{}",
                    gate.id()
                ));
            }
            validate_gate(gate, &widths, &format!("{module_name}/{}", gate.id()))?;
        }
        let mut instance_ids = BTreeSet::new();
        for instance in &module.instances {
            validate_id(&instance.id, &format!("{module_name}.instance"))?;
            validate_id(&instance.module, &format!("{module_name}.instance module"))?;
            if !instance_ids.insert(instance.id.as_str()) {
                return Err(format!(
                    "duplicate packed instance: {module_name}/{}",
                    instance.id
                ));
            }
            let child = ir
                .modules
                .get(&instance.module)
                .ok_or_else(|| format!("unknown packed module: {}", instance.module))?;
            if instance.connections.keys().ne(child.ports.keys()) {
                return Err(format!(
                    "packed connection set mismatch: {module_name}/{}",
                    instance.id
                ));
            }
            let child_widths = child
                .nodes
                .iter()
                .map(|node| (&node.id, node.width))
                .collect::<BTreeMap<_, _>>();
            for (port_id, port) in &child.ports {
                let local_node = &instance.connections[port_id];
                validate_id(local_node, &format!("{module_name}.connection"))?;
                if widths.get(local_node) != child_widths.get(&port.node) {
                    return Err(format!(
                        "packed port width mismatch: {module_name}/{}.{port_id}",
                        instance.id
                    ));
                }
            }
        }
    }
    fn visit(
        name: &str,
        modules: &BTreeMap<String, PackedModuleV2>,
        active: &mut BTreeSet<String>,
        visited: &mut BTreeSet<String>,
    ) -> Result<(), String> {
        if active.contains(name) {
            return Err(format!("recursive packed module: {name}"));
        }
        if visited.contains(name) {
            return Ok(());
        }
        active.insert(name.to_owned());
        for instance in &modules[name].instances {
            visit(&instance.module, modules, active, visited)?;
        }
        active.remove(name);
        visited.insert(name.to_owned());
        Ok(())
    }
    let mut active = BTreeSet::new();
    let mut visited = BTreeSet::new();
    for name in ir.modules.keys() {
        visit(name, &ir.modules, &mut active, &mut visited)?;
    }
    Ok(())
}

fn mapped_gate(gate: &PackedGateV2, id: String, resolve: &dyn Fn(&str) -> String) -> PackedGateV2 {
    match gate {
        PackedGateV2::Input { output, value, .. } => PackedGateV2::Input {
            id,
            output: resolve(output),
            value: value.clone(),
        },
        PackedGateV2::Unary {
            op,
            input,
            output,
            delay_ps,
            ..
        } => PackedGateV2::Unary {
            id,
            op: *op,
            input: resolve(input),
            output: resolve(output),
            delay_ps: *delay_ps,
        },
        PackedGateV2::Binary {
            op,
            left,
            right,
            output,
            delay_ps,
            ..
        } => PackedGateV2::Binary {
            id,
            op: *op,
            left: resolve(left),
            right: resolve(right),
            output: resolve(output),
            delay_ps: *delay_ps,
        },
        PackedGateV2::Mux {
            when_zero,
            when_one,
            select,
            output,
            delay_ps,
            ..
        } => PackedGateV2::Mux {
            id,
            when_zero: resolve(when_zero),
            when_one: resolve(when_one),
            select: resolve(select),
            output: resolve(output),
            delay_ps: *delay_ps,
        },
        PackedGateV2::Decoder {
            input,
            output,
            delay_ps,
            ..
        } => PackedGateV2::Decoder {
            id,
            input: resolve(input),
            output: resolve(output),
            delay_ps: *delay_ps,
        },
        PackedGateV2::Concat {
            inputs,
            output,
            delay_ps,
            ..
        } => PackedGateV2::Concat {
            id,
            inputs: inputs.iter().map(|node| resolve(node)).collect(),
            output: resolve(output),
            delay_ps: *delay_ps,
        },
        PackedGateV2::Slice {
            input,
            output,
            msb,
            lsb,
            delay_ps,
            ..
        } => PackedGateV2::Slice {
            id,
            input: resolve(input),
            output: resolve(output),
            msb: *msb,
            lsb: *lsb,
            delay_ps: *delay_ps,
        },
        PackedGateV2::Split {
            input,
            outputs,
            delay_ps,
            ..
        } => PackedGateV2::Split {
            id,
            input: resolve(input),
            outputs: outputs.iter().map(|node| resolve(node)).collect(),
            delay_ps: *delay_ps,
        },
        PackedGateV2::Shift {
            value,
            amount,
            output,
            direction,
            delay_ps,
            ..
        } => PackedGateV2::Shift {
            id,
            value: resolve(value),
            amount: resolve(amount),
            output: resolve(output),
            direction: *direction,
            delay_ps: *delay_ps,
        },
        PackedGateV2::Resolve {
            inputs,
            output,
            delay_ps,
            ..
        } => PackedGateV2::Resolve {
            id,
            inputs: inputs.iter().map(|node| resolve(node)).collect(),
            output: resolve(output),
            delay_ps: *delay_ps,
        },
        PackedGateV2::Register {
            data,
            clock,
            reset,
            output,
            initial,
            ..
        } => PackedGateV2::Register {
            id,
            data: resolve(data),
            clock: resolve(clock),
            reset: resolve(reset),
            output: resolve(output),
            initial: initial.clone(),
        },
        PackedGateV2::Counter {
            clock,
            reset,
            enable,
            output,
            initial,
            ..
        } => PackedGateV2::Counter {
            id,
            clock: resolve(clock),
            reset: resolve(reset),
            enable: resolve(enable),
            output: resolve(output),
            initial: initial.clone(),
        },
        PackedGateV2::Ram {
            address,
            write_data,
            write_enable,
            clock,
            read_data,
            address_width,
            data_width,
            initial,
            ..
        } => PackedGateV2::Ram {
            id,
            address: resolve(address),
            write_data: resolve(write_data),
            write_enable: resolve(write_enable),
            clock: resolve(clock),
            read_data: resolve(read_data),
            address_width: *address_width,
            data_width: *data_width,
            initial: initial.clone(),
        },
    }
}

pub fn elaborate_packed_netlist_v2(
    ir: &HierarchicalPackedNetlistV2,
) -> Result<FlatPackedNetlistV2, String> {
    validate_packed_netlist_v2(ir)?;
    let mut nodes = BTreeMap::new();
    let mut gates = Vec::new();
    let mut gate_sources = BTreeMap::new();
    let mut node_sources: BTreeMap<String, Vec<PackedSourceRefV2>> = BTreeMap::new();
    #[allow(clippy::too_many_arguments)]
    fn visit(
        module_name: &str,
        path: &str,
        external: &BTreeMap<String, String>,
        ir: &HierarchicalPackedNetlistV2,
        nodes: &mut BTreeMap<String, usize>,
        gates: &mut Vec<PackedGateV2>,
        gate_sources: &mut BTreeMap<String, PackedSourceRefV2>,
        node_sources: &mut BTreeMap<String, Vec<PackedSourceRefV2>>,
    ) -> Result<(), String> {
        let module = &ir.modules[module_name];
        let mut mapped = BTreeMap::new();
        for (port_id, port) in &module.ports {
            if let Some(target) = external.get(port_id) {
                if mapped
                    .insert(port.node.clone(), target.clone())
                    .is_some_and(|prior| prior != *target)
                {
                    return Err(format!("conflicting packed port aliases: {path}.{port_id}"));
                }
            } else if path != ir.top {
                return Err(format!("unconnected port: {path}.{port_id}"));
            }
        }
        let resolve = |local: &str| {
            mapped
                .get(local)
                .cloned()
                .unwrap_or_else(|| format!("{path}.{local}"))
        };
        for node in &module.nodes {
            let id = resolve(&node.id);
            nodes.insert(id.clone(), node.width);
            node_sources.entry(id).or_default().push(PackedSourceRefV2 {
                module: module_name.to_owned(),
                instance_path: path.to_owned(),
                local_id: node.id.clone(),
            });
        }
        for gate in &module.gates {
            let id = format!("{path}/{}", gate.id());
            gates.push(mapped_gate(gate, id.clone(), &resolve));
            gate_sources.insert(
                id,
                PackedSourceRefV2 {
                    module: module_name.to_owned(),
                    instance_path: path.to_owned(),
                    local_id: gate.id().to_owned(),
                },
            );
        }
        for instance in &module.instances {
            let child = &ir.modules[&instance.module];
            let connections = child
                .ports
                .keys()
                .map(|port| (port.clone(), resolve(&instance.connections[port])))
                .collect();
            visit(
                &instance.module,
                &format!("{path}/{}", instance.id),
                &connections,
                ir,
                nodes,
                gates,
                gate_sources,
                node_sources,
            )?;
        }
        Ok(())
    }
    visit(
        &ir.top,
        &ir.top,
        &BTreeMap::new(),
        ir,
        &mut nodes,
        &mut gates,
        &mut gate_sources,
        &mut node_sources,
    )?;
    Ok(FlatPackedNetlistV2 {
        version: "flat-packed-netlist-v2".into(),
        nodes: nodes
            .into_iter()
            .map(|(id, width)| PackedNodeV2 { id, width })
            .collect(),
        gates,
        source_map: PackedSourceMapV2 {
            gates: gate_sources,
            nodes: node_sources,
        },
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde::Deserialize;

    #[derive(Deserialize)]
    #[serde(deny_unknown_fields)]
    struct Contract {
        contract: String,
        profile: String,
        #[serde(rename = "signalModel")]
        signal_model: String,
        #[serde(rename = "widthPolicy")]
        width_policy: String,
        vectors: Vec<Vector>,
        #[serde(rename = "invalidVectors")]
        invalid_vectors: Vec<InvalidVector>,
    }

    #[derive(Deserialize)]
    #[serde(deny_unknown_fields)]
    struct Vector {
        id: String,
        netlist: HierarchicalPackedNetlistV2,
    }

    #[derive(Deserialize)]
    #[serde(deny_unknown_fields)]
    struct InvalidVector {
        id: String,
        netlist: serde_json::Value,
    }

    #[test]
    fn elaborates_shared_hierarchy_fixture() {
        let document: Contract = serde_json::from_str(include_str!(
            "../../../test-vectors/simulation-contract-v2-netlist.json"
        ))
        .unwrap();
        assert_eq!(
            (
                &document.contract,
                &document.profile,
                &document.signal_model,
                &document.width_policy
            ),
            (
                &"SimulationContractV2".into(),
                &"packed-netlist-v1".into(),
                &"packed-four-state".into(),
                &"exact".into()
            )
        );
        let vector = &document.vectors[0];
        assert_eq!(vector.id, "hierarchical-split-counter");
        let flat = elaborate_packed_netlist_v2(&vector.netlist).unwrap();
        assert_eq!(flat.gates.len(), 2);
        assert_eq!(flat.nodes.len(), 7);
        assert_eq!(flat.source_map.nodes["top.bus"].len(), 2);
        for invalid in document.invalid_vectors {
            let rejected = serde_json::from_value::<HierarchicalPackedNetlistV2>(invalid.netlist)
                .map_or(true, |netlist| {
                    elaborate_packed_netlist_v2(&netlist).is_err()
                });
            assert!(rejected, "invalid vector was accepted: {}", invalid.id);
        }
    }

    #[test]
    fn strict_deserialization_rejects_unknown_gate_fields() {
        let input = r#"{"version":"packed-netlist-v2","top":"top","modules":{"top":{"nodes":[{"id":"a","width":1}],"gates":[{"id":"source","kind":"input","output":"a","value":{"width":1,"bits":["0"]},"delayPs":1}]}}}"#;
        assert!(serde_json::from_str::<HierarchicalPackedNetlistV2>(input).is_err());
    }
}
