#!/usr/bin/env python3
"""Read exported boards with pcbnew; independently compare physical objects to source.

Run through check-kicad-board-exchange.mts with KiCad's bundled Python. This is an
optional native interoperability gate, not fabrication signoff. The SWIG stackup
descriptor is opaque in KiCad 10, so inspect pcbnew's own saved readback for those
fields; all pads, tracks, vias, nets and project rules use native object APIs.
"""
import argparse
import copy
import json
import math
import re
import sys
from pathlib import Path

MM_TOLERANCE = 0.000002  # KiCad stores coordinates as integer nanometres.
ANGLE_TOLERANCE = 0.0000001


def require(condition, message):
    if not condition:
        raise AssertionError(message)


def close(actual, expected, message):
    require(math.isfinite(actual) and abs(actual - expected) <= MM_TOLERANCE,
            "{}: actual={} expected={}".format(message, actual, expected))


def angle(actual, expected, message):
    difference = (actual - expected + 180) % 360 - 180
    require(abs(difference) <= ANGLE_TOLERANCE,
            "{}: actual={} expected={}".format(message, actual, expected))


def point(actual, expected, native, message):
    close(native.ToMM(actual.x), expected["x"], message + ".x")
    close(native.ToMM(actual.y), expected["y"], message + ".y")


def source_snapshot(source):
    result = copy.deepcopy(source)
    for collection in ["footprints", "devices", "nets", "tracks", "vias"]:
        result[collection].sort(key=lambda item: item["id"])
    for footprint in result["footprints"]:
        footprint["pads"].sort(key=lambda item: item["id"])
    return result


def parse_native_sexpression(content):
    # Parse only the document written by the independent native engine. Reject
    # malformed/unclosed strings and parentheses rather than treating them as empty.
    tokens = []
    consumed = 0
    for match in re.finditer(r'\(|\)|"(?:[^"\\]|\\.)*"|[^\s()"]+', content):
        require(not content[consumed:match.start()].strip(), "Malformed native readback token")
        tokens.append(match.group())
        consumed = match.end()
    require(not content[consumed:].strip(), "Unclosed native readback token")
    position = 0

    def expression():
        nonlocal position
        require(position < len(tokens), "Unexpected end of native readback")
        token = tokens[position]
        position += 1
        if token == "(":
            result = []
            while position < len(tokens) and tokens[position] != ")":
                result.append(expression())
            require(position < len(tokens), "Unclosed native readback expression")
            position += 1
            return result
        require(token != ")", "Unexpected native readback closing parenthesis")
        if token.startswith('"'):
            # KiCad's own writer keeps tabs literal inside quoted strings.
            return json.loads(token, strict=False)
        return token

    result = expression()
    require(position == len(tokens), "Extra native readback expressions")
    require(isinstance(result, list) and result[0] == "kicad_pcb", "Native readback is not a board")
    return result


def children(expression, name):
    return [item for item in expression if isinstance(item, list) and item and item[0] == name]


def child(expression, name):
    matches = children(expression, name)
    require(len(matches) == 1, "Expected one native {} field".format(name))
    return matches[0]


def native_segment(start, end, native):
    return sorted([(native.ToMM(start.x), native.ToMM(start.y)),
                   (native.ToMM(end.x), native.ToMM(end.y))])


def same_segment(actual, start, end):
    expected = sorted([(start["x"], start["y"]), (end["x"], end["y"])])
    return all(abs(a - b) <= MM_TOLERANCE for p, q in zip(actual, expected) for a, b in zip(p, q))


