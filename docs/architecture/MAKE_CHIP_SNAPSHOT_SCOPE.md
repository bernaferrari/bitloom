# Make Chip snapshot scope

Make Chip and reusable blueprint snapshots preserve component rotation, label,
variant, lock state, nested-circuit reference, z-order, code source, and layer.
Wire geometry, name, imported bit-width metadata, and layer are also preserved.

Visual editor groups are intentionally flattened. A group is a separate document
record whose member IDs cannot be copied safely without remapping both records and
members. Copying only `component.groupId` would create orphan memberships, so the
snapshot omits group IDs until group definitions and ID remapping are part of the
format. Grouping does not change simulation or HDL export semantics.
