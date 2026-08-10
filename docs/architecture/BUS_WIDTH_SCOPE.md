# Bus width scope

The current simulator value model is scalar four-state logic. Wire `bitWidth` is preserved as
imported, persisted, and rendered metadata. The pin contract reserves optional `bitWidth`, and the
editor connection kernel can compare explicit endpoint metadata, but the shipped catalog does not
expose packed-vector pins. The editor therefore does not claim executable packed-bus simulation,
live width checking, or automatically name a wire as a bus.

Packed-vector values, component semantics, electrical-rule checking, HDL equivalence, and end-to-end
width-mismatch feedback belong to the versioned simulator/HDL contract work. They must land together;
adding catalog-only bus parts before that would imply simulation behavior the runtime cannot provide.

## Junctions

Polyline vertices and orthogonal segment rerouting are editable. Crossings remain electrically
separate: there is no persisted junction entity and the UI does not draw a junction dot or claim
crossing connectivity. Explicit junction creation, serialization, netlist connectivity, and HDL
equivalence must land as one versioned model rather than inferring electrical connection from pixels.
