use std::cell::RefCell;
use std::collections::HashMap;

use starlark::any::ProvidesStaticType;
use starlark::environment::GlobalsBuilder;
use starlark::eval::Evaluator;
use starlark::starlark_module;
use starlark::values::float::StarlarkFloat;
use starlark::values::list::UnpackList;
use starlark::values::none::NoneOr;
use starlark::values::none::NoneType;
use starlark::values::StringValue;
use starlark::values::Value;
use starlark::values::ValueLike;

use crate::ops::{is_known_type, GenOp};

#[derive(Debug, ProvidesStaticType, Default)]
pub struct OpStore {
    pub ops: RefCell<Vec<GenOp>>,
    pub names: RefCell<HashMap<String, String>>,
    pub next_id: RefCell<u32>,
}

impl OpStore {
    pub fn alloc_id(&self, prefix: &str) -> String {
        let mut n = self.next_id.borrow_mut();
        *n += 1;
        format!("{prefix}{}", *n)
    }

    pub fn push(&self, op: GenOp) {
        self.ops.borrow_mut().push(op);
    }

    pub fn remember_name(&self, name: &str, id: &str) {
        self.names
            .borrow_mut()
            .insert(name.to_string(), id.to_string());
    }

    pub fn resolve_alias(&self, token: &str) -> String {
        if let Some(id) = self.names.borrow().get(token) {
            return id.clone();
        }
        if let Some((base, pin)) = token.split_once('.') {
            if let Some(id) = self.names.borrow().get(base) {
                return format!("{id}.{pin}");
            }
        }
        token.to_string()
    }
}

fn store<'v, 'a>(eval: &Evaluator<'v, 'a, '_>) -> anyhow::Result<&'a OpStore> {
    eval.extra
        .and_then(|e| e.downcast_ref::<OpStore>())
        .ok_or_else(|| anyhow::anyhow!("generator store missing from evaluator"))
}

fn number_from_value<'v>(v: Value<'v>) -> anyhow::Result<f64> {
    if let Some(i) = v.unpack_i32() {
        return Ok(f64::from(i));
    }
    if let Some(f) = ValueLike::downcast_ref::<StarlarkFloat>(v) {
        return Ok(f.0);
    }
    if let Some(s) = v.unpack_str() {
        if let Ok(f) = s.parse::<f64>() {
            return Ok(f);
        }
    }
    Err(anyhow::anyhow!(
        "expected number, got value of type `{}`",
        v.get_type()
    ))
}

fn value_to_string<'v>(v: Value<'v>) -> String {
    v.unpack_str()
        .map(str::to_owned)
        .unwrap_or_else(|| v.to_string())
}

fn normalize_type(type_id: &str) -> String {
    let t = type_id.trim();
    if t.len() >= 2 && t.as_bytes()[1] == b'-' {
        return t.to_uppercase();
    }
    let up = t.to_uppercase();
    match up.as_str() {
        "INPUT" | "IN" => "C-INPUT".into(),
        "OUTPUT" | "OUT" => "C-OUTPUT".into(),
        "LED" => "C-LED".into(),
        "NOT" | "INV" | "INVERTER" => "C-NOT".into(),
        "AND" => "C-AND".into(),
        "OR" => "C-OR".into(),
        "XOR" => "C-XOR".into(),
        "XNOR" => "C-XNOR".into(),
        "CLOCK" | "CLK" => "C-CLOCK".into(),
        "REGISTER" | "REG" | "DFF" => "C-REGISTER".into(),
        _ if up.starts_with("C-") => up,
        _ => format!("C-{up}"),
    }
}

fn place_inner<'v>(
    eval: &mut Evaluator<'v, '_, '_>,
    type_id: &str,
    x: f64,
    y: f64,
    name: Option<String>,
    rotation: Option<i32>,
) -> anyhow::Result<StringValue<'v>> {
    let st = store(eval)?;
    let type_id = normalize_type(type_id);
    if !is_known_type(&type_id) {
        anyhow::bail!("unknown component type `{type_id}`");
    }
    let id = st.alloc_id("c");
    if let Some(n) = &name {
        st.remember_name(n, &id);
    }
    st.remember_name(&id, &id);
    st.push(GenOp::Place {
        type_id,
        x,
        y,
        name,
        rotation,
        id: Some(id.clone()),
    });
    Ok(eval.heap().alloc_str(&id))
}