def check_fixture(fixture, native):
    name = fixture["name"]
    source = json.loads(Path(fixture["sourceFile"]).read_text(encoding="utf-8"))
    projected = json.loads(Path(fixture["expectedFile"]).read_text(encoding="utf-8"))
    board = native.LoadBoard(fixture["boardFile"])
    require(board is not None, name + ": pcbnew parser returned no board")
    require(board.GetTitleBlock().GetTitle() == source["name"], name + ": board title/escaping changed")
    properties = {str(key): str(value) for key, value in board.GetProperties().items()}
    require("SignalFoundry:SourceBoard" in properties, name + ": source provenance missing")
    require(json.loads(properties["SignalFoundry:SourceBoard"]) == source_snapshot(source),
            name + ": source identity, logical bindings or measured envelopes changed")

    copper = [layer for layer in source["stackup"] if layer["kind"] == "copper"]
    copper_ids = [layer["id"] for layer in copper]
    # Native constants deliberately avoid the exporter's layer-number mapping.
    native_ids = [native.F_Cu] + [getattr(native, "In{}_Cu".format(index))
                                 for index in range(1, len(copper) - 1)] + [native.B_Cu]
    canonical_names = ["F.Cu"] + ["In{}.Cu".format(index) for index in range(1, len(copper) - 1)] + ["B.Cu"]
    layer_map = dict(zip(copper_ids, native_ids))
    require(board.GetCopperLayerCount() == len(copper), name + ": copper layer count changed")
    actual_enabled = {layer for layer in board.GetEnabledLayers().Seq() if native.IsCopperLayer(layer)}
    require(actual_enabled == set(native_ids), name + ": enabled copper membership changed")
    require([board.GetLayerName(layer) for layer in native_ids] == [layer["name"] for layer in copper],
            name + ": copper display names/Unicode changed")
    settings = board.GetDesignSettings()
    thickness = sum(layer["thicknessMm"] for layer in source["stackup"])
    close(native.ToMM(settings.GetBoardThickness()), thickness, name + ": thickness")
    close(projected["thicknessMm"], thickness, name + ": projected thickness")
    close(native.ToMM(settings.m_MinClearance), source["rules"]["clearanceMm"], name + ": project clearance")
    close(native.ToMM(settings.m_TrackMinWidth), source["rules"]["minTrackWidthMm"], name + ": project min width")
    close(native.ToMM(settings.m_CopperEdgeClearance), source["rules"]["edgeClearanceMm"], name + ": project edge clearance")

    nets = {net["id"]: net["name"] for net in source["nets"]}
    require({str(net.GetNetname()) for code, net in board.GetNetsByNetcode().items() if code != 0}
            == set(nets.values()), name + ": net names/escaping changed")
    pin_nets = {(pin["deviceId"], pin["packagePin"]): net["name"]
                for net in source["nets"] for pin in net["pins"]}
    definitions = {item["id"]: item for item in source["footprints"]}
    footprints = list(board.GetFootprints())
    require(len(footprints) == len(source["devices"]), name + ": device count changed")
    by_reference = {str(item.GetReference()): item for item in footprints}
    require(len(by_reference) == len(footprints), name + ": duplicate native references")
    expected_pads = {(item["deviceId"], item["packagePin"]): item for item in projected["pads"]}
    pad_count = 0
    footprint_attributes = []
    for device in source["devices"]:
        label = name + ": " + device["reference"]
        require(device["reference"] in by_reference, label + ": reference missing")
        footprint = by_reference[device["reference"]]
        definition = definitions[device["footprintId"]]
        point(footprint.GetPosition(), device["positionMm"], native, label + ": position")
        angle(footprint.GetOrientationDegrees(), -device["rotationDeg"], label + ": orientation")
        require(footprint.GetLayer() == (native.B_Cu if device["side"] == "bottom" else native.F_Cu), label + ": side")
        require(footprint.GetLibDescription() == definition["name"], label + ": footprint description/escaping")
        footprint_attributes.append({"reference": device["reference"], "nativeAttributes": footprint.GetAttributes()})
        pads = list(footprint.Pads())
        require(len(pads) == len(definition["pads"]), label + ": pad count")
        by_pin = {str(pad.GetNumber()): pad for pad in pads}
        require(len(by_pin) == len(pads), label + ": duplicate package pins")
        radians = math.radians(device["rotationDeg"])
        for pad_source in definition["pads"]:
            pad_label = label + ": pad " + pad_source["packagePin"]
            require(pad_source["packagePin"] in by_pin, pad_label + ": missing")
            pad = by_pin[pad_source["packagePin"]]
            local_x = pad_source["positionMm"]["x"] * (-1 if device["side"] == "bottom" else 1)
            local_y = pad_source["positionMm"]["y"]
            expected_position = {"x": device["positionMm"]["x"] + local_x * math.cos(radians) - local_y * math.sin(radians),
                                 "y": device["positionMm"]["y"] + local_x * math.sin(radians) + local_y * math.cos(radians)}
            point(pad.GetPosition(), expected_position, native, pad_label + ": world position")
            expected_pad = expected_pads[(device["id"], pad_source["packagePin"])]
            for coordinate in ["x", "y"]:
                close(expected_pad["positionMm"][coordinate], expected_position[coordinate], pad_label + ": source projection")
            angle(pad.GetOrientationDegrees(), -device["rotationDeg"], pad_label + ": rectangular orientation")
            point(pad.GetSize(), pad_source["sizeMm"], native, pad_label + ": size")
            require(pad.GetShape() == {"rect": native.PAD_SHAPE_RECT, "circle": native.PAD_SHAPE_CIRCLE}[pad_source["shape"]], pad_label + ": shape")
            drill = pad_source.get("drillDiameterMm", 0)
            require(pad.GetAttribute() == (native.PAD_ATTRIB_PTH if "drillDiameterMm" in pad_source else native.PAD_ATTRIB_SMD),
                    pad_label + ": SMD/plated-through-hole pad type changed")
            close(native.ToMM(pad.GetDrillSize().x), drill, pad_label + ": drill.x")
            close(native.ToMM(pad.GetDrillSize().y), drill, pad_label + ": drill.y")
            require(str(pad.GetNetname()) == pin_nets.get((device["id"], pad_source["packagePin"]), ""), pad_label + ": net ownership")
            expected_layers = {layer_map[copper_ids[len(copper) - 1 - copper_ids.index(layer)] if device["side"] == "bottom" else layer]
                               for layer in pad_source["copperLayerIds"]}
            require({layer for layer in native_ids if pad.IsOnLayer(layer)} == expected_layers, pad_label + ": copper membership")
            require({layer_map[layer] for layer in expected_pad["copperLayerIds"]} == expected_layers, pad_label + ": source layer projection")
            pad_count += 1

    actual_tracks = [item for item in board.GetTracks() if not isinstance(item, native.PCB_VIA)]
    segment_count = sum(len(track["pointsMm"]) - 1 for track in source["tracks"])
    require(len(actual_tracks) == segment_count, name + ": route segment count changed")
    for track in source["tracks"]:
        for start, end in zip(track["pointsMm"], track["pointsMm"][1:]):
            matches = [item for item in actual_tracks
                       if same_segment(native_segment(item.GetStart(), item.GetEnd(), native), start, end)
                       and item.GetLayer() == layer_map[track["copperLayerId"]]
                       and str(item.GetNetname()) == nets[track["netId"]]]
            require(len(matches) == 1, name + ": missing/ambiguous track " + track["id"])
            item = matches[0]
            close(native.ToMM(item.GetWidth()), track["widthMm"], name + ": track width")
            require(item.IsLocked() == track.get("locked", False), name + ": track lock changed")
            actual_tracks.remove(item)
    require(not actual_tracks, name + ": extra native route segments")

    actual_vias = [item for item in board.GetTracks() if isinstance(item, native.PCB_VIA)]
    require(len(actual_vias) == len(source["vias"]), name + ": via count changed")
    spans = []
    for via in source["vias"]:
        matches = [item for item in actual_vias if abs(native.ToMM(item.GetPosition().x) - via["positionMm"]["x"]) <= MM_TOLERANCE
                   and abs(native.ToMM(item.GetPosition().y) - via["positionMm"]["y"]) <= MM_TOLERANCE]
        require(len(matches) == 1, name + ": missing/ambiguous via " + via["id"])
        item = matches[0]
        close(native.ToMM(item.GetDrillValue()), via["drillDiameterMm"], name + ": via drill")
        require(str(item.GetNetname()) == nets[via["netId"]], name + ": via net ownership")
        first, last = sorted([copper_ids.index(via["startCopperLayerId"]), copper_ids.index(via["endCopperLayerId"])])
        span = native_ids[first:last + 1]
        for layer in span:
            close(native.ToMM(item.GetWidth(layer)), via["padDiameterMm"], name + ": via diameter per copper layer")
        require(item.TopLayer() == span[0] and item.BottomLayer() == span[-1], name + ": via endpoints changed")
        require([layer for layer in native_ids if item.IsOnLayer(layer)] == span, name + ": via copper span changed")
        through = first == 0 and last == len(copper) - 1
        require(item.GetViaType() == (native.VIATYPE_THROUGH if through else native.VIATYPE_BLIND), name + ": native via kind changed")
        require(item.IsLocked() == via.get("locked", False), name + ": via lock changed")
        spans.append({"id": via["id"], "copperLayers": copper_ids[first:last + 1], "nativeType": item.GetViaType()})
        actual_vias.remove(item)

    outlines = [item for item in board.GetDrawings() if item.GetLayer() == native.Edge_Cuts]
    require(len(outlines) == len(source["outlineMm"]), name + ": outline edge count changed")
    for index, start in enumerate(source["outlineMm"]):
        end = source["outlineMm"][(index + 1) % len(source["outlineMm"])]
        matches = [item for item in outlines if same_segment(native_segment(item.GetStart(), item.GetEnd(), native), start, end)]
        require(len(matches) == 1, name + ": board outline changed")
        outlines.remove(matches[0])

    normalized_path = Path(fixture["boardFile"]).parent / "native-readback.kicad_pcb"
    require(native.SaveBoard(str(normalized_path), board) is not False, name + ": native save failed")
    normalized = parse_native_sexpression(normalized_path.read_text(encoding="utf-8"))
    stackup = children(child(child(normalized, "setup"), "stackup"), "layer")
    require(len(stackup) == len(source["stackup"]), name + ": native stackup layer count changed")
    copper_index = 0
    dielectric_index = 0
    for actual, expected in zip(stackup, source["stackup"]):
        require(child(actual, "type")[1] == expected["kind"], name + ": stackup kind/order changed")
        close(float(child(actual, "thickness")[1]), expected["thicknessMm"], name + ": stackup thickness")
        if expected["kind"] == "copper":
            require(actual[1] == canonical_names[copper_index], name + ": native copper stackup order changed")
            copper_index += 1
        else:
            dielectric_index += 1
            require(actual[1] == "dielectric {}".format(dielectric_index), name + ": native dielectric order changed")
            require(child(actual, "material")[1] == expected["material"], name + ": dielectric material changed")
    return {"fixture": name, "status": "pass", "devices": len(footprints), "pads": pad_count,
            "segments": segment_count, "vias": len(source["vias"]), "copperLayers": len(copper),
            "thicknessMm": thickness, "viaSpans": spans, "nativeReadback": str(normalized_path),
            "footprintAttributes": footprint_attributes,
            "checked": ["source-provenance", "logical-bindings", "escaped-Unicode", "net-ownership",
                        "world-pad-position", "rectangular-orientation", "pad-size-drill-layer-span",
                        "track-geometry-width-lock", "via-geometry-drill-span-lock", "outline",
                        "stackup-material-thickness-order", "native-project-minimum-rules"]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", required=True, type=Path)
    parser.add_argument("--out", required=True, type=Path)
    args = parser.parse_args()
    report = {"schema": "signal-foundry-kicad-native-reference-v1", "status": "fail", "fixtures": []}
    try:
        import pcbnew
        import wx
        log = wx.LogNull()
        app = wx.App(False)
        require(app is not None and log is not None, "Native wx initialization failed")
        report["engineVersion"] = pcbnew.Version()
        manifest = json.loads(args.manifest.read_text(encoding="utf-8"))
        require(manifest["schema"] == report["schema"], "Unsupported fixture manifest")
        require(isinstance(manifest["fixtures"], list) and len(manifest["fixtures"]) > 0, "Fixture manifest is empty")
        for fixture in manifest["fixtures"]:
            report["fixtures"].append(check_fixture(fixture, pcbnew))
        report["status"] = "pass"
    except Exception as error:
        report["error"] = "{}: {}".format(type(error).__name__, error)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"status": report["status"], "fixtures": len(report["fixtures"]), "report": str(args.out),
                      **({"error": report["error"]} if "error" in report else {})}, ensure_ascii=False))
    return 0 if report["status"] == "pass" else 1


if __name__ == "__main__":
    sys.exit(main())
