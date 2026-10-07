# Signal Foundry

Signal Foundry connects digital circuit design with physical electronics while preserving the meaning of each connection.

## Language

**Logical net**: Electrically connected logical ports and wires, independent of how their paths appear on screen.
_Avoid_: Crossing, copper route

**Junction**: An intentional electrical connection between wires at a named location. A crossing without a junction does not join the wires.

**Organizational floor**: A circuit plane used to arrange a digital design in space. Its elevation has no physical manufacturing meaning.
_Avoid_: Copper layer, PCB stackup

**Copper layer**: A conductive plane within a physical board's material stackup.
_Avoid_: Organizational floor

**Via**: A plated hole that connects copper belonging to one physical net across a specified layer span.
_Avoid_: Vertical lead, visual bridge

**Device**: A physical electronic part whose numbered package pins realize one or more logical circuit functions.
_Avoid_: Logical gate

**Footprint**: The physical pad arrangement that attaches a device to a board.
_Avoid_: Schematic symbol, component body

**Board layout**: Physical device positions, pads, copper routes, vias, and board materials measured in millimeters.
_Avoid_: Schematic projection

**Exploded view**: A presentation that separates physical layers for inspection without changing their actual dimensions or connectivity.

**Realization**: A physical or programmable implementation of a logical design, connected through explicit mappings that preserve its ports and intended behavior.
_Avoid_: View conversion

**Abstraction level**: The amount of implementation detail exposed for a design, from bit behavior to gates, electrical devices or physical geometry.
_Avoid_: Copper layer, organizational floor

**Pin mapping**: The declared correspondence between a logical port or bus bit and a numbered package pin.
_Avoid_: Visual attachment

**Chip design**: The internal circuitry and physical implementation of an integrated circuit.
_Avoid_: PCB layout, package footprint

**Board exchange**: Transfer of a physical board's supported geometry, connections, rules and provenance into another editor's native format.
_Avoid_: Fabrication approval