fn connect_inner(eval: &mut Evaluator<'_, '_, '_>, from: &str, to: &str) -> anyhow::Result<()> {
    let st = store(eval)?;
    let from = st.resolve_alias(from);
    let to = st.resolve_alias(to);
    st.push(GenOp::Connect { from, to });
    Ok(())
}

#[starlark_module]
pub fn circuit_builtins(builder: &mut GlobalsBuilder) {
    /// Place a component. Returns a handle string usable with connect().
    fn place<'v>(
        #[starlark(require = pos)] type_id: &str,
        #[starlark(require = pos)] x: Value<'v>,
        #[starlark(require = pos)] y: Value<'v>,
        #[starlark(require = named, default = NoneOr::None)] name: NoneOr<&str>,
        #[starlark(require = named, default = NoneOr::None)] rotation: NoneOr<i32>,
        eval: &mut Evaluator<'v, '_, '_>,
    ) -> anyhow::Result<StringValue<'v>> {
        let name = match name {
            NoneOr::None => None,
            NoneOr::Other(s) => Some(s.to_owned()),
        };
        let rotation = match rotation {
            NoneOr::None => None,
            NoneOr::Other(r) => Some(r),
        };
        place_inner(
            eval,
            type_id,
            number_from_value(x)?,
            number_from_value(y)?,
            name,
            rotation,
        )
    }

    /// Connect two endpoints (component names/ids or name.pin).
    fn connect<'v>(
        #[starlark(require = pos)] from: Value<'v>,
        #[starlark(require = pos)] to: Value<'v>,
        eval: &mut Evaluator<'v, '_, '_>,
    ) -> anyhow::Result<NoneType> {
        connect_inner(eval, &value_to_string(from), &value_to_string(to))?;
        Ok(NoneType)
    }

    /// Emit a documentation comment in the generator trace.
    fn comment(text: &str, eval: &mut Evaluator) -> anyhow::Result<NoneType> {
        store(eval)?.push(GenOp::Comment {
            text: text.to_owned(),
        });
        Ok(NoneType)
    }

    /// Explicit polyline wire in world units: wire([x0,y0,x1,y1,...]).
    fn wire<'v>(
        #[starlark(require = pos)] points: UnpackList<Value<'v>>,
        eval: &mut Evaluator<'v, '_, '_>,
    ) -> anyhow::Result<NoneType> {
        let st = store(eval)?;
        let mut pts = Vec::with_capacity(points.items.len());
        for v in points.items {
            pts.push(number_from_value(v)?);
        }
        if pts.len() < 4 || !pts.len().is_multiple_of(2) {
            anyhow::bail!("wire(points) needs an even list of at least 4 numbers");
        }
        st.push(GenOp::Wire {
            points: pts,
            bit_width: None,
        });
        Ok(NoneType)
    }

    /// Convenience: place an input pin.
    fn input<'v>(
        #[starlark(require = pos)] x: Value<'v>,
        #[starlark(require = pos)] y: Value<'v>,
        #[starlark(require = named, default = NoneOr::None)] name: NoneOr<&str>,
        eval: &mut Evaluator<'v, '_, '_>,
    ) -> anyhow::Result<StringValue<'v>> {
        let name = match name {
            NoneOr::None => None,
            NoneOr::Other(s) => Some(s.to_owned()),
        };
        place_inner(
            eval,
            "C-INPUT",
            number_from_value(x)?,
            number_from_value(y)?,
            name,
            None,
        )
    }

    /// Convenience: place an output pin.
    fn output<'v>(
        #[starlark(require = pos)] x: Value<'v>,
        #[starlark(require = pos)] y: Value<'v>,
        #[starlark(require = named, default = NoneOr::None)] name: NoneOr<&str>,
        eval: &mut Evaluator<'v, '_, '_>,
    ) -> anyhow::Result<StringValue<'v>> {
        let name = match name {
            NoneOr::None => None,
            NoneOr::Other(s) => Some(s.to_owned()),
        };
        place_inner(
            eval,
            "C-OUTPUT",
            number_from_value(x)?,
            number_from_value(y)?,
            name,
            None,
        )
    }

    fn NOT<'v>(
        #[starlark(require = pos)] x: Value<'v>,
        #[starlark(require = pos)] y: Value<'v>,
        #[starlark(require = named, default = NoneOr::None)] a: NoneOr<Value<'v>>,
        #[starlark(require = named, default = NoneOr::None)] name: NoneOr<&str>,
        eval: &mut Evaluator<'v, '_, '_>,
    ) -> anyhow::Result<StringValue<'v>> {
        gate_helper(eval, "C-NOT", x, y, a, NoneOr::None, name, false)
    }

    fn AND<'v>(
        #[starlark(require = pos)] x: Value<'v>,
        #[starlark(require = pos)] y: Value<'v>,
        #[starlark(require = pos)] a: Value<'v>,
        #[starlark(require = pos)] b: Value<'v>,
        #[starlark(require = named, default = NoneOr::None)] name: NoneOr<&str>,
        eval: &mut Evaluator<'v, '_, '_>,
    ) -> anyhow::Result<StringValue<'v>> {
        gate_helper(
            eval,
            "C-AND",
            x,
            y,
            NoneOr::Other(a),
            NoneOr::Other(b),
            name,
            true,
        )
    }

    fn OR<'v>(
        #[starlark(require = pos)] x: Value<'v>,
        #[starlark(require = pos)] y: Value<'v>,
        #[starlark(require = pos)] a: Value<'v>,
        #[starlark(require = pos)] b: Value<'v>,
        #[starlark(require = named, default = NoneOr::None)] name: NoneOr<&str>,
        eval: &mut Evaluator<'v, '_, '_>,
    ) -> anyhow::Result<StringValue<'v>> {
        gate_helper(
            eval,
            "C-OR",
            x,
            y,
            NoneOr::Other(a),
            NoneOr::Other(b),
            name,
            true,
        )
    }

    fn XOR<'v>(
        #[starlark(require = pos)] x: Value<'v>,
        #[starlark(require = pos)] y: Value<'v>,
        #[starlark(require = pos)] a: Value<'v>,
        #[starlark(require = pos)] b: Value<'v>,
        #[starlark(require = named, default = NoneOr::None)] name: NoneOr<&str>,
        eval: &mut Evaluator<'v, '_, '_>,
    ) -> anyhow::Result<StringValue<'v>> {
        gate_helper(
            eval,
            "C-XOR",
            x,
            y,
            NoneOr::Other(a),
            NoneOr::Other(b),
            name,
            true,
        )
    }

    fn XNOR<'v>(
        #[starlark(require = pos)] x: Value<'v>,
        #[starlark(require = pos)] y: Value<'v>,
        #[starlark(require = pos)] a: Value<'v>,
        #[starlark(require = pos)] b: Value<'v>,
        #[starlark(require = named, default = NoneOr::None)] name: NoneOr<&str>,
        eval: &mut Evaluator<'v, '_, '_>,
    ) -> anyhow::Result<StringValue<'v>> {
        gate_helper(
            eval,
            "C-XNOR",
            x,
            y,
            NoneOr::Other(a),
            NoneOr::Other(b),
            name,
            true,
        )
    }
}

fn gate_helper<'v>(
    eval: &mut Evaluator<'v, '_, '_>,
    type_id: &str,
    x: Value<'v>,
    y: Value<'v>,
    a: NoneOr<Value<'v>>,
    b: NoneOr<Value<'v>>,
    name: NoneOr<&str>,
    two_in: bool,
) -> anyhow::Result<StringValue<'v>> {
    let name = match name {
        NoneOr::None => None,
        NoneOr::Other(s) => Some(s.to_owned()),
    };
    let handle = place_inner(
        eval,
        type_id,
        number_from_value(x)?,
        number_from_value(y)?,
        name,
        None,
    )?;
    let id = handle.as_str().to_owned();
    if let NoneOr::Other(av) = a {
        connect_inner(eval, &value_to_string(av), &format!("{id}.a"))?;
    }
    if two_in {
        if let NoneOr::Other(bv) = b {
            connect_inner(eval, &value_to_string(bv), &format!("{id}.b"))?;
        }
    }
    Ok(handle)
}
