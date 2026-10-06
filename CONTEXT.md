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
